import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const bucket = () => supabase.storage.from("call-recordings");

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

  return (
    <div className="card">
      <h3>{call.caller?.full_name || "Someone"} → {call.receiver?.full_name || "Someone"}</h3>
      <p className="muted">
        {new Date(call.started_at).toLocaleString()} · {call.outcome}
        {minutes !== null ? ` · ${minutes} min` : ""}
      </p>
      {url ? (
        <audio controls src={url} style={{ width: "100%" }} />
      ) : call.outcome === "declined" ? (
        <p className="muted">No recording for this call.</p>
      ) : (
        <>
          <label>
            Complaint or safety reason{" "}
            <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
          </label>
          <button type="button" className="btn btn-outline" onClick={play} disabled={loading || reason.trim().length < 10}>
            {loading ? "Loading..." : "Play recording"}
          </button>
        </>
      )}
      {err && <div className="notice bad">{err}</div>}
    </div>
  );
}
