export type StaticPageKey =
  | "standards"
  | "press"
  | "careers"
  | "privacy"
  | "terms"
  | "blog"
  | "contact"
  | "help";

export type StaticPageContent = {
  title: string;
  eyebrow: string;
  description: string;
  sections: Array<{
    heading: string;
    body: string;
  }>;
};

export const staticPages: Record<StaticPageKey, StaticPageContent> = {
  standards: {
    eyebrow: "Standards",
    title: "Data & Model Standards",
    description: "How World Cup Match Intelligence keeps sourced predictions consistent, explainable, and product-safe.",
    sections: [
      { heading: "Source-first workflow", body: "Match previews are designed around current sources, team context, and GPT-assisted analysis instead of unsupported fixed picks." },
      { heading: "No guaranteed outcomes", body: "Predictions are informational analysis products. They do not guarantee match results, betting returns, or financial outcomes." },
      { heading: "Review discipline", body: "Premium reports separate free previews from unlocked professional analysis so users can understand what is being purchased." },
    ],
  },
  press: {
    eyebrow: "Press",
    title: "Press & Newsroom",
    description: "Company notes, product updates, and media background for World Cup Match Intelligence.",
    sections: [
      { heading: "Product focus", body: "The platform provides match intelligence, live signals, and sourced AI prediction previews for football fans." },
      { heading: "Media requests", body: "For media or partnership requests, contact the support team with your publication, deadline, and topic." },
    ],
  },
  careers: {
    eyebrow: "Careers",
    title: "Careers",
    description: "Roles around product design, data operations, frontend engineering, and match analysis open around tournament windows.",
    sections: [
      { heading: "What we build", body: "Compact sports intelligence tools with clear conversion paths, reliable data surfaces, and fast report workflows." },
      { heading: "How to reach us", body: "Send a short note through Contact with the role area, portfolio links, and availability." },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    description: "A plain-language overview of how account, checkout, and product interaction data is handled.",
    sections: [
      { heading: "Account data", body: "Email and password access is used to protect saved reports, account history, and premium access." },
      { heading: "Product data", body: "We may use interaction events to improve reliability, checkout flow, and report access. Sensitive payment details are handled by the payment provider." },
      { heading: "Control", body: "Users can contact support for access questions or account data requests." },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    description: "Terms for using World Cup Match Intelligence analysis, reports, accounts, and checkout flows.",
    sections: [
      { heading: "Informational product", body: "Predictions, reports, and live signals are informational analysis products and must not be treated as guaranteed outcomes." },
      { heading: "Account access", body: "Users are responsible for keeping account credentials private and for using the service according to local laws." },
      { heading: "Premium access", body: "Unlocked content and saved reports are tied to the purchasing account and product access state." },
    ],
  },
  blog: {
    eyebrow: "Blog",
    title: "Blog",
    description: "Product notes and analysis updates for upcoming World Cup workflows.",
    sections: [
      { heading: "Latest updates", body: "The current focus is sourced AI predictions, premium report unlocks, and stronger mobile prediction entry points." },
      { heading: "Editorial direction", body: "Future articles will explain match intelligence concepts, report formats, and model interpretation." },
    ],
  },
  contact: {
    eyebrow: "Support",
    title: "Contact",
    description: "Support for account access, checkout questions, report unlocks, and product feedback.",
    sections: [
      { heading: "Support requests", body: "Include your account email, the page URL, and a short description of the issue so the team can reproduce it." },
      { heading: "Business requests", body: "For partnerships or media, include company details and the target timeline." },
    ],
  },
  help: {
    eyebrow: "Support",
    title: "Help Center",
    description: "Quick guidance for using predictions, reports, account access, and checkout.",
    sections: [
      { heading: "Generate a preview", body: "Open AI Predictions, enter a match question, and generate a sourced preview before choosing whether to unlock the full report." },
      { heading: "Access reports", body: "Saved reports and premium access are available from Account after login." },
      { heading: "Checkout issues", body: "If checkout does not start, refresh the page, confirm you are logged in, and retry from the premium unlock button." },
    ],
  },
};
