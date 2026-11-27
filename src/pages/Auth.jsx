import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function Auth({ mode }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const ref = params.get("ref");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "freelancer",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");

    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.full_name.trim(),
            role: form.role,
            ref: ref || null,
          },
        },
      });
      if (error) setMsg(error.message);
      else if (!data.session) setMsg("Check your email to confirm your account, then log in.");
      else navigate("/jobs");
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      });
      if (error) setMsg(error.message);
      else navigate("/jobs");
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
                I am a
                <select name="role" value={form.role} onChange={update}>
                  <option value="freelancer">Freelancer / job seeker</option>
                  <option value="employer">Employer / hiring</option>
                </select>
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={update} required />
          </label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={update} required minLength={6} />
          </label>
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