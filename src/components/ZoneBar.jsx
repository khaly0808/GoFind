import { useState } from "react";
import "./zone-bar.css";

const SCOPES = [
  { value: "near", label: "Nearby and remote" },
  { value: "country", label: "My country" },
  { value: "world", label: "Worldwide" },
];

export default function ZoneBar({ zone, scope, onScope, onZone }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(zone);
  const label = [zone.city, zone.state, zone.country].filter(Boolean).join(", ");
  const open = () => {
    setDraft(zone);
    setEditing(true);
  };
  const save = (e) => {
    e.preventDefault();
    onZone({ city: draft.city.trim(), state: draft.state.trim(), country: draft.country.trim() });
    setEditing(false);
  };

  return (
    <div className="zn">
      {zone.country && (
        <div className="zn-scopes" role="group" aria-label="How far to look">
          {SCOPES.map((s) => (
            <button type="button" key={s.value} className={"zn-scope" + (scope === s.value ? " is-on" : "")} aria-pressed={scope === s.value} onClick={() => onScope(s.value)}>
              {s.label}
            </button>
          ))}
        </div>
      )}
      <p className="zn-where">
        {zone.country ? <>Your area: <strong>{label}</strong></> : "Set your area to see nearby and remote roles first."}{" "}
        <button type="button" className="link-btn" onClick={open}>{zone.country ? "Change" : "Set my area"}</button>
      </p>
      {editing && (
        <form className="zn-form" onSubmit={save}>
          {["city", "state", "country"].map((k) => (
            <input key={k} aria-label={k} placeholder={k[0].toUpperCase() + k.slice(1)} value={draft[k]} maxLength={60}
              required={k === "country"} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
          ))}
          <button className="btn">Save</button>
        </form>
      )}
    </div>
  );
}
