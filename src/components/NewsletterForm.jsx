import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | done | error

  async function submit(e) {
    e.preventDefault();
    setStatus("sending");
    const { error } = await supabase
      .from("subscribers")
      .insert({ email: email.trim().toLowerCase(), source: "footer" });
    // 23505 means this email is already subscribed, which we treat as success
    if (error && error.code !== "23505") {
      setStatus("error");
      return;
    }
    setStatus("done");
    setEmail("");
  }

  if (status === "done") {
    return <p className="gf-news-msg">Thanks for subscribing. We will keep you posted.</p>;
  }

  return (
    <form className="gf-news" onSubmit={submit}>
      <label htmlFor="gf-news-email" className="gf-sr">Your email address</label>
      <div className="gf-news-row">
        <input
          id="gf-news-email"
          type="email"
          required
          maxLength={254}
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="btn" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Subscribe"}
        </button>
      </div>
      {status === "error" && (
        <p className="gf-news-msg">Something went wrong. Please try again.</p>
      )}
      <p className="gf-news-note">
        By subscribing you agree to our <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </form>
  );
}
