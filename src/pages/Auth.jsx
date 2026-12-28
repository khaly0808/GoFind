import { useRef, useState } from "react";
import { useNavigate, useSearchParams, useLocation, Link } from "react-router-dom";
import { afterLogin } from "../lib/authState";
import { Turnstile } from "@marsidev/react-turnstile";
import AuthShell from "../components/AuthShell";
import PasswordField from "../components/PasswordField";
import { supabase } from "../lib/supabase";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
// Listed alphabetically by display name.
const ROLES = [
  {
    value: "jobseeker",
    name: "Career Seeker",
    text: "Apply for jobs and internships.",
    points: [
      "Apply for full-time, part-time, contract and internship roles.",
      "Contact employers about their opportunities.",
      "Your profile is visible only to employers you apply to.",
    ],
  },
  {
    value: "client",
    name: "Client",
    text: "Engage a professional for a project.",
    points: [
      "Browse freelancer profiles across many categories.",
      "Review portfolios and experience before you decide.",
      "Message freelancers directly.",
    ],
  },
  {
    value: "employer",
    name: "Employer",
    text: "Publish opportunities and recruit.",
    points: [
      "Post jobs, contracts and internships at no cost.",
      "Every post is reviewed before it goes live.",
      "Review your applicants in one place.",
    ],
  },
  {
    value: "freelancer",
    name: "Freelancer",
    text: "Offer your professional services.",
    points: [
      "Present your portfolio and experience on a public profile.",
      "Apply for approved opportunities.",
      "Clients and employers can message you directly.",
    ],
  },
];

const LOGIN_POINTS = [
  "Follow your applications and opportunities.",
  "Read and reply to your messages.",
  "Keep your profile up to date.",
];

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
  role: ROLES.some((r) => r.value === roleParam) ? roleParam : "freelancer",
});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [notice, setNotice] = useState("");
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
    setNotice("");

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
        setNotice("Check your email to confirm your account, then log in. If you do not see it, look in your Updates or Spam folder.");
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

  const role = ROLES.find((r) => r.value === form.role);

  return (
    <AuthShell
      title={isSignup ? "Create your account" : "Log in"}
      intro={isSignup ? "Joining GoFind is free." : "Welcome back to GoFind."}
      sideTitle={isSignup ? `As ${role.value === "employer" ? "an" : "a"} ${role.name}` : "In your account"}
      points={isSignup ? role.points : LOGIN_POINTS}
    >
      <form onSubmit={submit} className="form">
        {isSignup && (
          <>
            <fieldset className="au-roles">
              <legend>Join GoFind as</legend>
              <div className="au-role-grid">
                {ROLES.map((r) => (
                  <label key={r.value} className={"au-role" + (form.role === r.value ? " is-on" : "")}>
                    <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={update} />
                    {r.name}
                    <span>{r.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              Full name
              <input name="full_name" value={form.full_name} onChange={update} required maxLength={100} autoComplete="name" />
            </label>
          </>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={update} required autoComplete="email" />
        </label>
        <label>
          Password
          <PasswordField name="password" value={form.password} onChange={update} required minLength={6} autoComplete={isSignup ? "new-password" : "current-password"} />
        </label>
        {isSignup ? (
          <p className="au-small">Use at least 6 characters.</p>
        ) : (
          <p className="au-small">
            <Link to="/forgot-password">Forgot your password?</Link>
          </p>
        )}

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
          {busy ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
        </button>
        {msg && <div className="notice bad" role="alert">{msg}</div>}
        {notice && <div className="notice ok" role="status">{notice}</div>}
        {isSignup && (
          <p className="au-small">
            By signing up you agree to our <Link to="/terms">Terms</Link> and{" "}
            <Link to="/privacy">Privacy Policy</Link>.
          </p>
        )}
      </form>
      <p className="au-foot">
        {isSignup ? (
          <>Already have an account? <Link to="/login" state={location.state}>Log in</Link></>
        ) : (
          <>New here? <Link to="/signup" state={location.state}>Create an account</Link></>
        )}
      </p>
    </AuthShell>
  );
}
