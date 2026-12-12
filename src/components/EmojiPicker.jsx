import { useState } from "react";

const EMOJIS = [
  "😀", "😁", "😂", "😊", "😉", "😍", "😎", "🤔",
  "😌", "😅", "😢", "😮", "🙏", "👍", "👎", "👏",
  "🤝", "💪", "👋", "👀", "🎉", "🥂", "🔥", "✨",
  "❤️", "✅", "❌", "💡", "📌", "📎", "💼", "🎨",
];

export default function EmojiPicker({ onPick }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      style={{ position: "relative" }}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        aria-label="Add emoji"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        style={{ fontSize: 22, background: "none", border: 0, cursor: "pointer", padding: 8 }}
      >
        🙂
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            bottom: "100%",
            left: 0,
            marginBottom: 8,
            display: "grid",
            gridTemplateColumns: "repeat(8, 1fr)",
            gap: 2,
            width: "min(320px, 80vw)",
            padding: 8,
            background: "#fff",
            border: "1px solid #dbe2f0",
            borderRadius: 12,
            boxShadow: "0 8px 24px rgba(20, 33, 61, 0.15)",
            zIndex: 20,
          }}
        >
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onPick(emoji)}
              style={{ fontSize: 20, background: "none", border: 0, cursor: "pointer", padding: 4 }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
