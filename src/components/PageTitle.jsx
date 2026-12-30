import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Home sets its own title. Job and profile pages add the name once it loads.
const TITLES = {
  jobs: "Opportunities",
  freelancers: "Find a freelancer",
  services: "Services",
  about: "About",
  contact: "Contact",
  "request-talent": "Request talent",
  privacy: "Privacy Policy",
  terms: "Terms",
  login: "Log in",
  signup: "Create your account",
  "forgot-password": "Forgot password",
  "reset-password": "Reset password",
  "post-job": "Post an opportunity",
  dashboard: "Dashboard",
  messages: "Messages",
  notifications: "Notifications",
  admin: "Admin",
};

export default function PageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === "/") return;
    const section = pathname.split("/")[1];
    document.title = `${TITLES[section] || "Page not found"} | GoFind`;
  }, [pathname]);
  return null;
}
