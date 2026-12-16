import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import Avatar from "./Avatar";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

async function squareCrop(file, size = 400) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
}

export default function AvatarUploader() {
  const { session, profile, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);

  if (!session || !profile) return null;
  const userId = session.user.id;

  const choose = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    if (!TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG or WebP photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("That photo is too large. Choose one under 10 MB.");
      return;
    }

    setBusy(true);
    const oldPath = profile.avatar_path;
    const newPath = `${userId}/${crypto.randomUUID()}.jpg`;
    try {
      const blob = await squareCrop(file);
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(newPath, blob, { contentType: "image/jpeg" });
      if (upErr) throw upErr;

      const { error: dbErr } = await supabase
        .from("profiles")
        .update({ avatar_path: newPath })
        .eq("id", userId);
      if (dbErr) {
        await supabase.storage.from("avatars").remove([newPath]);
        throw dbErr;
      }
      if (oldPath) await supabase.storage.from("avatars").remove([oldPath]);
      await refreshProfile();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    }
    setBusy(false);
  };

  const removePhoto = async () => {
    setError("");
    setBusy(true);
    const oldPath = profile.avatar_path;
    const { error: dbErr } = await supabase
      .from("profiles")
      .update({ avatar_path: null })
      .eq("id", userId);
    if (dbErr) {
      setError(dbErr.message);
    } else {
      if (oldPath) await supabase.storage.from("avatars").remove([oldPath]);
      await refreshProfile();
    }
    setConfirmRemove(false);
    setBusy(false);
  };

  return (
    <div className="avatar-row">
      <div className="avatar-photo-wrap">
        <Avatar path={profile.avatar_path} name={profile.full_name} size={96} zoom />
        <label
          className="avatar-plus-btn"
          aria-label={profile.avatar_path ? "Change photo" : "Upload a photo"}
          style={{ cursor: busy ? "default" : "pointer", opacity: busy ? 0.6 : 1 }}
        >
          <PlusIcon />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={choose}
            disabled={busy}
            style={{ display: "none" }}
          />
        </label>
      </div>
      <div>
        <p className="muted" style={{ margin: "0 0 4px" }}>
          {busy ? "Uploading..." : "JPG, PNG or WebP. Your photo is public, and it is cropped to a square."}
        </p>

        {profile.avatar_path && !confirmRemove && (
          <button className="link-btn" onClick={() => setConfirmRemove(true)} disabled={busy}>
            Remove photo
          </button>
        )}
        {confirmRemove && (
          <div className="confirm" role="alert">
            <span>Remove your photo? Your initials will show instead.</span>
            <div className="confirm-actions">
              <button className="link-btn danger" onClick={removePhoto}>Yes, remove</button>
              <button className="link-btn" onClick={() => setConfirmRemove(false)}>Cancel</button>
            </div>
          </div>
        )}
        {error && <div className="notice bad">{error}</div>}
      </div>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}