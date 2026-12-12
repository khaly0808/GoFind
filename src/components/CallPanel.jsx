import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

// Minimal one-to-one voice call over WebRTC, signaled through a Supabase
// Realtime channel per conversation. Recording only starts after BOTH
// people see the notice and click Agree.
const RTC_CONFIG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

export default function CallPanel({ conversationId, me, otherName }) {
  const [phase, setPhase] = useState("idle"); // idle | ringing | incoming | consent | live | ended
  const [callId, setCallId] = useState(null);
  const [myAgree, setMyAgree] = useState(false);
  const [otherAgree, setOtherAgree] = useState(false);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");

  const channelRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const audioRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const incomingOfferRef = useRef(null);

  useEffect(() => {
    const ch = supabase.channel(`call:${conversationId}`, { config: { broadcast: { self: false } } });
    channelRef.current = ch;

    ch.on("broadcast", { event: "signal" }, ({ payload }) => {
      if (payload.from === me) return;
      handleSignal(payload);
    }).subscribe();

    return () => {
      ch.unsubscribe();
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  function send(payload) {
    channelRef.current?.send({ type: "broadcast", event: "signal", payload: { ...payload, from: me } });
  }

  function cleanup() {
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    recorderRef.current = null;
  }

  async function getMic() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    localStreamRef.current = stream;
    return stream;
  }

  function makePeerConnection(stream) {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate) send({ type: "ice", candidate: e.candidate, callId: callId });
    };
    pc.ontrack = (e) => {
      if (audioRef.current) {
        audioRef.current.srcObject = e.streams[0];
        audioRef.current.play().catch(() => {});
      }
    };
    pcRef.current = pc;
    return pc;
  }

  // ---- Caller side ----
  async function startCall() {
    setError("");
    try {
      const { data, error } = await supabase.rpc("start_call", { cid: conversationId });
      if (error) throw error;
      setCallId(data);
      setPhase("ringing");
      send({ type: "ring", callId: data });
    } catch {
      setError("Could not start the call. Please try again.");
    }
  }

  // ---- Receiver side ----
  function handleSignal(payload) {
    if (payload.type === "ring") {
      setCallId(payload.callId);
      setPhase("incoming");
      } else if (payload.type === "accept") {
  setPhase("consent");
    } else if (payload.type === "decline") {
      endLocally("declined");
    } else if (payload.type === "hangup") {
      endLocally("ended");
    } else if (payload.type === "agree") {
      setOtherAgree(true);
    } else if (payload.type === "offer") {
      incomingOfferRef.current = payload.offer;
      connectAsReceiver(payload.offer);
    } else if (payload.type === "answer") {
      pcRef.current?.setRemoteDescription(new RTCSessionDescription(payload.answer));
    } else if (payload.type === "ice") {
      pcRef.current?.addIceCandidate(new RTCIceCandidate(payload.candidate)).catch(() => {});
    }
  }

  function acceptIncoming() {
    setPhase("consent");
  }
  function acceptIncoming() {
  send({ type: "accept" });
  setPhase("consent");
}

  async function declineIncoming() {
    await supabase.rpc("set_call_outcome", { call_id: callId, new_outcome: "declined" });
    send({ type: "decline" });
    setPhase("idle");
  }

  async function agreeToRecording() {
    setMyAgree(true);
    send({ type: "agree" });
    if (otherAgree || phase === "consent") {
      // proceed once we know both sides; a short wait below checks the other flag
    }
  }

  // Once both have agreed, the side that received the call makes the offer
  // (keeps signaling simple: only one side ever creates the offer).
  useEffect(() => {
    if (phase === "consent" && myAgree && otherAgree) {
      goLive();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myAgree, otherAgree, phase]);

  async function goLive() {
    try {
      const stream = await getMic();
      const pc = makePeerConnection(stream);
      if (incomingOfferRef.current) {
        // We are the receiver: answer the offer we already got
        await pc.setRemoteDescription(new RTCSessionDescription(incomingOfferRef.current));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        send({ type: "answer", answer });
      } else {
        // We are the caller: create the offer now that both agreed
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        send({ type: "offer", offer });
      }
      await supabase.rpc("set_call_outcome", { call_id: callId, new_outcome: "answered" });
      startRecording(stream);
      setPhase("live");
    } catch {
      setError("Could not access the microphone.");
    }
  }

  async function connectAsReceiver(offer) {
    incomingOfferRef.current = offer;
    // Receiver waits in "consent" phase; goLive() runs once both agree.
  }

  function startRecording(stream) {
    try {
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => chunksRef.current.push(e.data);
      rec.onstop = uploadRecording;
      rec.start();
      recorderRef.current = rec;
    } catch {
      // Recording isn't supported in this browser; the call still proceeds.
    }
  }

  async function uploadRecording() {
    if (!chunksRef.current.length) return;
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    const path = `${me}/${callId}.webm`;
    const { error } = await supabase.storage.from("call-recordings").upload(path, blob, { upsert: true });
    if (!error) {
      await supabase.rpc("set_call_outcome", { call_id: callId, new_outcome: "ended", path });
    }
  }

  async function hangUp() {
    send({ type: "hangup" });
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop(); // triggers upload
    } else {
      await supabase.rpc("set_call_outcome", { call_id: callId, new_outcome: "ended" });
    }
    endLocally("ended");
  }

  function endLocally() {
    cleanup();
    setPhase("idle");
    setMyAgree(false);
    setOtherAgree(false);
    incomingOfferRef.current = null;
  }

  function toggleMute() {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = muted; // currently muted -> enable; currently unmuted -> disable
      setMuted(!muted);
    }
  }

  return (
    <div className="gfm-call">
      <audio ref={audioRef} autoPlay />
      {error && <div className="notice bad">{error}</div>}

      {phase === "idle" && (
        <button type="button" className="btn btn-outline" onClick={startCall}>
          Call
        </button>
      )}

      {phase === "ringing" && (
        <div className="notice">
          Calling {otherName || "this person"}...{" "}
          <button type="button" className="link-btn" onClick={() => { send({ type: "hangup" }); endLocally(); }}>
            Cancel
          </button>
        </div>
      )}

      {phase === "incoming" && (
        <div className="notice">
          <strong>{otherName || "Someone"} is calling you.</strong>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <button type="button" className="btn" onClick={acceptIncoming}>Accept</button>
            <button type="button" className="btn btn-outline" onClick={declineIncoming}>Decline</button>
          </div>
        </div>
      )}

      {phase === "consent" && (
        <div className="notice">
          <strong>This call is recorded for safety.</strong>
          <p className="muted" style={{ margin: "6px 0" }}>
            GoFind records calls between members so our team can review them if there's ever a problem.
            The call will only connect once both of you agree.
          </p>
          {myAgree ? (
            <p className="muted">Waiting for {otherName || "the other person"} to agree...</p>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn" onClick={agreeToRecording}>Agree and continue</button>
              <button type="button" className="btn btn-outline" onClick={() => { send({ type: "decline" }); endLocally(); }}>
                Decline
              </button>
            </div>
          )}
        </div>
      )}

      {phase === "live" && (
        <div className="notice">
          <strong>On a call with {otherName || "this person"} · recording</strong>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-outline" onClick={toggleMute}>
              {muted ? "Unmute" : "Mute"}
            </button>
            <button type="button" className="btn" onClick={hangUp}>Hang up</button>
          </div>
        </div>
      )}
    </div>
  );
}
