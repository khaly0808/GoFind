import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import "../components/notices.css";

const KINDS = { news: "GoFind update", verify: "Verification", job: "Your post", application: "Application" };
const refresh = () => window.dispatchEvent(new Event("gf-notices"));

export default function Notifications() {
  const { profile } = useAuth();
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState({ title: "", body: "" });
  const [msg, setMsg] = useState("");

  const load = () =>
    supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50)
      .then(({ data, error }) => {
        setRows(data || []);
        if (error) setMsg("Notifications could not be loaded.");
      });
  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
    await load();
    refresh();
  };

  const announce = async (e) => {
    e.preventDefault();
    if (!window.confirm("Send this to every member?")) return;
    const { error } = await supabase.rpc("admin_announce", form);
    setMsg(error ? error.message : "Announcement sent.");
    if (!error) {
      setForm({ title: "", body: "" });
      load();
      refresh();
    }
  };

  return (
    <section className="section">
      <div className="container narrow">
        <h1>Notifications</h1>
        {msg && <div className="notice" role="status">{msg}</div>}
        {profile?.is_admin && (
          <form className="form" onSubmit={announce}>
            <label>
              Announcement title
              <input value={form.title} maxLength={100} required onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label>
              Message
              <textarea rows={3} value={form.body} maxLength={500} onChange={(e) => setForm({ ...form, body: e.target.value })} />
            </label>
            <button className="btn">Send to all members</button>
          </form>
        )}
        {rows?.some((r) => !r.read_at) && (
          <button type="button" className="btn btn-outline" onClick={markAll}>Mark all as read</button>
        )}
        {!rows ? (
          <p className="muted">Loading...</p>
        ) : rows.length === 0 ? (
          <p className="muted">Nothing yet. Updates about your account and GoFind will appear here.</p>
        ) : (
          <ul className="nt-list">
            {rows.map((r) => (
              <li key={r.id} className={r.read_at ? "" : "is-new"}>
                <small>{KINDS[r.kind] || "Update"}</small>
                <small>{new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small>
                <p><strong>{r.title}</strong></p>
                {r.body && <p>{r.body}</p>}
                {r.link && <Link to={r.link}>Open</Link>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
