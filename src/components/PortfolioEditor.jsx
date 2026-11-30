import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const MAX_ITEMS = 6;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export function imageUrl(path) {
  return supabase.storage.from("portfolio").getPublicUrl(path).data.publicUrl;
}

async function shrinkImage(file, maxSize = 1200) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
}

export default function PortfolioEditor({ userId }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", link_url: "" });
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await supabase
      .from("portfolio_items")
      .select("*")
      .eq("freelancer_id", userId)
      .order("created_at", { ascending: false });
    setItems(data || []);
  };

  useEffect(() => {
    load();
  }, [userId]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setError("");
    if (items.length >= MAX_ITEMS) {
      setError(`You can add up to ${MAX_ITEMS} items. Delete one to add another.`);
      return;
    }
    const link = form.link_url.trim();
    if (link && !/^https?:\/\//i.test(link)) {
      setError("Links must start with http:// or https://");
      return;
    }
    if (file && !TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (file && file.size > 10 * 1024 * 1024) {
      setError("That image is too large. Choose one under 10 MB.");
      return;
    }

    setBusy(true);
    let imagePath = null;
    try {
      if (file) {
        const blob = await shrinkImage(file);
        imagePath = `${userId}/${crypto.randomUUID()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("portfolio")
          .upload(imagePath, blob, { contentType: "image/jpeg" });
        if (upErr) throw upErr;
      }
      const { error: insErr } = await supabase.from("portfolio_items").insert({
        freelancer_id: userId,
        title: form.title.trim(),
        description: form.description.trim() || null,
        link_url: link || null,
        image_path: imagePath,
      });
      if (insErr) {
        if (imagePath) await supabase.storage.from("portfolio").remove([imagePath]);
        throw insErr;
      }
      setForm({ title: "", description: "", link_url: "" });
      setFile(null);
      setFileKey((k) => k + 1);
      await load();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    }
    setBusy(false);
  };

  const remove = async (item) => {
    setError("");
    const { error } = await supabase.from("portfolio_items").delete().eq("id", item.id);
    if (error) {
      setError(error.message);
      return;
    }
    if (item.image_path) {
      await supabase.storage.from("portfolio").remove([item.image_path]);
    }
    load();
  };

  return (
    <div className="editor">
      <h2>Your portfolio</h2>
      <p className="muted">
        Show your best work. Everything here is public: anyone can see it on
        your profile, so add only what you are happy to share. You can add up
        to {MAX_ITEMS} items.
      </p>

      <form onSubmit={add} className="form">
        <label>
          Title
          <input name="title" value={form.title} onChange={update} required minLength={2} maxLength={100} placeholder="e.g. Brand design for a bakery" />
        </label>
        <label>
          Short description (optional)
          <textarea name="description" value={form.description} onChange={update} rows={3} maxLength={600} />
        </label>
        <label>
          Link to the project (optional)
          <input name="link_url" value={form.link_url} onChange={update} maxLength={300} placeholder="https://..." />
        </label>
        <label>
          Image (optional, JPG, PNG or WebP)
          <input key={fileKey} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </label>
        <button className="btn" disabled={busy}>{busy ? "Adding..." : "Add to portfolio"}</button>
        {error && <div className="notice bad">{error}</div>}
      </form>

      <div className="grid">
        {items.map((i) => (
          <div className="card" key={i.id}>
            {i.image_path && <img className="thumb" src={imageUrl(i.image_path)} alt="" />}
            <h3>{i.title}</h3>
            {i.description && <p>{i.description}</p>}
            {i.link_url && (
              <p>
                <a href={i.link_url} target="_blank" rel="noopener noreferrer nofollow">View project →</a>
              </p>
            )}
            <button className="link-btn" onClick={() => remove(i)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}