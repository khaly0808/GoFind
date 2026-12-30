import EditJob from "../components/EditJob";
import VerifiedBadge from "../components/VerifiedBadge";
import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import ReportLink from "../components/ReportLink";
import { authState } from "../lib/authState";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import MessageButton from "../components/MessageButton";
import "./jobs.css";

const LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };
const STATUS_LABEL = { pending: "Waiting for the employer", accepted: "Accepted", declined: "Not selected" };

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function JobDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { session, profile } = useAuth();
  const userId = session?.user?.id;
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [err, setErr] = useState("");
  const [mine, setMine] = useState(null); // my existing application
  const [verified, setVerified] = useState(false);
  const [address, setAddress] = useState("");
  const [count, setCount] = useState(null); // applicants, for the job owner

  useEffect(() => {
    let off = false;
    setVerified(false);
    setAddress("");
    if (job?.employer_id)
      supabase.rpc("employer_verified", { uid: job.employer_id }).then(({ data }) => !off && setVerified(data === true));
    // The database returns this only to the employer, accepted applicants and admins.
    if (job?.id && userId)
      supabase.from("job_addresses").select("address").eq("job_id", job.id).then(({ data }) => !off && setAddress(data?.[0]?.address || ""));
    return () => {
      off = true;
    };
  }, [job?.id, job?.employer_id, userId]);

  const isOwner = !!userId && job?.employer_id === userId;
  const canApply = ["freelancer", "jobseeker"].includes(profile?.role);
  const isClient = profile?.role === "client";
  const isJobseeker = profile?.role === "jobseeker";

  useEffect(() => {
    supabase
      .from("jobs")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        setJob(data);
        if (data?.title && window.location.pathname === `/jobs/${id}`) document.title = `${data.title} | GoFind`;
        setLoading(false);
      });
  }, [id]);

  // Pre-fill the contact box with the account email; the person can change it.
  useEffect(() => {
    const email = session?.user?.email;
    if (email) setContact((c) => c || email);
  }, [session]);

  useEffect(() => {
    setMine(null);
    setStatus("idle");
    if (!userId || !canApply) return;
    supabase
      .from("applications")
      .select("status")
      .eq("job_id", id)
      .eq("freelancer_id", userId)
      .maybeSingle()
      .then(({ data }) => setMine(data));
  }, [id, userId, canApply]);

  useEffect(() => {
    setCount(null);
    if (!isOwner) return;
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("job_id", id)
      .then(({ count }) => setCount(count));
  }, [id, isOwner]);

  const apply = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setErr("");
    const { error } = await supabase.from("applications").insert({
      job_id: id,
      freelancer_id: userId,
      message: message.trim() || null,
      contact: contact.trim(),
    });
    if (!error) setStatus("sent");
    else if (error.code === "23505") setMine({ status: "pending" });
    else {
      setErr(error.message);
      setStatus("error");
    }
  };

  const messageCard = (title) => (
    <div className="card" style={{ marginTop: 16 }}>
      {title && <h2 style={{ marginTop: 0 }}>{title}</h2>}
      <p className="muted">Message {job.company_name || "the employer"} directly.</p>
      <MessageButton freelancerId={job.employer_id} toEmployer />
    </div>
  );

  function renderAction() {
    if (isOwner) {
      const state = job.status === "pending" ? "Pending approval" : job.status === "approved" ? "Live" : "Closed";
      return (
        <div>
          <h2>Your opportunity</h2>
          <p className="muted">
            {state}
            {count !== null ? `, ${count} ${count === 1 ? "applicant" : "applicants"}` : ""}
          </p>
          <Link className="btn" to="/dashboard?tab=applicants">View applicants</Link>
        </div>
      );
    }

    if (mine) {
      return (
        <>
          <div className="notice ok">
            You have applied. Status: <strong>{STATUS_LABEL[mine.status] || STATUS_LABEL.pending}</strong>
          </div>
          {isJobseeker && messageCard()}
        </>
      );
    }

    if (isClient) {
      return messageCard("Interested in this opportunity?");
    }

    // Other employers viewing someone else's post see no action here
    if (session && !canApply) return null;
    if (job.status !== "approved") return <p className="muted">This opportunity is not open for applications.</p>;

    return (
      <>
        <h2>Apply</h2>
        {!session ? (
          <div className="jd-guest">
            <p>Applying is free. You need an account so the employer can reply to you.</p>
            <Link className="btn" to="/signup?role=jobseeker" state={authState(location)}>Create a free account</Link>
            <Link className="btn btn-outline" to="/login" state={authState(location)}>Log in</Link>
          </div>
        ) : status === "sent" ? (
          <div className="notice ok">Application sent. Good luck!</div>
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
        {session && isJobseeker && messageCard("Have a question first?")}
      </>
    );
  }

  if (loading) return <p className="container section">Loading...</p>;
  if (!job) return <p className="container section">This opportunity is not available.</p>;

  const action = renderAction();
  // True when the apply panel is on offer, so phones can jump straight to it.
  const canJump = job.status === "approved" && !isOwner && !mine && status !== "sent" && (!session || canApply);
  const initial = (job.company_name || job.title || "?").trim().charAt(0).toUpperCase();

  return (
    <section className="section jd">
      <div className="container jb-wrap jd-wrap">
        <Link to="/jobs" className="jd-back">Back to opportunities</Link>

        <header className="card jd-head">
          <span className="jb-logo jd-logo" aria-hidden="true">{initial}</span>
          <div className="jd-title">
            <h1>{job.title}</h1>
            {job.company_name && <p className="muted jd-company">{job.company_name}</p>}
            {verified && <p className="jd-verified"><VerifiedBadge kind="employer" /></p>}
            <div className="jb-tags">
              {LABEL[job.job_type] && <span>{LABEL[job.job_type]}</span>}
              {job.location && <span>{job.location}</span>}
              {job.is_remote && <span>Remote</span>}
              {job.work_mode === "hybrid" && <span>Hybrid</span>}
            </div>
          </div>
          {canJump && (
            <button type="button" className="btn jd-jump" onClick={() => document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" })}>
              Apply now
            </button>
          )}
          {job.created_at && <small className="jd-posted">Posted {fmtDate(job.created_at)}</small>}
        </header>

        <div className={"jd-grid" + (action ? "" : " jd-grid--solo")}>
          <article className="card jd-desc">
            <h2>About this opportunity</h2>
            <div className="jd-text">{job.description}</div>
            {address && <p><strong>Workplace address:</strong> {address}</p>}
            {job.pay_range && <p><strong>Pay:</strong> {job.pay_range}</p>}
            {job.transport_support && <p><strong>Transport support:</strong> {job.transport_support}</p>}
            <p className="muted"><strong>Stay safe:</strong> never pay money to apply for or get a job.</p>
          </article>
          {action && <aside className="card jd-side" id="apply">{action}</aside>}
        </div>
        {!isOwner && <ReportLink what="listing" />}
        {isOwner && <EditJob key={job.id} job={job} />}
      </div>
    </section>
  );
}
