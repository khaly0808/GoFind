import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabase } from "../lib/supabase";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const ROLE_HINTS = {
  freelancer: "Offer your skills to clients. Your profile and portfolio are public.",
  jobseeker: "Find jobs, contracts and internships. Only employers you apply to can see your profile.",
  employer: "Post opportunities and review the people who apply.",
  client: "Browse freelancers and find the right person for your project.",
};

// Only accept a role from the link if it is one of the four real roles
const isValidRole = (r) =>
  typeof r === "string" && Object.prototype.hasOwnProperty.call(ROLE_HINTS, r);

export default function Auth({ mode }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const ref = params.get("ref");
  const roleParam = params.get("role");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: isValidRole(roleParam) ? roleParam : "freelancer",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);

  // If the link changes while this page is open (for example from
  // /signup?role=client to /signup?role=employer), follow it
  useEffect(() => {
    if (isSignup && isValidRole(roleParam)) {
      setForm((f) => ({ ...f, role: roleParam }));
    }
  }, [roleParam, isSignup]);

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
        navigate("/jobs");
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
        navigate("/jobs");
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
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={update}
                  required
                  maxLength={100}
                />
              </label>
              <label>
                Join GoFind as
                <select name="role" value={form.role} onChange={update}>
                  <option value="freelancer">Freelancer (offer my skills to clients)</option>
                  <option value="jobseeker">Job seeker (find a job, contract or internship)</option>
                  <option value="employer">Employer (post jobs, contracts and internships)</option>
                  <option value="client">Client (hire a freelancer for my project)</option>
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
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={update}
              required
              minLength={6}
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
            <>Already have an account? <Link to="/login">Log in</Link></>
          ) : (
            <>New here? <Link to="/signup">Create an account</Link></>
          )}
        </p>
      </div>
    </section>
  );
}
