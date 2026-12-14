import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

// Mount <CallManager /> once in App.jsx. Use <CallButton /> wherever a call can start.
const FALLBACK_ICE = [{ urls: "stun:stun.cloudflare.com:3478" }];

export function CallButton({ conversationId, otherId, otherName }) {
  return (
    <button type="button" className="btn btn-outline" disabled={!otherId}
      onClick={() => window.dispatchEvent(new CustomEvent("gofind:call", { detail: { conversationId, otherId, otherName } }))}>
      Call
    </button>
  );
}

const newCall = (extra) => ({ ice: [], timers: [], uploads: Promise.resolve(), part: 0, ...extra });

export default function CallManager() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState({ phase: "idle" });
  const [agreed, setAgreed] = useState({ me: false, other: false });
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");
  const call = useRef(null); // the one active call
  const audioRef = useRef(null);
  const me = user?.id;

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  // Listen for incoming calls on every page.
  useEffect(() => {
    if (!me) return;
    const inbox = supabase.channel(`inbox:${me}`)
      .on("broadcast", { event: "ring" }, async ({ payload }) => {
        if (call.current) return;
        // Ignore rings that don't match a real, open call to this user.
        const { data: row } = await supabase.from("call_logs").select("id")
          .eq("id", payload.callId).eq("receiver_id", me).is("ended_at", null).maybeSingle();
        if (!row || call.current) return;
        const c = (call.current = newCall({ id: payload.callId, caller: false, name: payload.fromName }));
        await join(c);
        if (call.current === c) setView({ phase: "incoming", name: c.name });
      })
      .subscribe();
    const onStart = (e) => startCall(e.detail);
    const onLeave = () => call.current && send({ type: "hangup" });
    window.addEventListener("gofind:call", onStart);
    window.addEventListener("pagehide", onLeave);
    return () => {
      window.removeEventListener("gofind:call", onStart);
      window.removeEventListener("pagehide", onLeave);
      onLeave();
      end();
      supabase.removeChannel(inbox);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  function join(c) {
    return new Promise((resolve) => {
      c.channel = supabase.channel(`call:${c.id}`)
        .on("broadcast", { event: "signal" }, ({ payload }) => call.current === c && onSignal(c, payload))
        .subscribe((status) => status === "SUBSCRIBED" && resolve());
    });
  }

  function send(payload) {
    call.current?.channel?.send({ type: "broadcast", event: "signal", payload });
  }

  function setOutcome(c, outcome, path) {
    const args = { call_id: c.id, new_outcome: outcome };
    if (path) args.path = path;
    return supabase.rpc("set_call_outcome", args).then(({ error: e }) => e && console.error(e));
  }

  function end(message = "") {
    const c = call.current;
    if (!c) return;
    call.current = null;
    c.timers.forEach(clearTimeout);
    if (c.recorder && c.recorder.state !== "inactive") c.recorder.stop();
    c.pc?.close();
    c.stream?.getTracks().forEach((t) => t.stop());
    c.ctx?.close().catch(() => {});
    if (c.channel) setTimeout(() => supabase.removeChannel(c.channel), 1000);
    setView({ phase: "idle" });
    setAgreed({ me: false, other: false });
    setMuted(false);
    setError(message);
  }

  // Tell the other person, record the outcome, close.
  function finish(message, outcome = "ended") {
    const c = call.current;
    if (!c) return;
    send({ type: "hangup" });
    if (!c.recorder) setOutcome(c, outcome);
    end(message);
  }

  async function startCall({ conversationId, otherId, otherName }) {
    if (call.current) return;
    setError("");
    const c = (call.current = newCall({ caller: true, name: otherName }));
    setView({ phase: "ringing", name: otherName });
    const { data, error: e } = await supabase.rpc("start_call", { cid: conversationId });
    if (call.current !== c) return;
    if (e) return end("Could not start the call. Please try again.");
    c.id = data;
    await join(c);
    if (call.current !== c) return;

    const payload = { callId: data, fromName: user.user_metadata?.full_name || "A GoFind member" };
    const ring = () => {
      const ch = supabase.channel(`inbox:${otherId}`);
      const sent = ch.httpSend ? ch.httpSend("ring", payload) : ch.send({ type: "broadcast", event: "ring", payload });
      Promise.resolve(sent).finally(() => supabase.removeChannel(ch));
    };
    ring();
    c.ringer = setInterval(ring, 3000); // catches someone who opens the site mid-ring
    c.timers.push(c.ringer, setTimeout(() => !c.answered && finish("No answer. Send a message instead."), 45000));
  }

  function onSignal(c, p) {
    if (p.type === "accept") {
      c.answered = true;
      clearInterval(c.ringer);
      setView({ phase: "consent", name: c.name });
    } else if (p.type === "decline" || p.type === "hangup") {
      end();
    } else if (p.type === "agree") {
      setAgreed((a) => ({ ...a, other: true }));
    } else if (p.type === "offer") {
      c.offer = p.sdp;
      answerIfReady(c);
    } else if (p.type === "answer") {
      c.pc?.setRemoteDescription(p.sdp).then(() => flushIce(c));
    } else if (p.type === "ice") {
      c.ice.push(p.candidate);
      flushIce(c);
    }
  }

  function flushIce(c) {
    if (c.pc?.remoteDescription) c.ice.splice(0).forEach((x) => c.pc.addIceCandidate(x).catch(() => {}));
  }

  function accept() {
    send({ type: "accept" });
    setView({ phase: "consent", name: call.current.name });
  }

  function decline() {
    const c = call.current;
    send({ type: "decline" });
    setOutcome(c, "declined");
    end();
  }

  function agree() {
    const c = call.current;
    if (c.caller) {
      c.ctx = new (window.AudioContext || window.webkitAudioContext)(); // needs a click
      c.ctx.resume();
    }
    setAgreed((a) => ({ ...a, me: true }));
    send({ type: "agree" });
  }

  useEffect(() => {
    if (view.phase === "consent" && agreed.me && agreed.other) goLive(call.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agreed, view.phase]);

  async function goLive(c) {
    setView({ phase: "live", name: c.name });
    try {
      const [stream, turn] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ audio: true }),
        supabase.functions.invoke("turn-credentials").catch(() => ({})),
      ]);
      if (call.current !== c) return stream.getTracks().forEach((t) => t.stop());
      c.stream = stream;
      const pc = (c.pc = new RTCPeerConnection({ iceServers: turn.data?.iceServers || FALLBACK_ICE }));
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));
      pc.onicecandidate = (e) => e.candidate && send({ type: "ice", candidate: e.candidate.toJSON() });
      pc.ontrack = (e) => {
        audioRef.current.srcObject = e.streams[0];
        audioRef.current.play().catch(() => {});
        if (c.caller && !c.recorder) record(c, e.streams[0]);
      };
      pc.onconnectionstatechange = () => {
        if (call.current !== c) return;
        clearTimeout(c.drop);
        if (pc.connectionState === "connected" && c.caller) setOutcome(c, "answered");
        if (pc.connectionState === "failed") finish("The call could not connect. Please use text chat.");
        if (pc.connectionState === "disconnected") c.timers.push((c.drop = setTimeout(() => finish("The call dropped."), 15000)));
      };
      if (c.caller) {
        await pc.setLocalDescription(await pc.createOffer());
        send({ type: "offer", sdp: pc.localDescription.toJSON() });
      } else {
        await answerIfReady(c);
      }
    } catch {
      if (call.current === c) finish("Could not access the microphone.");
    }
  }

  async function answerIfReady(c) {
    if (c.caller || !c.pc || !c.offer) return;
    const offer = c.offer;
    c.offer = null;
    await c.pc.setRemoteDescription(offer);
    flushIce(c);
    await c.pc.setLocalDescription(await c.pc.createAnswer());
    send({ type: "answer", sdp: c.pc.localDescription.toJSON() });
  }

  // Both voices, uploaded every 5 seconds: callerId/callId/part-00001.webm
  function record(c, remote) {
    try {
      const mix = c.ctx.createMediaStreamDestination();
      c.ctx.createMediaStreamSource(c.stream).connect(mix);
      c.ctx.createMediaStreamSource(remote).connect(mix);
      const rec = (c.recorder = new MediaRecorder(mix.stream));
      const folder = `${me}/${c.id}`;
      rec.ondataavailable = ({ data }) => {
        if (!data.size) return;
        const n = String(++c.part).padStart(5, "0");
        const type = (rec.mimeType || "audio/webm").split(";")[0];
        const ext = type.includes("mp4") ? "mp4" : "webm";
        c.uploads = c.uploads.then(async () => {
          const { error: e } = await supabase.storage.from("call-recordings")
            .upload(`${folder}/part-${n}.${ext}`, data, { contentType: type });
          if (e) {
            console.error(e);
            if (call.current === c) finish("The recording could not be saved, so the call was ended.");
          } else if (n === "00001") {
            await setOutcome(c, "answered", folder);
          }
        });
      };
      rec.onstop = () => c.uploads.then(() => setOutcome(c, "ended", c.part ? folder : undefined));
      rec.start(5000);
    } catch {
      finish("Recording could not start on this browser, so the call was ended.");
    }
  }

  function toggleMute() {
    const track = call.current?.stream?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = muted;
    setMuted(!muted);
  }

  const { phase, name } = view;
  const other = name || "the other person";
  const box = { position: "fixed", right: 16, bottom: 16, left: 16, maxWidth: 420, marginLeft: "auto", zIndex: 1000 };

  return (
    <>
      <audio ref={audioRef} autoPlay />
      {(phase !== "idle" || error) && (
        <div className="notice" style={{ ...box, background: "#fff", color: "#14213D", boxShadow: "0 8px 30px #14213d40" }}>
          {phase === "idle" && <>{error} <button className="link-btn" onClick={() => setError("")}>Close</button></>}
          {phase === "ringing" && <>Calling {other}... <button className="link-btn" onClick={() => finish()}>Cancel</button></>}
          {phase === "incoming" && (
            <>
              <strong>{other} is calling you.</strong>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button className="btn" onClick={accept}>Answer</button>
                <button className="btn btn-outline" onClick={decline}>Decline</button>
              </div>
            </>
          )}
          {phase === "consent" && (
            <>
              <strong>This call will be recorded</strong>
              <p className="muted">
                GoFind records calls for safety and to resolve disputes. Admins listen only when there's a
                complaint or safety concern. By selecting "Accept and join", you agree to the recording.
                If you don't agree, select "Decline" and use text chat.{" "}
                <a href="/privacy" target="_blank" rel="noreferrer">Privacy policy</a>
              </p>
              {agreed.me ? <p>Waiting for {other} to accept...</p> : (
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn" onClick={agree}>Accept and join</button>
                  <button className="btn btn-outline" onClick={decline}>Decline</button>
                </div>
              )}
            </>
          )}
          {phase === "live" && (
            <>
              <strong>On a call with {other} (recorded)</strong>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button className="btn btn-outline" onClick={toggleMute}>{muted ? "Unmute" : "Mute"}</button>
                <button className="btn" onClick={() => finish()}>Hang up</button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
