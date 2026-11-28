import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "General",
    message: "",
  });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    const { error } = await supabase.from("enquiries").insert({
      name: form.name.trim(),
      email: form.email.trim(),
      topic: form.topic,
      message: form.message.trim(),
    });
    if (error) {
      console.error(error);
      setStatus("error");
    } else {
      setStatus("sent");
      setForm({ name: "", email: "", topic: "General", message: "" });
    }
  };

  return (
    <section className="section">
      <div className="container narrow">
        <h1>Contact us</h1>
        <p className="lead">Send us an enquiry and we will get back to you.</p>

        <div className="contact-info">
          <div>
            <strong>Email</strong>
            <br />
            <a href="mailto:jeyaustin09@gmail.com">jeyaustin09@gmail.com</a>
          </div>
          <div>
            <strong>Phone</strong>
            <br />
            <a href="tel:+2347073644531">0707 364 4531</a>
          </div>
        </div>

        {status === "sent" ? (
          <div className="notice ok">
            Thank you. Your enquiry has been received, and we will reply by
            email soon.
          </div>
        ) : (
          <form onSubmit={submit} className="form">
            <label>
              Your name
              <input name="name" value={form.name} onChange={update} required maxLength={100} />
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={update} required maxLength={200} />
            </label>
            <label>
              Topic
              <select name="topic" value={form.topic} onChange={update}>
                <option>General</option>
                <option>Freelance services</option>
                <option>Job opportunities</option>
                <option>Contract jobs</option>
                <option>Internships</option>
              </select>
            </label>
            <label>
              Message
              <textarea name="message" value={form.message} onChange={update} required minLength={5} maxLength={2000} rows={6} />
            </label>
            <button className="btn" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Send enquiry"}
            </button>
            {status === "error" && (
              <div className="notice bad">
                The enquiry was not sent. Check your connection and try again.
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  );
}