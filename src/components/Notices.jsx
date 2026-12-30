import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import "./notices.css";

function useUnread() {
  const { session } = useAuth();
  const { pathname } = useLocation();
  const [rows, setRows] = useState([]);
  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId) return setRows([]);
    const load = () =>
      supabase.from("notifications").select("id,title,body").is("read_at", null)
        .order("created_at", { ascending: false }).limit(10)
        .then(({ data }) => setRows(data || []));
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener("gf-notices", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("gf-notices", load);
    };
  }, [userId, pathname]);
  return rows;
}

export function NoticeBell({ className = "" }) {
  const n = useUnread().length;
  return (
    <NavLink to="/notifications" className={`nt-bell ${className}`} aria-label={`Notifications, ${n} unread`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />
      </svg>
      {n > 0 && <span className="nt-count">{n > 9 ? "9+" : n}</span>}
    </NavLink>
  );
}

// Pops up once for each new notice.
export function NoticePopup() {
  const latest = useUnread()[0];
  const { pathname } = useLocation();
  const [closed, setClosed] = useState("");
  const seen = () => {
    try {
      return sessionStorage.getItem("gf-popped");
    } catch {
      return null;
    }
  };
  if (!latest || pathname === "/notifications" || latest.id === closed || latest.id === seen()) return null;
  const close = () => {
    try {
      sessionStorage.setItem("gf-popped", latest.id);
    } catch {
      /* private browsing */
    }
    setClosed(latest.id);
  };
  return (
    <div className="nt-pop" role="status">
      <div>
        <strong>{latest.title}</strong>
        {latest.body && <p>{latest.body}</p>}
        <Link to="/notifications" onClick={close}>View notifications</Link>
      </div>
      <button type="button" onClick={close} aria-label="Dismiss">×</button>
    </div>
  );
}
