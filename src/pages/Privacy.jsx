import LegalPage from "../components/LegalPage";

const items = [
  {
    title: "Your account",
    tone: "private", tag: "You and our team",
    what: "Your name, email address, password, and the type of account you joined as (freelancer, employer, client or Career Seeker).",
    why: "To sign you in and give you the right tools.",
    who: "You and our team. Employers see your name when you apply to their job. Your password is held by our sign-in provider in a protected form that we cannot read.",
  },
  {
    title: "Your freelancer profile",
    tone: "public", tag: "Public",
    what: "A headline, your skills, your country, state and city, a short bio, experience and any portfolio items. All of it is optional.",
    why: "So clients and employers can find you.",
    who: "Everyone. Your freelancer profile is public.",
  },
  {
    title: "Your Career Seeker profile",
    tone: "limited", tag: "Employers you apply to",
    what: "Your headline, skills, country, state, city, bio, experience, any portfolio items, and the kind of work you are looking for.",
    why: "So employers can assess your applications.",
    who: "Only the employers you apply to, and our team. It is not listed publicly.",
  },
  {
    title: "Job posts",
    tone: "public", tag: "Public once approved",
    what: "Your company name and the details of the opportunity, including its city, state, country, work arrangement and any pay or transport details you add.",
    why: "To advertise the role to the right people.",
    who: "Everyone, once our team has approved the post.",
  },
  {
    title: "Workplace addresses",
    tone: "limited", tag: "Accepted applicants",
    what: "The street address an employer may add to an on-site or hybrid job.",
    why: "So people who are accepted know where to report.",
    who: "The employer, applicants they accept, and our administrators.",
  },
  {
    title: "Blocked members",
    tone: "private", tag: "You and our team",
    what: "The members you block and when you blocked them.",
    why: "To stop messages and calls between you.",
    who: "You and our team. The person you block is not sent a notice, but their messages and calls to you will fail.",
  },
  {
    title: "Employer verification",
    tone: "public", tag: "Badge is public",
    what: "Whether our team has marked an employer as verified.",
    why: "To help people judge an opportunity. It is not a guarantee.",
    who: "Everyone can see the badge.",
  },
  {
    title: "Reports",
    tone: "private", tag: "Our team only",
    what: "Your name, email, the page you are reporting and what you tell us about it.",
    why: "To investigate problems and keep members safe.",
    who: "Our team.",
  },
  {
    title: "Notifications and verification requests",
    tone: "private", tag: "You and our team",
    what: "Updates about your account, whether you have read them, and when you asked to be verified.",
    why: "To keep you informed and to handle your request. You can turn email alerts off on your dashboard.",
    who: "You and our team.",
  },
  {
    title: "Applications",
    tone: "limited", tag: "Employer you applied to",
    what: "The contact details and message you send when you apply.",
    why: "So the employer can get back to you.",
    who: "The employer you applied to, and our team.",
  },
  {
    title: "Your profile photo",
    tone: "public", tag: "Public",
    what: "The photo you choose to upload. It is cropped to a square and shrunk before it is stored.",
    why: "To make your profile recognisable and professional.",
    who: "Everyone. Anyone with the link to your photo can see it, so choose one you are happy to share.",
  },
  {
    title: "Enquiries",
    tone: "private", tag: "Our team only",
    what: "The name, email, topic and message you send through our Contact form.",
    why: "So we can reply to you.",
    who: "Our team.",
  },
  {
    title: "Messages",
    tone: "limited", tag: "Conversation and admins",
    what: "The messages you send to other members. They are not end-to-end encrypted.",
    why: "So members can talk, and so we can keep conversations safe and settle disputes.",
    who: "The people in the conversation. Our administrators can also review them.",
  },
  {
    title: "Voice calls and recordings",
    tone: "private", tag: "Admins only",
    what: "Who called whom, when, the outcome, and a recording of the call. Both people must accept recording before a call connects. If you don’t agree, use text chat. If a call is cut off, the part already recorded is kept.",
    why: "For safety and to resolve disputes, based on our legitimate interest in protecting members.",
    who: "Our administrators, who listen only when there is a complaint or safety concern.",
  },
  {
    title: "Newsletter",
    tone: "private", tag: "Our team and email provider",
    what: "The email address you sign up with.",
    why: "To send the updates you asked for. You can ask us to stop at any time.",
    who: "Our team and our email provider.",
  },
  {
    title: "Referrals",
    tone: "private", tag: "Not shown on the site",
    what: "If you join through a friend’s referral link, we note who referred you.",
    why: "To connect people who bring others to GoFind.",
    who: "It isn’t shown on the site.",
  },
];

const sections = [
  {
    id: "collect",
    title: "What we collect, why, and who sees it",
    content: (
      <div className="lp-cards">
        {items.map((i) => (
          <div className="lp-card" key={i.title}>
            <div className="lp-card-head">
              <h3>{i.title}</h3>
              <span className={`lp-tag lp-tag--${i.tone}`}>{i.tag}</span>
            </div>
            <p className="lp-row"><strong>What</strong>{i.what}</p>
            <p className="lp-row"><strong>Why</strong>{i.why}</p>
            <p className="lp-row"><strong>Who sees it</strong>{i.who}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "dont",
    title: "What we don’t do",
    content: (
      <ul>
        <li>We don’t sell your personal information.</li>
        <li>We don’t show ads or use advertising trackers.</li>
        <li>We don’t ask for payment details on this site.</li>
      </ul>
    ),
  },
  {
    id: "tools",
    title: "The tools behind GoFind",
    content: (
      <p>
        We rely on three services to run the site. Cloudflare hosts it, provides
        the security check that keeps bots out, and relays calls when a direct
        connection isn’t possible. Supabase handles sign-in and stores your
        information and call recordings. Brevo sends our emails. They process
        data on our behalf. A direct call may reveal your internet (IP) address
        to the other person.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    content: (
      <p>
        We keep a sign-in session in your browser so you stay logged in, and
        the security check may store small files of its own. If you set your area to
        see nearby listings, it is saved in your browser on your device. We do not
        use GPS to find you.
      </p>
    ),
  },
  {
    id: "safe",
    title: "Keeping things safe",
    content: (
      <p>
        Our team reviews every job post before it appears, and the security
        check helps us keep spam and fake accounts out. We take reasonable
        steps to protect your information, but no website is completely
        secure, and we won’t pretend otherwise.
      </p>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    content: (
      <p>
        We keep your information while your account is active, and for as long
        as we need it for the reasons above. Call recordings are deleted after 90
        days unless they are needed for an open complaint.
      </p>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    content: (
      <p>
        You’re in control. Edit your profile from your dashboard whenever you
        like. You can also ask us to show you, correct or delete the
        information we hold about you, or object to how we use it, just by getting
        in touch. You can also complain to your local data protection authority.
      </p>
    ),
  },
  {
    id: "world",
    title: "Using GoFind from other countries",
    content: (
      <p>
        GoFind is open to people worldwide, so your information may be stored or
        processed outside your own country.
      </p>
    ),
  },
  {
    id: "age",
    title: "Who GoFind is for",
    content: <p>GoFind is for people aged 18 and over.</p>,
  },
  {
    id: "changes",
    title: "If this page changes",
    content: (
      <p>
        We may update this page as GoFind grows. The date at the top always
        shows the latest version.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Questions?",
    content: (
      <p>
        We’re happy to talk. Email{" "}
        <a href="mailto:jeyaustin09@gmail.com">jeyaustin09@gmail.com</a> or
        call <a href="tel:+2347073644531">0707 364 4531</a>.
      </p>
    ),
  },
];

const glance = (
  <div className="lp-glance">
    <div className="lp-tile"><strong>Only what’s needed</strong><p>We collect only what the site needs to work.</p></div>
    <div className="lp-tile"><strong>Who sees what</strong><p>Job posts and freelancer profiles are public. Applications go to the employer you apply to. Messages and call recordings can be reviewed by our administrators.</p></div>
    <div className="lp-tile"><strong>Never sold</strong><p>We don’t sell your information and we don’t run advertising trackers.</p></div>
    <div className="lp-tile"><strong>You’re in control</strong><p>You can edit your profile any time, and you can ask us to delete your information.</p></div>
  </div>
);

export default function Privacy() {
  return (
    <LegalPage
      title="Your information, handled with care"
      updated="30 December 2026"
      intro="GoFind exists to connect people with opportunity. That only works if you can trust us with a few personal details, so here is exactly what we collect, why we collect it, and who gets to see it."
      summary={glance}
      sections={sections}
    />
  );
}
