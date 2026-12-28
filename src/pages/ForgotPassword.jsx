import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabase } from "../lib/supabase";
import AuthShell from "../components/AuthShell";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

const POINTS = [
  "We email a reset link to your address.",
  "Open the link on this same device.",
  "Choose a new password, then log in.",
];

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);

  const resetCaptcha = () => {
    setCaptchaToken(null);
    captchaRef.current?.reset();
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (SITE_KEY && !captchaToken) {
      setMsg("Please wait for the security check to finish, then try again.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      // The link in the email sends the person to this page.
      redirectTo: `${window.location.origin}/reset-password`,
      captchaToken: captchaToken || undefined,
    });
    setBusy(false);

    if (error) {
      setMsg(error.message);
      resetCaptcha();
      return;
    }
    setSent(true);
  };

  return (
    <AuthShell
      title="Reset your password"
      intro="Enter the email you signed up with and we will send you a link to choose a new password."
      sideTitle="What happens next"
      points={POINTS}
    >

        {sent ? (
          <div className="notice ok" role="status">
            If an account exists for {email}, a reset link is on its way. Check your inbox, Updates and Spam folders,
            then open the link on this same device.
          </div>
        ) : (
          <form onSubmit={submit} className="form">
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            {SITE_KEY && (
              <Turnstile
                ref={captchaRef}
                siteKey={SITE_KEY}
                options={{ size: "flexible" }}
                onSuccess={(token) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken(null)}
                onError={() => setCaptchaToken(null)}
              />
            )}

            <button className="btn" disabled={busy}>
              {busy ? "Please wait..." : "Send reset link"}
            </button>
            {msg && <div className="notice bad">{msg}</div>}
          </form>
        )}

        <p className="au-foot">
          <Link to="/login">Back to log in</Link>
        </p>
    </AuthShell>
  );
}
