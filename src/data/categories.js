export const CATEGORIES = [
  { value: "web-app-development", label: "Web and App Development", examples: "Websites, apps, online stores" },
  { value: "design-creative", label: "Design and Creative", examples: "Logos, branding, UI/UX, illustration" },
  { value: "writing-editing", label: "Writing and Editing", examples: "Project proposals, copywriting, reports, editing" },
  { value: "video-animation", label: "Video and Animation", examples: "Video editing, motion graphics, explainer videos" },
  { value: "content-creation", label: "Content Creation", examples: "Video, social media, photography, podcasts" },
  { value: "project-management", label: "Project Management", examples: "Planning, coordination, delivery" },
  { value: "marketing-seo", label: "Marketing and SEO", examples: "Campaigns, ads, search optimisation" },
  { value: "virtual-assistance-admin", label: "Virtual Assistance and Admin", examples: "Support, scheduling, data entry" },
  { value: "data-research", label: "Data and Research", examples: "Analysis, surveys, market research" },
  { value: "translation", label: "Translation", examples: "Written and document translation" },
  { value: "consulting", label: "Consulting", examples: "Business, strategy and technical advice" },
  { value: "other", label: "Other", examples: "Skills that fit none of the above" },
];

export const CATEGORY_LABEL = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
);