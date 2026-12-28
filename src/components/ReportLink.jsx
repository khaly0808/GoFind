import { Link, useLocation } from "react-router-dom";
import "./report-link.css";

// Opens the enquiry form as a report about the page the visitor is on.
export default function ReportLink({ what }) {
  const { pathname } = useLocation();
  return (
    <div className="rp-wrap">
      <Link className="rp-btn" to={`/contact?report=${encodeURIComponent(pathname)}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 21V4h11l-1.5 4L16 12H5" />
        </svg>
        Report this {what}
      </Link>
    </div>
  );
}
