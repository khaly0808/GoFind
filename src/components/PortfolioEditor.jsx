import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ZoomImage from "./ZoomImage";
import PortfolioCover from "./PortfolioCover";

const MAX_ITEMS = 6;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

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

async function looksLikePdf(file) {
  const head = new TextDecoder().decode(await file.slice(0, 4).arrayBuffer());
  return head === "%PDF";
}

export default function PortfolioEditor({ userId, isPublic = true }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", link_url: "" });
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);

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

    const isPdf = file?.type === "application/pdf";
    const isImage = file && IMAGE_TYPES.includes(file.type);
    if (file && !isPdf && !isImage) {
      setError("Please choose a JPG, PNG, WebP image or a PDF.");
      return;
    }
    if (isImage && file.size > 10 * 1024 * 1024) {
      setError("That image is too large. Choose one under 10 MB.");
      return;
    }
    if (isPdf && file.size > 5 * 1024 * 1024) {
      setError("PDFs must be under 5 MB.");
      return;
    }
    if (isPdf && !(await looksLikePdf(file))) {
      setError("That file does not look like a valid PDF.");
      return;
    }

    setBusy(true);
    let imagePath = null;
    let filePath = null;
    try {
      if (isImage) {
        const blob = await shrinkImage(file);
        imagePath = `${userId}/${crypto.randomUUID()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("portfolio")
          .upload(imagePath, blob, { contentType: "image/jpeg" });
        if (upErr) throw upErr;
      } else if (isPdf) {
        filePath = `${userId}/${crypto.randomUUID()}.pdf`;
        const { error: upErr } = await supabase.storage
          .from("portfolio")
          .upload(filePath, file, { contentType: "application/pdf" });
        if (upErr) throw upErr;
      }

      const { error: insErr } = await supabase.from("portfolio_items").insert({
        freelancer_id: userId,
        title: form.title.trim(),
        description: form.description.trim() || null,
        link_url: link || null,
        image_path: imagePath,
        file_path: filePath,
      });
      if (insErr) {
        const uploaded = [imagePath, filePath].filter(Boolean);
        if (uploaded.length) await supabase.storage.from("portfolio").remove(uploaded);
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
    const paths = [item.image_path, item.file_path].filter(Boolean);
    if (paths.length) {
      const { data, error: rmErr } = await supabase.storage.from("portfolio").remove(paths);
      if (rmErr || !data || data.length < paths.length) {
        console.warn("Some files could not be removed from storage", rmErr, data);
      }
    }
    load();
  };

  return (
    <div className="editor">
      <h2>Portfolio</h2>
      <p className="muted">
        {isPublic
          ? "Everything here is public, including PDFs, so add only what you are happy to share."
          : "Only employers you apply to see this on your profile, but anyone with an exact file link can open it, so avoid very private files."}
      </p>

      {items.length === 0 && <p className="db-empty">No portfolio items yet.</p>}
      <div className="grid">
        {items.map((i) => (
          <div className="card" key={i.id}>
            {i.image_path ? (
              <ZoomImage src={imageUrl(i.image_path)} alt={i.title} />
            ) : (
              <PortfolioCover title={i.title} link={i.link_url} file={i.file_path && imageUrl(i.file_path)} />
            )}
            <h3>{i.title}</h3>
            {i.description && <p>{i.description}</p>}
            {i.file_path && (
              <p><a href={imageUrl(i.file_path)} target="_blank" rel="noopener noreferrer">Open PDF</a></p>
            )}
            {i.link_url && (
              <p><a href={i.link_url} target="_blank" rel="noopener noreferrer nofollow">View project</a></p>
            )}
            {confirmId === i.id ? (
              <div className="confirm" role="alert">
                <span>Delete “{i.title}”? This also removes its image or PDF and cannot be undone.</span>
                <div className="confirm-actions">
                  <button className="link-btn danger" onClick={() => { setConfirmId(null); remove(i); }}>
                    Yes, delete
                  </button>
                  <button className="link-btn" onClick={() => setConfirmId(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="link-btn" onClick={() => setConfirmId(i.id)}>Delete</button>
            )}
          </div>
        ))}
      </div>

      {error && <div className="notice bad">{error}</div>}

      <details className="db-add">
        <summary className="btn btn-outline">Add portfolio item</summary>
        <form onSubmit={add} className="form db-fields">
          <label>
            Title
            <input name="title" value={form.title} onChange={update} required minLength={2} maxLength={100} placeholder="e.g. Brand design for a bakery" />
          </label>
          <label>
            Project link (optional)
            <input name="link_url" value={form.link_url} onChange={update} maxLength={300} placeholder="https://..." />
          </label>
          <label className="db-wide">
            Short description (optional)
            <textarea name="description" value={form.description} onChange={update} rows={3} maxLength={600} />
          </label>
          <label className="db-wide">
            Image or PDF (optional, PDFs up to 5 MB)
            <input
              key={fileKey}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
          <button className="btn" disabled={busy}>{busy ? "Saving..." : "Save item"}</button>
        </form>
      </details>
    </div>
  );
}