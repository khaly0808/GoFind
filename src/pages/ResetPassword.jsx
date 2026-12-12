import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function EyeIcon({ off }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
      {off && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

function PasswordField({ label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <label>
      {label}
      <span style={{ position: "relative", display: "block" }}>
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          required
          minLength={6}
          autoComplete={autoComplete}
          style={{ width: "100%", boxSizing: "border-box", paddingRight: 48 }}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          title={visible ? "Hide password" : "Show password"}
          style={{
            position: "absolute",
            right: 8,
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 34,
            height: 34,
            padding: 0,
            border: "none",
            background: "transparent",
            color: "#64748B",
            cursor: "pointer",
            borderRadius: 8,
          }}
        >
          <EyeIcon off={visible} />
        </button>
      </span>
    </label>
  );
}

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
            <PasswordField
              label="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
            <PasswordField
              label="Confirm new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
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
