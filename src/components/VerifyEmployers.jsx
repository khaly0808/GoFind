import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function VerifyEmployers() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = async () => {
    const { data, error: err } = await supabase.rpc("admin_list_verifiable");
    if (err) setError(err.message);
    else setRows(data);
  };
  useEffect(() => {
    load();
  }, []);

  const toggle = async (row) => {
    const name = row.name || "this member";
    if (!row.verified && !window.confirm(`Mark ${name} as verified? Do this only after checking their identity and work.`)) return;
    setBusy(row.id);
    setError("");
    const { error: err } = await supabase.rpc("admin_set_verified", { uid: row.id, value: !row.verified });
    if (err) setError(err.message);
    else await load();
    setBusy("");
  };

  return (
    <div className="ad-card">
      {error && <div className="notice bad" role="alert">{error}</div>}
      {!rows ? (
        !error && <p className="muted">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="ad-empty"><p>No employers or freelancers have signed up yet.</p></div>
      ) : (
        <ul className="ad-rows">
          {rows.map((r) => (
            <li className="ad-row" key={r.id}>
              <div className="ad-row-main">
                <strong>{r.name || "Unnamed member"}</strong>
                <span className="ad-meta">{r.role === "employer" ? "Employer" : "Freelancer"} · {r.email}{r.verified ? " · Verified" : ""}{r.requested ? " · Requested verification" : ""}</span>
              </div>
              <a href={`/freelancers/${r.id}`} target="_blank" rel="noreferrer">View profile</a>
              {r.requested && (
                <button type="button" className="btn btn-outline" onClick={async () => {
                  const res = await supabase.rpc("admin_dismiss_request", { uid: r.id });
                  if (res.error) setError(res.error.message);
                  else load();
                }}>Decline</button>
              )}
              <button type="button" className={r.verified ? "btn btn-outline" : "btn"} disabled={busy === r.id} onClick={() => toggle(r)}>
                {r.verified ? "Remove badge" : "Verify"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
