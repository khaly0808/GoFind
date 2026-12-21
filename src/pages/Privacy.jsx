import LegalPage from "../components/LegalPage";

const items = [
  {
    title: "Your account",
    what: "Your name, email address, password, and and the type of account you joined as (freelancer, employer, client or Career Seeker).",
    why: "To sign you in and give you the right tools.",
    who: "You and our team. Employers see your name when you apply to their job. Your password is held by our sign-in provider in a protected form that we cannot read.",
  },
  {
    title: "Your freelancer profile",
    what: "A headline, your skills, your country, a short bio, experience and any portfolio items. All of it is optional.",
    why: "So clients and employers can find you.",
    who: "Everyone. Your freelancer profile is public.",
  },
    {
    title: "Your Career Seeker profile",
    what: "Your headline, skills, country, bio, experience, any portfolio items, and the kind of work you are looking for.",
    why: "So employers can assess your applications.",
    who: "Only the employers you apply to, and our team. It is not listed publicly.",
  },
  {
    title: "Job posts",
    what: "Your company name and the details of the opportunity.",
    why: "To advertise the role to the right people.",
    who: "Everyone, once our team has approved the post.",
  },
  {
    title: "Applications",
    what: "The contact details and message you send when you apply.",
    why: "So the employer can get back to you.",
    who: "The employer you applied to, and our team.",
  },
    {
    title: "Your profile photo",
    what: "The photo you choose to upload. It is cropped to a square and shrunk before it is stored.",
    why: "To make your profile recognisable and professional.",
    who: "Everyone. Anyone with the link to your photo can see it, so choose one you are happy to share.",
  },
  {
    title: "Enquiries",
    what: "The name, email, topic and message you send through our Contact form.",
    why: "So we can reply to you.",
    who: "Our team.",
  },
  {
    title: "Messages",
    what: "The messages you send to other members. They are not end-to-end encrypted.",
    why: "So members can talk, and so we can keep conversations safe and settle disputes.",
    who: "The people in the conversation. Our administrators can also review them.",
  },
  {
    title: "Voice calls and recordings",
    what: "Who called whom, when, the outcome, and a recording of the call. Both people must accept recording before a call connects. If you don’t agree, use text chat. If a call is cut off, the part already recorded is kept.",
    why: "For safety and to resolve disputes, based on our legitimate interest in protecting members.",
    who: "Our administrators, who listen only when there is a complaint or safety concern.",
  },
  {
    title: "Newsletter",
    what: "The email address you sign up with.",
    why: "To send the updates you asked for. You can ask us to stop at any time.",
    who: "Our team and our email provider.",
  },
  {
    title: "Referrals",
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
      <div className="grid">
        {items.map((i) => (
          <div className="card" key={i.title}>
            <h3>{i.title}</h3>
            <p><strong>What:</strong> {i.what}</p>
            <p><strong>Why:</strong> {i.why}</p>
            <p><strong>Who sees it:</strong> {i.who}</p>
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
        the security check may store small files of its own. That’s all.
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

export default function Privacy() {
  return (
    <LegalPage
      title="Your information, handled with care"
      updated="14 December 2026"
      intro="GoFind exists to connect people with opportunity. That only works if you can trust us with a few personal details, so here is exactly what we collect, why we collect it, and who gets to see it."
      summary={
        <>
          <strong>The short version</strong>
          <ul>
            <li>We collect only what the site needs to work.</li>
            <li>Job posts and freelancer profiles are public. Applications go to the employer you apply to. Messages and call recordings can be reviewed by our administrators.</li>
            <li>We don’t sell your information and we don’t run advertising trackers.</li>
            <li>You can edit your profile any time, and you can ask us to delete your information.</li>
          </ul>
        </>
      }
      sections={sections}
    />
  );
}