import { useState } from "react";
import StateField from "./StateField";
import "./zone-bar.css";

const SCOPES = [
  { value: "near", label: "Nearby" },
  { value: "country", label: "My country" },
  { value: "world", label: "Worldwide" },
];

export default function ZoneBar({ zone, scope, onScope, onZone }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(zone);
  const label = [zone.city, zone.state, zone.country].filter(Boolean).join(", ");
  const open = () => {
    setDraft({ ...zone, country: zone.country || "Nigeria" });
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
        {zone.country ? <>Your area: <strong>{label}</strong></> : "Set your area to see what is nearby first."}{" "}
        <button type="button" className="link-btn" onClick={open}>{zone.country ? "Change" : "Set my area"}</button>
      </p>
      {editing && (
        <form className="zn-form" onSubmit={save}>
          <input aria-label="country" placeholder="Country" required maxLength={60} value={draft.country} onChange={(e) => setDraft({ ...draft, country: e.target.value, state: "" })} />
          <StateField name="state" aria-label="state" country={draft.country} value={draft.state} onChange={(e) => setDraft({ ...draft, state: e.target.value })} />
          <input aria-label="city" placeholder="City" maxLength={60} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
          <button className="btn">Save</button>
        </form>
      )}
    </div>
  );
}
