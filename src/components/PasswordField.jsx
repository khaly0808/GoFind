import { useState } from "react";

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

// A password input with a show/hide eye button.
// Use it inside a <label> exactly like a normal <input>.
export default function PasswordField({ autoComplete, ...inputProps }) {
  const [visible, setVisible] = useState(false);

  return (
    <span style={{ position: "relative", display: "block" }}>
      <input
        {...inputProps}
        type={visible ? "text" : "password"}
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
  );
}