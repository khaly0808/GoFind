import "./App.css";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import RequireAuth from "./components/RequireAuth";
import CallManager from "./components/CallManager";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import RequestTalent from "./pages/RequestTalent";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import PostJob from "./pages/PostJob";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import About from "./pages/About";
import Freelancers from "./pages/Freelancers";
import FreelancerProfile from "./pages/FreelancerProfile";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Messages from "./pages/Messages";
import NotFound from "./pages/NotFound";
import AlertsToggle from "./components/AlertsToggle";
import VerificationStatus from "./components/VerificationStatus";
import { NoticePopup } from "./components/Notices";
import Notifications from "./pages/Notifications";
import ScrollTop from "./components/ScrollTop";
import PageTitle from "./components/PageTitle";

export default function App() {
  return (
    <>
      <CallManager />
      <PageTitle />
      <NoticePopup />
      <ScrollTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/freelancers" element={<Freelancers />} />
          <Route path="/freelancers/:id" element={<FreelancerProfile />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/request-talent" element={<RequestTalent />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/post-job" element={<RequireAuth role="employer"><PostJob /></RequireAuth>} />
          <Route path="/dashboard" element={<RequireAuth><><VerificationStatus /><Dashboard /><AlertsToggle /></></RequireAuth>} />
          <Route path="/notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
          <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />
          <Route path="/messages/:id" element={<RequireAuth><Messages /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><Admin /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}