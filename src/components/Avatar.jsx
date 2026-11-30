import { supabase } from "../lib/supabase";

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

export default function Avatar({ path, name, size = 48 }) {
  const url = avatarUrl(path);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  return url ? (
    <img className="avatar" style={style} src={url} alt="" />
  ) : (
    <span className="avatar avatar-fallback" style={style} aria-hidden="true">
      {initials(name)}
    </span>
  );
}