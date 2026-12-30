import "./verified-badge.css";

// Silver for freelancers, gold for employers. The words carry the meaning too.
const KINDS = {
  freelancer: { tone: "silver", label: "Verified freelancer", checked: "identity and work" },
  employer: { tone: "gold", label: "Verified employer", checked: "business" },
};

export default function VerifiedBadge({ kind = "freelancer" }) {
  const { tone, label, checked } = KINDS[kind] || KINDS.freelancer;
  return (
    <span className={`vb vb--${tone}`} title={`The GoFind team has checked this ${kind}'s ${checked}. It is not a guarantee.`}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z" />
        <path d="M8.500 12l2.500 2.500 4.500-5" />
      </svg>
      {label}
    </span>
  );
}
