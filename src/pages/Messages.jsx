import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import { CallButton } from "../components/CallManager";
import Avatar from "../components/Avatar";
import EmojiPicker from "../components/EmojiPicker";
import "./messages.css";

const ROLE_LABEL = { client: "Client", employer: "Employer", freelancer: "Freelancer", jobseeker: "Career Seeker" };
const POLL_MS = 8000; // how often to check for new messages

const clock = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// Conversation list: time today, "Yesterday", or the date
function timeLabel(iso) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return clock(iso);
  const y = new Date();
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { day: "numeric", month: "short" });
}

// Day headings inside a conversation
function dayLabel(iso) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  const y = new Date();
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

// Sent: one grey tick. Delivered: two grey. Read: two blue.
function Ticks({ delivered, read }) {
  const state = read ? "read" : delivered ? "delivered" : "sent";
  const color = state === "read" ? "#2A7BFF" : "#8A93A6";
  const label = { sent: "Sent", delivered: "Delivered", read: "Read" }[state];
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="none" role="img" aria-label={label}
      style={{ verticalAlign: "-1px", marginLeft: 4 }}>
      <title>{label}</title>
      <path d="M1 6.5 4.5 10 11 2" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      {state !== "sent" && (
        <path d="M7 10 13.5 2" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function Thread({ id, me, other, onRead }) {
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const [role, setRole] = useState("");

  // Link the photo only if this profile can be read
  useEffect(() => {
    supabase
      .from("profiles")
      .select("role")
      .eq("id", other.other_id)
      .maybeSingle()
      .then(({ data }) => setRole(ROLE_LABEL[data?.role] ? data.role : ""));
  }, [other.other_id]);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("id,sender_id,body,created_at,delivered_at,read_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    if (error) {
      setError("Messages could not be loaded. Please refresh the page.");
      setLoading(false);
      return;
    }
    setError("");
    setMsgs(data || []);
    setLoading(false);
    // Mark the other person's messages as read, then refresh the inbox badges
    if ((data || []).some((m) => m.sender_id !== me && !m.read_at)) {
      await supabase.rpc("mark_conversation_read", { cid: id });
      onRead();
    }
  }, [id, me, onRead]);

  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (!document.hidden) load();
    }, POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  // Keep the newest message in view
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs.length]);

  async function send(e) {
    if (e) e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    const { error } = await supabase
      .from("messages")
      .insert({ conversation_id: id, sender_id: me, body });
    if (error) {
      setError("Your message could not be sent. Please try again.");
    } else {
      setText("");
      await load();
      onRead();
    }
    setSending(false);
  }

  // Put the emoji where the cursor is
  function addEmoji(emoji) {
    const el = inputRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const next = text.slice(0, start) + emoji + text.slice(end);
    if (next.length > 2000) return;
    setText(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <>
      <div className="gfm-head">
        <Link to="/messages" className="gfm-back" aria-label="All messages">&larr;</Link>
        {role ? (
          <Link
            to={`/freelancers/${other.other_id}`}
            className="gfm-photo"
            aria-label={`View ${other.other_name || "member"}'s profile`}
            title="View profile"
          >
            <Avatar path={other.other_avatar} name={other.other_name} size={44} />
          </Link>
        ) : (
          <Avatar path={other.other_avatar} name={other.other_name} size={44} />
        )}
        <div className="gfm-who">
          <strong>{other.other_name || "GoFind member"}</strong>
          {role && <small>{ROLE_LABEL[role]}</small>}
        </div>
      </div>

      {new URLSearchParams(window.location.search).has("calltest") && (
        <CallButton
          conversationId={id}
          otherId={other.other_id}
          otherName={other.other_name}
        />
      )}

      <div className="gfm-scroll" ref={scrollRef}>
        {loading ? (
          <p className="gfm-empty">Loading...</p>
        ) : msgs.length === 0 ? (
          <p className="gfm-empty">No messages yet.</p>
        ) : (
          msgs.map((m, i) => (
            <Fragment key={m.id}>
              {(i === 0 ||
                new Date(m.created_at).toDateString() !==
                  new Date(msgs[i - 1].created_at).toDateString()) && (
                <div className="gfm-day">{dayLabel(m.created_at)}</div>
              )}
              <div className={"gfm-msg" + (m.sender_id === me ? " gfm-msg--me" : "")}>
                <div className="gfm-bubble">{m.body}</div>
                <span className="gfm-time">
                  {clock(m.created_at)}
                  {m.sender_id === me && (
                    <span title={m.read_at ? `Read ${clock(m.read_at)}` : undefined}>
                      <Ticks delivered={!!m.delivered_at} read={!!m.read_at} />
                    </span>
                  )}
                </span>
              </div>
            </Fragment>
          ))
        )}
      </div>

      {error && <div className="notice bad" style={{ margin: "0 16px 8px" }}>{error}</div>}

      <form className="gfm-compose" onSubmit={send}>
        <label htmlFor="gfm-text" className="gf-sr">Write a message</label>
        <EmojiPicker onPick={addEmoji} />
        <textarea
          ref={inputRef}
          id="gfm-text"
          rows={2}
          maxLength={2000}
          placeholder="Write a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="btn" disabled={sending || !text.trim()}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </>
  );
}

const EMPTY_INBOX = {
  client: "Open a freelancer's profile and select Message to begin.",
  employer: "Open a freelancer's profile and select Message to begin.",
  freelancer: "Enquiries from employers and clients will appear here.",
  jobseeker: "Open a job listing and select Message to contact the employer.",
};
export default function Messages() {
  const { id } = useParams(); // the open conversation, if any
  const { session, profile } = useAuth();
  const me = session?.user?.id;

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadList = useCallback(async () => {
    const { data, error } = await supabase.rpc("my_conversations");
    if (error) {
      setError("Your conversations could not be loaded. Please refresh the page.");
    } else {
      setList(data || []);
      setError("");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadList();
    const t = setInterval(() => {
      if (!document.hidden) loadList();
    }, POLL_MS);
    return () => clearInterval(t);
  }, [loadList]);

  const current = list.find((c) => c.id === id);
  return (
    <section className="section">
      <div className="container">
        <h1>Messages</h1>
        {error && <div className="notice bad">{error}</div>}

        <div className={"gfm" + (id ? " gfm--open" : "")}>
          <aside className="gfm-list" aria-label="Conversations">
            {loading ? (
              <p className="gfm-empty">Loading...</p>
            ) : list.length === 0 ? (
              <p className="gfm-empty">
              {EMPTY_INBOX[profile?.role] || EMPTY_INBOX.freelancer}
              </p>
            ) : (
              list.map((c) => (
                <Link
                  key={c.id}
                  to={`/messages/${c.id}`}
                  className={
                    "gfm-item" +
                    (c.id === id ? " gfm-item--on" : "") +
                    (c.unread > 0 ? " gfm-item--unread" : "")
                  }
                >
                  <Avatar path={c.other_avatar} name={c.other_name} size={44} />
                  <span className="gfm-item-text">
                    <strong>{c.other_name || "GoFind member"}</strong>
                    <small>{c.last_sender_id === me ? "You: " : ""}{c.last_body}</small>
                  </span>
                  <span className="gfm-item-meta">
                    <small>
                      {c.last_sender_id === me && (
                        <Ticks delivered={!!c.last_delivered_at} read={!!c.last_read_at} />
                      )}{" "}
                      {timeLabel(c.last_at)}
                    </small>
                    {c.unread > 0 && <span className="gfm-unread-count">{c.unread}</span>}
                  </span>
                </Link>
              ))
            )}
          </aside>

          <div className="gfm-thread">
            {!id ? (
              <p className="gfm-empty">Select a conversation to read it.</p>
            ) : loading ? (
              <p className="gfm-empty">Loading...</p>
            ) : !current ? (
              <p className="gfm-empty">
                This conversation was not found. <Link to="/messages">Back to all messages</Link>
              </p>
            ) : (
              <Thread key={id} id={id} me={me} other={current} onRead={loadList} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}