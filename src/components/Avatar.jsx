import { supabase } from "../lib/supabase";
import ZoomImage from "./ZoomImage";
import { avatarColor } from "../lib/avatarColor";
import "./avatar.css";

export function avatarUrl(path) {
  return path
    ? supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl
    : null;
}

function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export default function Avatar({ path, name, size = 48, zoom = false }) {
  const url = avatarUrl(path);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  if (url && zoom) {
    return (
      <span className="av-zoom" style={{ width: size, height: size }}>
        <ZoomImage src={url} alt={name || "Profile photo"} className="avatar" />
      </span>
    );
  }
  return url ? (
    <img className="avatar" style={style} src={url} alt="" />
  ) : (
    <span
      className="avatar avatar-fallback"
      style={{ ...style, background: avatarColor(name), color: "#fff" }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}