import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const bucket = () => supabase.storage.from("call-recordings");

const OUTCOME = {
  ringing: { label: "No answer", cls: "off" },
  answered: { label: "Answered", cls: "live" },
  ended: { label: "Ended", cls: "live" },
  declined: { label: "Declined", cls: "bad" },
};

// New recordings are a folder of 5-second parts; older ones are a single file.
async function loadRecording(path) {
  let files = [path];
  if (!/\.(webm|mp4)$/.test(path)) {
    files = [];
    for (let offset = 0; ; offset += 100) {
      const { data, error } = await bucket().list(path, { limit: 100, offset, sortBy: { column: "name", order: "asc" } });
      if (error) throw error;
      files.push(...data.map((f) => `${path}/${f.name}`));
      if (data.length < 100) break;
    }
  }
  if (!files.length) throw new Error("No recording was saved for this call.");
  const parts = [];
  for (const file of files) {
    const { data, error } = await bucket().download(file);
    if (error) throw new Error("Could not open this recording.");
    parts.push(data);
  }
  return new Blob(parts, { type: parts[0].type });
}

export default function CallRow({ call }) {
  const [reason, setReason] = useState("");
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  const minutes =
    call.ended_at && call.started_at
      ? Math.max(0, Math.round((new Date(call.ended_at) - new Date(call.started_at)) / 60000))
      : null;

  async function play() {
    setLoading(true);
    setErr("");
    try {
      // Logs the reason first; the database refuses the file without it.
      const { error } = await supabase.rpc("admin_open_recording", { p_call: String(call.id), p_reason: reason });
      if (error) throw error;
      const blob = await loadRecording(call.recording_path || `${call.caller_id}/${call.id}`);
      setUrl(URL.createObjectURL(blob));
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  }

  const out = OUTCOME[call.outcome] || { label: call.outcome || "Unknown", cls: "off" };
  const noRecording =
    call.outcome === "declined" || (call.outcome === "ringing" && !call.recording_path);
  const when = new Date(call.started_at).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <article className="ad-call">
      <div className="ad-call-top">
        <div className="ad-row-main">
          <strong>
            {call.caller?.full_name || "Someone"} called {call.receiver?.full_name || "someone"}
          </strong>
          <span className="ad-meta">
            {when}
            {minutes !== null ? `, ${minutes} min` : ""}
          </span>
        </div>
        <span className={`ad-chip ad-chip--${out.cls}`}>{out.label}</span>
      </div>

      {url ? (
        <audio controls src={url} className="ad-audio" />
      ) : noRecording ? (
        <p className="ad-meta">No recording for this call.</p>
      ) : (
        <details className="ad-details">
          <summary>Review recording</summary>
          <div className="ad-reason">
            <label htmlFor={`reason-${call.id}`}>Complaint or safety reason</label>
            <input
              id={`reason-${call.id}`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
              placeholder="Describe the complaint or concern (at least 10 characters)"
            />
            <button type="button" className="btn btn-outline ad-small" onClick={play} disabled={loading || reason.trim().length < 10}>
              {loading ? "Loading..." : "Play recording"}
            </button>
          </div>
        </details>
      )}
      {err && <div className="notice bad">{err}</div>}
    </article>
  );
}
