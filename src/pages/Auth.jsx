import { useRef, useState } from "react";
import { useNavigate, useSearchParams, useLocation, Link } from "react-router-dom";
import { afterLogin } from "../lib/authState";
import { Turnstile } from "@marsidev/react-turnstile";
import PasswordField from "../components/PasswordField";
import { supabase } from "../lib/supabase";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const ROLE_HINTS = {
  jobseeker: "Apply for approved roles and contact employers.",
  client: "Find and engage a professional for your project.",
  employer: "Publish opportunities and review applicants.",
  freelancer: "Present your portfolio and engage with clients.",
};

export default function Auth({ mode }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const ref = params.get("ref");

 const roleParam = params.get("role");
const [form, setForm] = useState({
  full_name: "",
  email: "",
  password: "",
  role: Object.keys(ROLE_HINTS).includes(roleParam) ? roleParam : "freelancer",
});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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

    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          captchaToken: captchaToken || undefined,
          data: {
            full_name: form.full_name.trim(),
            role: form.role,
            ref: ref || null,
          },
        },
      });
      if (error) {
        setMsg(error.message);
        resetCaptcha();
      } else if (!data.session) {
        setMsg("Check your email to confirm your account, then log in.");
        resetCaptcha();
      } else {
        navigate(afterLogin(location), { replace: true });
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
        options: { captchaToken: captchaToken || undefined },
      });
      if (error) {
        setMsg(error.message);
        resetCaptcha();
      } else {
        navigate(afterLogin(location), { replace: true });
      }
    }
    setBusy(false);
  };

  return (
    <section className="section">
      <div className="container narrow">
        <h1>{isSignup ? "Create your account" : "Log in"}</h1>
        <form onSubmit={submit} className="form">
          {isSignup && (
            <>
              <label>
                Full name
                <input name="full_name" value={form.full_name} onChange={update} required maxLength={100} />
              </label>
             <label>
  Join GoFind as
  <select name="role" value={form.role} onChange={update}>
  <option value="jobseeker">Career Seeker (full-time, part-time, contract, internship)</option>
  <option value="client">Client (engage a freelancer)</option>
  <option value="employer">Employer (recruit talent)</option>
  <option value="freelancer">Freelancer (offer professional services)</option>
</select>
</label>
<p className="muted" style={{ margin: 0 }}>{ROLE_HINTS[form.role]}</p>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={update} required />
          </label>
                   <label>
            Password
            <PasswordField name="password" value={form.password} onChange={update} required minLength={6} autoComplete={isSignup ? "new-password" : "current-password"} />
          </label>

          {!isSignup && (
            <p style={{ margin: 0 }}>
              <Link to="/forgot-password">Forgot your password?</Link>
            </p>
          )}

          {SITE_KEY && (
            <Turnstile
              ref={captchaRef}
              siteKey={SITE_KEY}
              onSuccess={(token) => setCaptchaToken(token)}
              onExpire={() => setCaptchaToken(null)}
              onError={() => setCaptchaToken(null)}
            />
          )}

{isSignup && (
  <p className="muted">
    By signing up you agree to our <Link to="/terms">Terms</Link> and{" "}
    <Link to="/privacy">Privacy Policy</Link>.
  </p>
)}
          <button className="btn" disabled={busy}>
            {busy ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
          </button>
          {msg && <div className="notice bad">{msg}</div>}
        </form>
        <p style={{ marginTop: 16 }}>
          {isSignup ? (
            <>Already have an account? <Link to="/login" state={location.state}>Log in</Link></>
          ) : (
            <>New here? <Link to="/signup" state={location.state}>Create an account</Link></>
          )}
        </p>
      </div>
    </section>
  );
}