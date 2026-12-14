import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import CallRow from "../components/CallRow";

export default function Admin() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [calls, setCalls] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    const j = await supabase
      .from("jobs")
      .select("id,title,company_name,job_type,status,description,created_at")
      .order("created_at", { ascending: false });
    const e = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    const c = await supabase
      .from("call_logs")
      .select(
        "id,caller_id,started_at,ended_at,outcome,recording_path,caller:caller_id(full_name),receiver:receiver_id(full_name)"
      )
      .order("started_at", { ascending: false })
      .limit(100);
    if (j.error || e.error || c.error) setError((j.error || e.error || c.error).message);
    setJobs(j.data || []);
    setEnquiries(e.data || []);
    setCalls(c.data || []);
  };

  useEffect(() => {
    if (profile?.is_admin) load();
  }, [profile]);

  if (!profile?.is_admin)
    return <p className="container section">This page is for administrators only.</p>;

  const setJob = async (id, status) => {
    const { error } = await supabase.rpc("admin_set_job_status", { p_job: id, p_status: status });
    if (error) setError(error.message);
    else load();
  };

  const setEnquiry = async (id, status) => {
    const { error } = await supabase.rpc("admin_set_enquiry_status", { p_id: id, p_status: status });
    if (error) setError(error.message);
    else load();
  };

  return (
    <section className="section">
      <div className="container">
        <h1>Admin</h1>
        {error && <div className="notice bad">{error}</div>}

        <h2>Opportunities</h2>
        <div className="list">
          {jobs.map((j) => (
            <div className="card" key={j.id}>
              <h3>{j.title}</h3>
              <p className="muted">{j.company_name} · {j.job_type} · {j.status}</p>
              <p style={{ whiteSpace: "pre-wrap" }}>{j.description}</p>
              <div className="actions">
                {j.status !== "approved" && (
                  <button className="btn" onClick={() => setJob(j.id, "approved")}>Approve</button>
                )}
                {j.status !== "closed" && (
                  <button className="btn btn-outline" onClick={() => setJob(j.id, "closed")}>Close</button>
                )}
              </div>
            </div>
          ))}
          {jobs.length === 0 && <p className="muted">Nothing here yet.</p>}
        </div>

        <h2 style={{ marginTop: 40 }}>Enquiries</h2>
        <div className="list">
          {enquiries.map((q) => (
            <div className="card" key={q.id}>
              <h3>{q.name} <span className="muted">· {q.topic}</span></h3>
              <p><a href={`mailto:${q.email}`}>{q.email}</a> · {new Date(q.created_at).toLocaleDateString()}</p>
              <p style={{ whiteSpace: "pre-wrap" }}>{q.message}</p>
              <label>
                Status{" "}
                <select value={q.status} onChange={(e) => setEnquiry(q.id, e.target.value)}>
                  <option value="new">New</option>
                  <option value="replied">Replied</option>
                  <option value="closed">Closed</option>
                </select>
              </label>
            </div>
          ))}
          {enquiries.length === 0 && <p className="muted">No enquiries yet.</p>}
        </div>

        <h2 style={{ marginTop: 40 }}>Calls</h2>
        <div className="list">
          {calls.map((c) => (
            <CallRow key={c.id} call={c} />
          ))}
          {calls.length === 0 && <p className="muted">No calls yet.</p>}
        </div>
      </div>
    </section>
  );
}
