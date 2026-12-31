const { pageHead } = require('./siteSeo');
const {
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  COMPANY_URL,
  INSTAGRAM_URL,
} = require('./siteContact');

const PRIVACY_UPDATED = '31 December 2026';
const TERMS_UPDATED = '31 December 2026';

const PRIVACY_SECTIONS = [
  {
    title: 'Who we are',
    body: 'Dood is a personal planner made by Jarvis. It helps you name a dream you will invest in, add an action that produces a result, and do today’s to-dos. This policy explains what Dood collects and why.',
  },
  {
    title: 'What we collect',
    body: 'When you create an account we collect your name, email, username, date of birth, password (stored hashed), idols you pick, and optional intent (exam, business, sport, home, or money). Phone number is optional. While you use Dood we store the content you add: dreams and dream photos, including a public dream title and photo if you choose to share them, and a public profile with your name, username, intent, and idols, actions, to-dos, ideas, notes, money entries, focus and challenge sessions, reels, quotes and thoughts, likes and comments on Motivate, likes on public dreams, who you follow, feature suggestions you send from Profile, evening notes, and notification preferences. We also store a technical account id and product events such as app opens, sign-ins, and feature use so we can run and fix Dood. We also store a short crash note if the app fails.',
  },
  {
    title: 'What we do not collect',
    body: 'Dood does not use tracking SDKs, advertising identifiers, or analytics that follow you across other apps. Product events stay on Dood’s own server and are deleted with your account. Notifications are scheduled on your device. We do not sell your data. We do not use your content to train public AI models for other companies’ products.',
  },
  {
    title: 'How we use it',
    body: 'We use your account details to sign you in, reset your password by email, and show your profile. We use your Dood content to run the app: Home, Dreams, Brain, Calendar, Money, the coach, and local reminders. We use feature suggestions to decide what to build next. If you ask the coach for a plan, relevant parts of your Dood data are sent to our AI provider (currently Groq) only to produce that reply. Dream photos are stored with our file host (Cloudflare R2) so they can be shown in the app.',
  },
  {
    title: 'Legal bases',
    body: 'We process this information to provide the service you asked for (your account and planner), to keep the service secure, and to meet App Store, Google Play, and other legal duties. You must be at least 13 years old.',
  },
  {
    title: 'Sharing',
    body: 'We share data with processors who run the service for us: hosting and database, email delivery for password reset, file storage for dream photos, and the AI provider when you use Coach. We share data if the law requires it. We do not sell personal information.',
  },
  {
    title: 'Paid features',
    body: 'If we later offer a paid subscription, Apple or Google will process the payment through your store account. We do not receive your full card number. We may receive whether a subscription is active, so the app can unlock paid features.',
  },
  {
    title: 'Keeping data',
    body: 'We keep your account and content while the account is open. If you delete your account, we delete your profile and the Dood content tied to it from our systems. Backups may linger for a short time, then expire. Store listings and device backups you make yourself are outside Dood.',
  },
  {
    title: 'Your rights',
    body: 'You can view and edit name, phone, and intent in Profile. You can change your password. You can delete your account in the app: Profile → Delete account. That permanently removes your account and related Dood data. You can also email us and ask for a copy or a deletion. If you are in the EEA, UK, or a similar region you may also complain to a data protection authority.',
  },
  {
    title: 'Children',
    body: 'Dood is not directed at children under 13. We do not knowingly create accounts for them.',
  },
  {
    title: 'Changes',
    body: 'If this policy changes in a material way, we will update the date on this page. Continued use after an update means you accept the revised policy.',
  },
];

const TERMS_SECTIONS = [
  {
    title: 'Who we are',
    body: 'These terms are the agreement between you and Jarvis for the Dood app and doodapp.io. By creating an account or using Dood, you agree to these terms and to the Privacy Policy.',
  },
  {
    title: 'The service',
    body: 'Dood is a personal planner. A dream is something you invest in to achieve. An action is a result you can control. A to-do is for today’s productivity. Dood is for one person. It is not a team tool, a bank, a medical service, or a sleep journal.',
  },
  {
    title: 'Your account',
    body: 'You must be at least 13 years old to use Dood. Give accurate account details and keep your password private. You are responsible for activity on your account. Tell us at once if you think someone else used it.',
  },
  {
    title: 'Your content',
    body: 'You keep ownership of the dreams, actions, to-dos, notes, photos, and other content you add. You give us permission to store and show that content so the app can work, including a public dream or profile if you choose to share it. Do not upload content you do not have the right to use, or content that is illegal or harmful.',
  },
  {
    title: 'Coach and suggestions',
    body: 'Coach replies and planning suggestions are generated with the help of an AI provider. They can be wrong or incomplete. Use your own judgment. Dood does not give legal, medical, financial, or other professional advice.',
  },
  {
    title: 'Acceptable use',
    body: 'Do not misuse Dood. That includes trying to break the service, access another person’s account, scrape the app, or use Dood to harass others. We may suspend or close an account that breaks these terms.',
  },
  {
    title: 'Privacy',
    body: 'How we collect and use data is explained in the Privacy Policy at https://doodapp.io/privacy. You can delete your account in Profile → Delete account.',
  },
  {
    title: 'Availability',
    body: 'We work to keep Dood available, but the app and website may be interrupted for maintenance, updates, or faults. Features can change. Money tools may be unavailable in some builds.',
  },
  {
    title: 'Paid features',
    body: 'Dood is free to use today. We may later offer a paid subscription for some or all of the app. If we do, we will update these terms and show the price, what is included, and how to cancel before you pay. Any subscription would be billed by Apple or Google through your store account. You would not be charged unless you choose to subscribe. You can cancel in your App Store or Google Play account settings.',
  },
  {
    title: 'Ending use',
    body: 'You can stop using Dood and delete your account at any time. We may stop providing the service, or close an account, if we must for legal, security, or operational reasons.',
  },
  {
    title: 'Disclaimer',
    body: 'Dood is provided as is. To the extent the law allows, Jarvis is not liable for lost plans, missed reminders, or decisions you make from coach suggestions. Some places do not allow certain limits, so those limits may not apply to you.',
  },
  {
    title: 'Changes',
    body: 'If these terms change in a material way, we will update the date on this page. Continued use after an update means you accept the revised terms.',
  },
];

const privacyContact = () =>
  String(process.env.PRIVACY_CONTACT_EMAIL || 'support@doodapp.io').trim();

const privacyUrl = () =>
  String(
    process.env.PRIVACY_POLICY_URL || 'https://doodapp.io/privacy',
  ).trim();

const termsUrl = () =>
  String(process.env.TERMS_URL || 'https://doodapp.io/terms').trim();

const escapeHtml = value =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const contactBlockHtml = () => {
  const phone = escapeHtml(CONTACT_PHONE);
  const phoneDisplay = escapeHtml(CONTACT_PHONE_DISPLAY);
  const company = escapeHtml(COMPANY_URL);
  const instagram = escapeHtml(INSTAGRAM_URL);

  return `<p>Phone <a href="tel:${phone}">${phoneDisplay}</a></p>
  <p>Website <a href="${company}" rel="noopener noreferrer">${company.replace(/^https:\/\//, '')}</a></p>
  <p>Instagram <a href="${instagram}" rel="noopener noreferrer">instagram.com/dood_app</a></p>`;
};

const supportUrl = () =>
  String(process.env.SUPPORT_URL || 'https://doodapp.io/support').trim();

const pageCss = `body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 720px; margin: 0 auto; padding: 32px 20px 64px; color: #0F0F10; line-height: 1.55; background: #FFF5EC; }
    h1 { font-size: 32px; letter-spacing: -0.4px; margin-bottom: 8px; }
    .meta { color: #6B7280; margin-bottom: 28px; }
    h2 { font-size: 18px; margin-top: 28px; }
    p { color: #374151; }
    a { color: #FF5A3D; }`;

const sectionsHtml = sections =>
  sections
    .map(
      item =>
        `<h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.body)}</p>`,
    )
    .join('');

const privacyHtml = () => {
  const contact = escapeHtml(privacyContact());

  return `<!DOCTYPE html>
<html lang="en">
<head>
${pageHead({
    title: 'Dood Privacy Policy',
    description:
      'How Dood collects, uses, and deletes account and planner data. Made by Jarvis.',
    path: '/privacy',
  })}
  <style>
    ${pageCss}
  </style>
</head>
<body>
  <h1>Dood Privacy Policy</h1>
  <p class="meta">Last updated ${PRIVACY_UPDATED}. This page is the policy Apple and Google ask for in the store listings.</p>
  ${sectionsHtml(PRIVACY_SECTIONS)}
  <h2>Contact</h2>
  <p>Questions about privacy: <a href="mailto:${contact}">${contact}</a>. You can also delete your account in the Dood app under Profile.</p>
  ${contactBlockHtml()}
  <p><a href="/terms">Terms of Service</a> · <a href="/support">Support</a></p>
</body>
</html>`;
};

const termsHtml = () => {
  const contact = escapeHtml(privacyContact());
  const policy = escapeHtml(privacyUrl());

  return `<!DOCTYPE html>
<html lang="en">
<head>
${pageHead({
    title: 'Dood Terms of Service',
    description:
      'The terms for using the Dood app and doodapp.io. Made by Jarvis.',
    path: '/terms',
  })}
  <style>
    ${pageCss}
  </style>
</head>
<body>
  <h1>Dood Terms of Service</h1>
  <p class="meta">Last updated ${TERMS_UPDATED}.</p>
  ${sectionsHtml(TERMS_SECTIONS)}
  <h2>Contact</h2>
  <p>Questions about these terms: <a href="mailto:${contact}">${contact}</a>.</p>
  ${contactBlockHtml()}
  <p><a href="${policy}">Privacy Policy</a> · <a href="/support">Support</a></p>
</body>
</html>`;
};

const supportHtml = () => {
  const contact = escapeHtml(privacyContact());
  const policy = escapeHtml(privacyUrl());
  const terms = escapeHtml(termsUrl());

  return `<!DOCTYPE html>
<html lang="en">
<head>
${pageHead({
    title: 'Dood Support',
    description:
      'Help for the Dood app: sign in, password reset, account deletion, and contact.',
    path: '/support',
  })}
  <style>
    ${pageCss}
  </style>
</head>
<body>
  <h1>Dood Support</h1>
  <p class="meta">Help for the Dood app on iPhone and Android. Made by Jarvis.</p>

  <h2>Contact us</h2>
  <p>Email <a href="mailto:${contact}">${contact}</a>. Include the email on your Dood account and what you were trying to do. We read support mail for account, login, billing questions, and bugs.</p>
  ${contactBlockHtml()}

  <h2>Sign in and password</h2>
  <p>Use the email you signed up with. If you forgot your password, open Dood → Login → Forgot Password. We send a reset code to that email.</p>

  <h2>Delete your account</h2>
  <p>In the app: Profile → Delete account. Enter your password. This permanently removes your account, dreams, actions, to-dos, Brain, money notes, and photos. It cannot be undone. You can also email us and ask us to delete the account for you.</p>

  <h2>What Dood is</h2>
  <p>A dream is what you invest in to achieve. An action gives you a result. To-dos are for today’s productivity. Dood is a personal planner, not a team tool, bank, or sleep journal.</p>

  <h2>Paid features</h2>
  <p>Dood is free to use today. We may later offer a paid subscription. If we do, Apple or Google will bill it through your store account, and you can cancel there. Questions: <a href="mailto:${contact}">${contact}</a>.</p>

  <h2>Privacy and terms</h2>
  <p>Read how we use your data: <a href="${policy}">Privacy Policy</a>. Read the rules for using Dood: <a href="${terms}">Terms of Service</a>.</p>
</body>
</html>`;
};

module.exports = {
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
  TERMS_SECTIONS,
  TERMS_UPDATED,
  privacyContact,
  privacyHtml,
  privacyUrl,
  termsHtml,
  termsUrl,
  supportHtml,
  supportUrl,
};
