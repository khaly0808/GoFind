import { useState } from "react";
import { supabase } from "../lib/supabase";
import MessageButton from "./MessageButton";

export default function ApplicantActions({ application }) {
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
    if (error) setError("The decision could not be saved. Please try again.");
    else setStatus(next);
  }

  return (
    <div style={{ marginTop: 10 }}>
      <p style={{ margin: "0 0 8px" }}>
        Status: <strong>{status === "accepted" ? "Accepted" : status === "declined" ? "Declined" : "Waiting for your decision"}</strong>
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {status !== "accepted" && (
          <button type="button" className="btn" disabled={busy} onClick={() => decide("accepted")}>
            Accept
          </button>
        )}
        {status !== "declined" && (
          <button type="button" className="btn btn-outline" disabled={busy} onClick={() => decide("declined")}>
            Decline
          </button>
        )}
      </div>
      {error && <div className="notice bad">{error}</div>}
      {status === "accepted" && (
        <div style={{ marginTop: 10 }}>
          <MessageButton freelancerId={application.freelancer_id} />
        </div>
      )}
    </div>
  );
}