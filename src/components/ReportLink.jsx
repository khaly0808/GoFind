import { Link, useLocation } from "react-router-dom";

// Opens the enquiry form as a report about the page the visitor is on.
export default function ReportLink({ what }) {
  const { pathname } = useLocation();
  return (
    <p style={{ margin: "16px 0 0", textAlign: "center", fontSize: 14 }}>
      <Link to={`/contact?report=${encodeURIComponent(pathname)}`}>Report this {what}</Link>
    </p>
  );
}
