import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

export default function CompanyProfile({ profile, userId }) {
  const { refreshProfile } = useAuth();
  const isEmployer = profile.role === "employer";
  const [form, setForm] = useState({
    company_name: profile.company_name || "",
    industry: profile.industry || "",
    website: profile.website || "",
    country: profile.country || "",
    bio: profile.bio || "",
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    let website = form.website.trim();
    if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
    setBusy(true);
    const values = Object.fromEntries(
      Object.entries({ ...form, website }).map(([k, v]) => [k, v.trim() || null]),
    );
    const { error } = await supabase.from("profiles").update(values).eq("id", userId);
    if (error) setError(error.message);
    else {
      setForm({ ...form, website });
      setSaved(true);
      await refreshProfile();
    }
    setBusy(false);
  };

  return (
    <div className="db-card">
      <h2>{isEmployer ? "Company profile" : "Your details"}</h2>
      <p className="muted">
        {isEmployer
          ? "Tell applicants who you are. Use the photo above for your company logo."
          : "Tell freelancers who they will be working with."}
      </p>
      <form onSubmit={save} className="form db-fields">
        <label>
          {isEmployer ? "Company name" : "Company or display name (optional)"}
          <input name="company_name" value={form.company_name} onChange={update} required={isEmployer} maxLength={100} />
        </label>
        <label>
          Industry
          <input name="industry" value={form.industry} onChange={update} maxLength={80} placeholder="e.g. Retail" />
        </label>
        <label>
          Website (optional)
          <input name="website" value={form.website} onChange={update} maxLength={200} placeholder="yourcompany.com" />
        </label>
        <label>
          Country
          <input name="country" value={form.country} onChange={update} maxLength={60} />
        </label>
        <label className="db-wide">
          {isEmployer ? "About the company" : "About you"}
          <textarea name="bio" value={form.bio} onChange={update} rows={5} maxLength={1500} />
        </label>
        <button className="btn" disabled={busy}>{busy ? "Saving..." : "Save profile"}</button>
        {saved && <div className="notice ok db-wide">Profile saved.</div>}
        {error && <div className="notice bad db-wide">{error}</div>}
      </form>
    </div>
  );
}
