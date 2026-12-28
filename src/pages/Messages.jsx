import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import { CallButton } from "../components/CallManager";
import BlockButton from "../components/BlockButton";
import Avatar from "../components/Avatar";
import EmojiPicker from "../components/EmojiPicker";
import "./messages.css";

const ROLE_LABEL = { client: "Client", employer: "Employer", freelancer: "Freelancer", jobseeker: "Career Seeker" };
const POLL_MS = 8000; // how often to check for new messages
const GROUP_GAP_MS = 5 * 60 * 1000; // messages closer than this count as one group
const MAX_LEN = 2000;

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

function Icon({ name, size = 20 }) {
  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </>
    ),
    send: <path d="M21 3 3 10.5l7.5 2.5m10.5-10-4 17-6-7m10-10-10 10" />,
    back: <path d="m15 6-6 6 6 6" />,
    down: <path d="m6 9 6 6 6-6" />,
    chat: (
      <>
        <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
        <path d="M8 10h8M8 13h5" />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Thread({ id, me, other, onRead }) {
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const nearBottom = useRef(true);
  const firstScroll = useRef(true);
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

  const scrollToEnd = (smooth) => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    setShowJump(false);
  };

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (nearBottom.current) setShowJump(false);
  };

  // Open at the newest message. Later, follow new messages only if the reader
  // is already at the bottom (or sent it), so reading older ones is not interrupted.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || msgs.length === 0) return;
    const last = msgs[msgs.length - 1];
    if (firstScroll.current) {
      el.scrollTop = el.scrollHeight;
      firstScroll.current = false;
    } else if (last.sender_id === me || nearBottom.current) {
      scrollToEnd(true);
    } else {
      setShowJump(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msgs.length]);

  // Grow the box as the person types, up to a limit
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  async function send(e) {
    if (e) e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    const temp = {
      id: `tmp-${Date.now()}`,
      sender_id: me,
      body,
      created_at: new Date().toISOString(),
      pending: true,
    };
    setMsgs((prev) => [...prev, temp]);
    setText("");
    const { error } = await supabase
      .from("messages")
      .insert({ conversation_id: id, sender_id: me, body });
    if (error) {
      setMsgs((prev) => prev.filter((m) => m.id !== temp.id));
      setText(body);
      setError("Your message could not be sent. Please try again.");
    } else {
      await load();
      onRead();
    }
    setSending(false);
    inputRef.current?.focus();
  }

  // Put the emoji where the cursor is
  function addEmoji(emoji) {
    const el = inputRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const next = text.slice(0, start) + emoji + text.slice(end);
    if (next.length > MAX_LEN) return;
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

  const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
  const joins = (a, b) =>
    a && b && a.sender_id === b.sender_id && sameDay(a.created_at, b.created_at) &&
    Math.abs(new Date(b.created_at) - new Date(a.created_at)) < GROUP_GAP_MS;

  return (
    <>
      <div className="ms-head">
        <Link to="/messages" className="ms-back" aria-label="Back to all messages">
          <Icon name="back" />
        </Link>
        {role ? (
          <Link
            to={`/freelancers/${other.other_id}`}
            className="ms-photo"
            aria-label={`View ${other.other_name || "member"}'s profile`}
            title="View profile"
          >
            <Avatar path={other.other_avatar} name={other.other_name} size={44} />
          </Link>
        ) : (
          <Avatar path={other.other_avatar} name={other.other_name} size={44} />
        )}
        <div className="ms-who">
          <strong>{other.other_name || "GoFind member"}</strong>
          {role && <small>{ROLE_LABEL[role]}</small>}
        </div>
        <div className="ms-head-actions">
          <BlockButton otherId={other.other_id} otherName={other.other_name} />
          {new URLSearchParams(window.location.search).has("calltest") && (
            <CallButton conversationId={id} otherId={other.other_id} otherName={other.other_name} />
          )}
          {role && (
            <Link className="btn btn-outline ms-small" to={`/freelancers/${other.other_id}`}>
              View profile
            </Link>
          )}
        </div>
      </div>

      <div className="ms-body">
        <div className="ms-scroll" ref={scrollRef} onScroll={onScroll}>
          {loading ? (
            <p className="ms-empty">Loading...</p>
          ) : msgs.length === 0 ? (
            <div className="ms-start">
              <span className="ms-start-ico"><Icon name="chat" size={26} /></span>
              <p>
                This is the start of your conversation with{" "}
                <strong>{other.other_name || "this member"}</strong>. Say hello.
              </p>
            </div>
          ) : (
            msgs.map((m, i) => {
              const prev = msgs[i - 1];
              const next = msgs[i + 1];
              const first = !joins(prev, m);
              const last = !joins(m, next);
              const mine = m.sender_id === me;
              return (
                <Fragment key={m.id}>
                  {(i === 0 || !sameDay(m.created_at, prev.created_at)) && (
                    <div className="ms-day"><span>{dayLabel(m.created_at)}</span></div>
                  )}
                  <div
                    className={
                      "ms-msg" +
                      (mine ? " ms-msg--me" : "") +
                      (first ? " ms-msg--first" : "") +
                      (last ? " ms-msg--last" : "")
                    }
                  >
                    <div className="ms-bubble">{m.body}</div>
                    {last && (
                      <span className="ms-time">
                        {m.pending ? "Sending..." : clock(m.created_at)}
                        {mine && !m.pending && (
                          <span title={m.read_at ? `Read ${clock(m.read_at)}` : undefined}>
                            <Ticks delivered={!!m.delivered_at} read={!!m.read_at} />
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </Fragment>
              );
            })
          )}
        </div>
        {showJump && (
          <button type="button" className="ms-jump" onClick={() => scrollToEnd(true)}>
            <Icon name="down" size={16} /> New messages
          </button>
        )}
      </div>

      {error && <div className="notice bad ms-error" role="alert">{error}</div>}

      <form className="ms-compose" onSubmit={send}>
        <label htmlFor="ms-text" className="gf-sr">Write a message</label>
        <div className="ms-box">
          <div className="ms-emoji"><EmojiPicker onPick={addEmoji} /></div>
          <textarea
            ref={inputRef}
            id="ms-text"
            rows={1}
            maxLength={MAX_LEN}
            placeholder="Write a message"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
          />
          {text.length > 1800 && <span className="ms-count">{text.length}/{MAX_LEN}</span>}
        </div>
        <button type="submit" className="ms-send" disabled={sending || !text.trim()} aria-label="Send message">
          <Icon name="send" size={20} />
        </button>
      </form>
    </>
  );
}

const EMPTY_INBOX = {
  client: { text: "Open a freelancer's profile and select Message to begin.", to: "/freelancers", cta: "Browse freelancers" },
  employer: { text: "Open a freelancer's profile and select Message to begin.", to: "/freelancers", cta: "Browse freelancers" },
  freelancer: { text: "Enquiries from employers and clients will appear here.", to: "/jobs", cta: "Browse opportunities" },
  jobseeker: { text: "Open a job listing and select Message to contact the employer.", to: "/jobs", cta: "Browse opportunities" },
};

export default function Messages() {
  const { id } = useParams(); // the open conversation, if any
  const { session, profile } = useAuth();
  const me = session?.user?.id;

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all"); // all | unread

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

  const totalUnread = list.reduce((n, c) => n + (c.unread > 0 ? 1 : 0), 0);

  const shown = useMemo(() => {
    const term = query.trim().toLowerCase();
    return list
      .filter((c) => tab === "all" || c.unread > 0)
      .filter(
        (c) =>
          !term ||
          (c.other_name || "").toLowerCase().includes(term) ||
          (c.last_body || "").toLowerCase().includes(term)
      );
  }, [list, query, tab]);

  const current = list.find((c) => c.id === id);
  const empty = EMPTY_INBOX[profile?.role] || EMPTY_INBOX.freelancer;

  return (
    <section className="section ms">
      <div className="container">
        {error && <div className="notice bad">{error}</div>}

        <div className={"ms-shell" + (id ? " ms-shell--open" : "")}>
          <aside className="ms-list" aria-label="Conversations">
            <div className="ms-list-head">
              <h1>Messages</h1>
              <div className="ms-search">
                <Icon name="search" size={18} />
                <input
                  type="search"
                  placeholder="Search conversations"
                  aria-label="Search conversations"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="ms-tabs" role="tablist" aria-label="Filter conversations">
                <button type="button" role="tab" aria-selected={tab === "all"} className={tab === "all" ? "is-on" : ""} onClick={() => setTab("all")}>
                  All <span>{list.length}</span>
                </button>
                <button type="button" role="tab" aria-selected={tab === "unread"} className={tab === "unread" ? "is-on" : ""} onClick={() => setTab("unread")}>
                  Unread <span>{totalUnread}</span>
                </button>
              </div>
            </div>

            <div className="ms-items">
              {loading ? (
                <p className="ms-empty">Loading...</p>
              ) : list.length === 0 ? (
                <div className="ms-none">
                  <span className="ms-start-ico"><Icon name="chat" size={26} /></span>
                  <p>No conversations yet.</p>
                  <p className="ms-none-sub">{empty.text}</p>
                  <Link className="btn ms-small" to={empty.to}>{empty.cta}</Link>
                </div>
              ) : shown.length === 0 ? (
                <p className="ms-empty">
                  {tab === "unread" && !query ? "You are all caught up." : "No conversations match your search."}
                </p>
              ) : (
                shown.map((c) => (
                  <Link
                    key={c.id}
                    to={`/messages/${c.id}`}
                    className={
                      "ms-item" +
                      (c.id === id ? " ms-item--on" : "") +
                      (c.unread > 0 ? " ms-item--unread" : "")
                    }
                  >
                    <Avatar path={c.other_avatar} name={c.other_name} size={48} />
                    <span className="ms-item-text">
                      <strong>{c.other_name || "GoFind member"}</strong>
                      <small>{c.last_sender_id === me ? "You: " : ""}{c.last_body}</small>
                    </span>
                    <span className="ms-item-meta">
                      <small>
                        {c.last_sender_id === me && (
                          <Ticks delivered={!!c.last_delivered_at} read={!!c.last_read_at} />
                        )}{" "}
                        {timeLabel(c.last_at)}
                      </small>
                      {c.unread > 0 && <span className="ms-badge">{c.unread}</span>}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </aside>

          <div className="ms-thread">
            {!id ? (
              <div className="ms-placeholder">
                <span className="ms-start-ico ms-start-ico--lg"><Icon name="chat" size={32} /></span>
                <h2>Your messages</h2>
                <p>Pick a conversation from the list to read it and reply.</p>
                <Link className="btn btn-outline" to={empty.to}>{empty.cta}</Link>
              </div>
            ) : loading ? (
              <p className="ms-empty">Loading...</p>
            ) : !current ? (
              <div className="ms-placeholder">
                <h2>Conversation not found</h2>
                <p>It may have been removed, or you may not have access to it.</p>
                <Link className="btn btn-outline" to="/messages">Back to all messages</Link>
              </div>
            ) : (
              <Thread key={id} id={id} me={me} other={current} onRead={loadList} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
