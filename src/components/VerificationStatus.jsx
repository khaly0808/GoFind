import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import VerifiedBadge from "./VerifiedBadge";
import "./notices.css";

export default function VerificationStatus() {
  const { profile } = useAuth();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  if (!profile || !["employer", "freelancer"].includes(profile.role)) return null;
  const pending = sent || Boolean(profile.verify_requested_at);

  const request = async () => {
    setError("");
    const res = await supabase.rpc("request_verification");
    if (res.error) setError("Your request was not sent. Please try again.");
    else setSent(true);
  };

  return (
    <div className="container">
      <div className="nt-status">
        {profile.verified ? (
          <>
            <span>Your account is verified.</span>
            <VerifiedBadge kind={profile.role} />
          </>
        ) : (
          <>
            <span>{pending ? "Verification requested. Our team will contact you." : "Not yet verified. Complete your profile, then request a check."}</span>
            {!pending && <button type="button" className="btn" onClick={request}>Request verification</button>}
          </>
        )}
        {error && <p className="notice bad" role="alert">{error}</p>}
      </div>
    </div>
  );
}
