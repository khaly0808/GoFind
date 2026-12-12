import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabase } from "../lib/supabase";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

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
    <section className="section">
      <div className="container narrow">
        <h1>Reset your password</h1>
        <p className="muted">
          Enter the email you signed up with and we will send you a link to choose a new password.
        </p>

        {sent ? (
          <div className="notice">
            If an account exists for {email}, a reset link is on its way. Check your inbox and spam folder,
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

        <p style={{ marginTop: 16 }}>
          <Link to="/login">Back to log in</Link>
        </p>
      </div>
    </section>
  );
}
