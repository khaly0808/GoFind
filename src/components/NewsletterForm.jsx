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
    return <p className="gf-news-msg">Thank you for subscribing. You will hear from us soon.</p>;
  }

  return (
    <form className="gf-news" onSubmit={submit}>
      <p className="gf-news-desc">
        New jobs, internships and freelancers, delivered to your inbox.
      </p>
      <label htmlFor="gf-news-email" className="gf-sr">Email address</label>
      <div className="gf-news-row">
        <input
          id="gf-news-email"
          type="email"
          required
          maxLength={254}
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="btn" disabled={status === "sending"}>
          {status === "sending" ? "Subscribing..." : "Subscribe"}
        </button>
      </div>
      {status === "error" && (
        <p className="gf-news-msg">We could not complete your subscription. Please try again.</p>
      )}
      <p className="gf-news-note">
        By subscribing you agree to our <Link to="/privacy">Privacy Policy</Link>.
        You can unsubscribe at any time by <Link to="/contact">contacting us</Link>.
      </p>
    </form>
  );
}
