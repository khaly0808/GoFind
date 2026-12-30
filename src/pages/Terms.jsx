import LegalPage from "../components/LegalPage";

const sections = [
  {
    id: "what",
    title: "What GoFind is",
    content: (
      <p>
        We’re a meeting place. We connect freelancers, Career Seekers and
        employers, but we’re not the employer and we’re not part of any
        agreement between users. We can’t promise that an opportunity will lead
        to work or a hire.
      </p>
    ),
  },
  {
    id: "account",
    title: "Your account",
    content: (
      <ul>
        <li>Give us accurate information and keep your password to yourself.</li>
        <li>You’re responsible for what you post and send from your account.</li>
        <li>Only upload a photo of yourself, or one you have the right to use.</li>
      </ul>
    ),
  },
  {
    id: "hiring",
    title: "If you’re hiring",
    content: (
      <ul>
        <li>Post only real opportunities that you’re entitled to offer.</li>
        <li>Never ask applicants to pay in order to apply or be considered.</li>
        <li>Our team reviews every post before it appears, and we may decline or remove any post.</li>
      </ul>
    ),
  },
  {
    id: "clients",
    title: "If you’re hiring a freelancer for a project",
    content: (
      <ul>
        <li>Describe your project honestly and treat freelancers with respect.</li>
        <li>Agree the scope and payment directly with the freelancer. GoFind does not process payments or guarantee any work.</li>
        <li>Never ask a freelancer to pay you, or to share sensitive personal documents.</li>
      </ul>
    ),
  },
  {
    id: "seeking",
    title: "If you’re looking for work",
    content: (
      <ul>
        <li>Keep your profile and applications honest and up to date.</li>
        <li>Remember that freelancer profiles are public, and that employers see your application.</li>
        <li>Career Seeker profiles are visible only to the employers you apply to.</li>
      </ul>
    ),
  },
  {
    id: "verification",
    title: "Verified badges",
    content: (
      <ul>
        <li>Silver marks a verified freelancer and gold a verified employer.</li>
        <li>Our team gives a badge after checking identity and work, or the business. It is not a guarantee of quality, payment or conduct.</li>
        <li>You can request a check from your dashboard. We may decline a request or remove a badge, and changing your name removes it.</li>
      </ul>
    ),
  },
  {
    id: "matching",
    title: "Freelancer matching requests",
    content: (
      <ul>
        <li>You can ask GoFind to look for a freelancer for your project.</li>
        <li>We cannot promise that we will find one. The work and payment are agreed between you and the freelancer.</li>
      </ul>
    ),
  },
  {
    id: "safety",
    title: "Blocking, limits and reports",
    content: (
      <ul>
        <li>You can block another member, which stops messages and calls between you.</li>
        <li>We limit how many new chats can be started in a day.</li>
        <li>Use the report button on a listing or profile to tell us about a problem.</li>
      </ul>
    ),
  },
  {
    id: "dont",
    title: "Please don’t",
    content: (
      <ul>
        <li>Post fake, misleading or fraudulent listings or profiles.</li>
        <li>Harass or discriminate against anyone, or share illegal content.</li>
        <li>Spam, scrape the site, or try to break or misuse it.</li>
      </ul>
    ),
  },
  {
    id: "step-in",
    title: "When we step in",
    content: <p>We may remove content or suspend accounts that break these rules.</p>,
  },
  {
    id: "fine-print",
    title: "The fine print",
    content: (
      <p>
        The site is provided as it is. To the extent the law allows, we’re not
        responsible for losses that come from dealings between users or from
        the site being unavailable.
      </p>
    ),
  },
  {
    id: "changes",
    title: "If these rules change",
    content: (
      <p>
        We may update these terms. The date at the top shows the latest
        version, and continuing to use GoFind means you accept the update.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Questions?",
    content: (
      <p>
        Email <a href="mailto:jeyaustin09@gmail.com">jeyaustin09@gmail.com</a>.
      </p>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage
      title="The ground rules"
      updated="30 December 2026"
      intro="GoFind works best when everyone plays fair. By creating an account or using the site, you agree to the simple rules below."
      sections={sections}
    />
  );
}
