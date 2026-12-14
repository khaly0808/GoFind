import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import { CallButton } from "../components/CallManager";
import Avatar from "../components/Avatar";
import EmojiPicker from "../components/EmojiPicker";

const POLL_MS = 8000; // how often to check for new messages

function timeLabel(iso) {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { day: "numeric", month: "short" });
}

function Thread({ id, me, other, onRead }) {
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("id,sender_id,body,created_at,read_at")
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
        <Link to="/messages" className="gfm-back">&larr; All messages</Link>
        <Avatar path={other.other_avatar} name={other.other_name} size={40} />
        <strong>{other.other_name || "GoFind member"}</strong>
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
          msgs.map((m) => (
            <div key={m.id} className={"gfm-msg" + (m.sender_id === me ? " gfm-msg--me" : "")}>
              <div className="gfm-bubble">{m.body}</div>
              <span className="gfm-time">{timeLabel(m.created_at)}</span>
            </div>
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
  const canStart = profile?.role === "employer" || profile?.role === "client";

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
                {canStart
                  ? "No conversations yet. Open a freelancer's profile and choose Message to start one."
                  : "No messages yet. When an employer or client contacts you, it will appear here."}
              </p>
            ) : (
              list.map((c) => (
                <Link
                  key={c.id}
                  to={`/messages/${c.id}`}
                  className={"gfm-item" + (c.id === id ? " gfm-item--on" : "")}
                >
                  <Avatar path={c.other_avatar} name={c.other_name} size={44} />
                  <span className="gfm-item-text">
                    <strong>{c.other_name || "GoFind member"}</strong>
                    <small>{c.last_body}</small>
                  </span>
                  <span className="gfm-item-meta">
                    <small>{timeLabel(c.last_at)}</small>
                    {c.unread > 0 && <span className="gfm-badge">{c.unread}</span>}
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
