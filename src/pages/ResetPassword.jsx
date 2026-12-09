import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Supabase reads the reset link and signs the person in temporarily.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
        setChecked(true);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
      setChecked(true);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (password.length < 6) {
      setMsg("Your password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setMsg("The two passwords do not match.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setDone(true);
    await supabase.auth.signOut();
    setTimeout(() => navigate("/login"), 2500);
  };

  return (
    <section className="section">
      <div className="container narrow">
        <h1>Choose a new password</h1>

        {done ? (
          <div className="notice">
            Password updated. Taking you to the log in page...
          </div>
        ) : checked && !ready ? (
          <>
            <div className="notice bad">
              This reset link is invalid or has expired. Request a new one to continue.
            </div>
            <p style={{ marginTop: 16 }}>
              <Link to="/forgot-password">Send a new reset link</Link>
            </p>
          </>
        ) : (
          <form onSubmit={submit} className="form">
            <label>
              New password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </label>
            <label>
              Confirm new password
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={6}
              />
            </label>
            <button className="btn" disabled={busy || !ready}>
              {busy ? "Please wait..." : "Save new password"}
            </button>
            {msg && <div className="notice bad">{msg}</div>}
          </form>
        )}
      </div>
    </section>
  );
}
