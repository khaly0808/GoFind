import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

// One-to-one voice call over WebRTC, signaled through a Supabase Realtime
// channel per conversation. The call connects only after BOTH people accept
// the recording notice. The caller's browser records both voices.
const RTC_CONFIG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

export default function CallPanel({ conversationId, me, otherName }) {
  const [phase, setPhase] = useState("idle"); // idle | ringing | incoming | consent | live
  const [myAgree, setMyAgree] = useState(false);
  const [otherAgree, setOtherAgree] = useState(false);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");

  // Refs, because the signal handler is created once and must see current values.
  const channelRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const audioRef = useRef(null);
  const recorderRef = useRef(null);
  const audioCtxRef = useRef(null);
  const callIdRef = useRef(null);
  const isCallerRef = useRef(false);
  const offerRef = useRef(null);
  const iceQueueRef = useRef([]);
  const sessionRef = useRef(0); // changes whenever a call is torn down
  const busyRef = useRef(false);

  useEffect(() => {
    const ch = supabase.channel(`call:${conversationId}`, { config: { broadcast: { self: false } } });
    channelRef.current = ch;

    ch.on("broadcast", { event: "signal" }, ({ payload }) => {
      if (payload.from === me) return;
      handleSignal(payload);
    }).subscribe();

    return () => {
      if (busyRef.current) send({ type: "hangup" });
      cleanup();
      ch.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  function send(payload) {
    channelRef.current?.send({ type: "broadcast", event: "signal", payload: { ...payload, from: me } });
  }

  function setOutcome(outcome, path) {
    const args = { call_id: callIdRef.current, new_outcome: outcome };
    if (path) args.path = path;
    return supabase.rpc("set_call_outcome", args);
  }

  function cleanup() {
    sessionRef.current += 1;
    busyRef.current = false;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop(); // uploads
    recorderRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    offerRef.current = null;
    iceQueueRef.current = [];
  }

  function endLocally() {
    cleanup();
    setPhase("idle");
    setMyAgree(false);
    setOtherAgree(false);
    setMuted(false);
  }

  // ---- Signals ----
  function handleSignal(payload) {
    if (payload.type === "ring") {
      if (busyRef.current) return;
      busyRef.current = true;
      isCallerRef.current = false;
      callIdRef.current = payload.callId;
      setError("");
      setPhase("incoming");
    } else if (payload.type === "accept") {
      setPhase("consent");
    } else if (payload.type === "decline" || payload.type === "hangup") {
      endLocally();
    } else if (payload.type === "agree") {
      setOtherAgree(true);
    } else if (payload.type === "offer") {
      offerRef.current = payload.offer;
      answerIfReady();
    } else if (payload.type === "answer") {
      const pc = pcRef.current;
      pc?.setRemoteDescription(new RTCSessionDescription(payload.answer)).then(flushIce).catch(() => {});
    } else if (payload.type === "ice") {
      if (pcRef.current?.remoteDescription) {
        pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate)).catch(() => {});
      } else {
        iceQueueRef.current.push(payload.candidate);
      }
    }
  }

  function flushIce() {
    iceQueueRef.current.splice(0).forEach((c) => {
      pcRef.current?.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
    });
  }

  // ---- Buttons ----
  async function startCall() {
    setError("");
    busyRef.current = true;
    isCallerRef.current = true;
    const { data, error: rpcError } = await supabase.rpc("start_call", { cid: conversationId });
    if (rpcError) {
      busyRef.current = false;
      setError("Could not start the call. Please try again.");
      return;
    }
    callIdRef.current = data;
    setPhase("ringing");
    send({ type: "ring", callId: data });
  }

  function cancelCall() {
    send({ type: "hangup" });
    setOutcome("ended").then(() => {});
    endLocally();
  }

  function acceptIncoming() {
    send({ type: "accept" });
    setPhase("consent");
  }

  async function declineCall() {
    send({ type: "decline" });
    endLocally();
    await setOutcome("declined");
  }

  function agreeToRecording() {
    // Created on the click so browsers (Safari especially) allow it to run.
    if (isCallerRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new Ctx();
      audioCtxRef.current.resume().catch(() => {});
    }
    setMyAgree(true);
    send({ type: "agree" });
  }

  useEffect(() => {
    if (phase === "consent" && myAgree && otherAgree) goLive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myAgree, otherAgree, phase]);

  // ---- Connecting ----
  // The caller makes the offer; the person receiving the call answers it.
  async function goLive() {
    const session = sessionRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (session !== sessionRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      localStreamRef.current = stream;
      const pc = makePeerConnection(stream);
      setPhase("live");
      if (isCallerRef.current) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        send({ type: "offer", offer });
      } else {
        await answerIfReady();
      }
    } catch {
      failCall("Could not access the microphone.");
    }
  }

  async function answerIfReady() {
    const pc = pcRef.current;
    const offer = offerRef.current;
    if (isCallerRef.current || !pc || !offer) return;
    offerRef.current = null;
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    flushIce();
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    send({ type: "answer", answer });
  }

  function makePeerConnection(stream) {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate) send({ type: "ice", candidate: e.candidate });
    };
    pc.ontrack = (e) => {
      if (audioRef.current) {
        audioRef.current.srcObject = e.streams[0];
        audioRef.current.play().catch(() => {});
      }
      if (isCallerRef.current && !recorderRef.current) startRecording(stream, e.streams[0]);
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed") failCall("The call could not connect. Please try text chat.");
      if (pc.connectionState === "connected" && isCallerRef.current) setOutcome("answered").then(() => {});
    };
    pcRef.current = pc;
    return pc;
  }

  function failCall(message) {
    send({ type: "hangup" });
    setOutcome("ended").then(() => {});
    endLocally();
    setError(message);
  }

  // ---- Recording (both voices mixed into one file) ----
  function startRecording(local, remote) {
    try {
      const ctx = audioCtxRef.current;
      const mix = ctx.createMediaStreamDestination();
      ctx.createMediaStreamSource(local).connect(mix);
      ctx.createMediaStreamSource(remote).connect(mix);

      const rec = new MediaRecorder(mix.stream);
      const chunks = [];
      const callId = callIdRef.current;
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => uploadRecording(chunks, rec.mimeType, callId);
      rec.start(1000);
      recorderRef.current = rec;
    } catch {
      // Members were told every call is recorded, so don't continue without it.
      failCall("Recording could not start on this browser, so the call was ended.");
    }
  }

  async function uploadRecording(chunks, mimeType, callId) {
    if (!chunks.length) return;
    const type = mimeType || "audio/webm";
    const ext = type.includes("mp4") ? "mp4" : "webm";
    const path = `${me}/${callId}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("call-recordings")
      .upload(path, new Blob(chunks, { type }), { contentType: type.split(";")[0] });
    if (uploadError) {
      console.error("Recording upload failed:", uploadError);
      setError("The call ended, but the recording could not be saved.");
      return;
    }
    await supabase.rpc("set_call_outcome", { call_id: callId, new_outcome: "ended", path });
  }

  function hangUp() {
    send({ type: "hangup" });
    // The caller's upload sets the outcome and file path.
    if (!recorderRef.current) setOutcome("ended").then(() => {});
    endLocally();
  }

  function toggleMute() {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = muted;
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
          <button type="button" className="link-btn" onClick={cancelCall}>
            Cancel
          </button>
        </div>
      )}

      {phase === "incoming" && (
        <div className="notice">
          <strong>{otherName || "Someone"} is calling you.</strong>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <button type="button" className="btn" onClick={acceptIncoming}>Answer</button>
            <button type="button" className="btn btn-outline" onClick={declineCall}>Decline</button>
          </div>
        </div>
      )}

      {phase === "consent" && (
        <div className="notice">
          <strong>This call will be recorded</strong>
          <p className="muted" style={{ margin: "6px 0" }}>
            GoFind records calls for safety and to resolve disputes. Admins listen only when there's a
            complaint or safety concern. By selecting "Accept and join", you agree to the recording.
            If you don't agree, select "Decline" and use text chat.{" "}
            <a href="/privacy" target="_blank" rel="noreferrer">Privacy policy</a>
          </p>
          {myAgree ? (
            <p className="muted">Waiting for {otherName || "the other person"} to accept...</p>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn" onClick={agreeToRecording}>Accept and join</button>
              <button type="button" className="btn btn-outline" onClick={declineCall}>Decline</button>
            </div>
          )}
        </div>
      )}

      {phase === "live" && (
        <div className="notice">
          <strong>On a call with {otherName || "this person"} (recorded)</strong>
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