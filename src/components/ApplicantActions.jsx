import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import MessageButton from "./MessageButton";

export default function ApplicantActions({ application, onStatusChange }) {
  const [status, setStatus] = useState(application.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function decide(next) {
    setBusy(true);
    setError("");
    const { error } = await supabase.rpc("set_application_status", {
      app_id: application.id,
      new_status: next,
    });
    setBusy(false);
    if (error) {
      setError("The decision could not be saved. Please try again.");
    } else {
      setStatus(next);
      onStatusChange?.(application.id, next);
    }
  }

  return (
    <>
      <div className="ap-actions">
        <Link to={`/freelancers/${application.freelancer_id}`} className="ap-btn">
          View full profile <span aria-hidden="true">→</span>
        </Link>

        <div className="ap-msg">
          <MessageButton freelancerId={application.freelancer_id} />
        </div>

        {status !== "accepted" && (
          <button type="button" className="ap-btn ap-btn--ok" disabled={busy} onClick={() => decide("accepted")}>
            Accept
          </button>
        )}
        {status !== "declined" && (
          <button type="button" className="ap-btn ap-btn--no" disabled={busy} onClick={() => decide("declined")}>
            Decline
          </button>
        )}
      </div>
      {error && <div className="notice bad">{error}</div>}
    </>
  );
}