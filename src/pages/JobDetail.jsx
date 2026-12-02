import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

const LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };

export default function JobDetail() {
  const { id } = useParams();
  const { session, profile } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | already | error
  const [err, setErr] = useState("");

  useEffect(() => {
    supabase
      .from("jobs")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        setJob(data);
        setLoading(false);
      });
  }, [id]);

  const apply = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setErr("");
    const { error } = await supabase.from("applications").insert({
      job_id: id,
      freelancer_id: session.user.id,
      message: message.trim() || null,
      contact: contact.trim(),
    });
    if (!error) setStatus("sent");
    else if (error.code === "23505") setStatus("already");
    else {
      setErr(error.message);
      setStatus("error");
    }
  };

  if (loading) return <p className="container section">Loading...</p>;
  if (!job) return <p className="container section">This opportunity is not available.</p>;

  return (
    <section className="section">
      <div className="container narrow">
        <p><Link to="/jobs">← All opportunities</Link></p>
        <h1>{job.title}</h1>
        <p className="muted">
          {job.company_name} · {LABEL[job.job_type]}
          {job.location ? ` · ${job.location}` : ""}
          {job.is_remote ? " · Remote" : ""}
        </p>
        <p style={{ whiteSpace: "pre-wrap" }}>{job.description}</p>

        <h2>Apply</h2>
        {!session ? (
          <p><Link to="/login">Log in</Link> or <Link to="/signup">create a free account</Link> to apply.</p>
       ) : !["freelancer", "jobseeker"].includes(profile?.role) ? (
          <p className="muted">Only freelancer and job seeker accounts can apply.</p>
        ) : status === "sent" ? (
          <div className="notice ok">Application sent. Good luck!</div>
        ) : status === "already" ? (
          <div className="notice ok">You have already applied to this opportunity.</div>
        ) : (
          <form onSubmit={apply} className="form">
            <label>
              Contact email or phone
              <input value={contact} onChange={(e) => setContact(e.target.value)} required maxLength={200} />
            </label>
            <label>
              Message to the employer
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5} maxLength={3000} />
            </label>
            <button className="btn" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Send application"}
            </button>
            {status === "error" && <div className="notice bad">{err}</div>}
          </form>
        )}
      </div>
    </section>
  );
}