// Central editable placeholders & portfolio data.
// Fill in the 5 bracketed placeholders below with your final details.

export const PROFILE = {
  tarsRole: "[WHAT I BUILT]",
  tarsLanguage: "[LANGUAGE]",
  tarsRepoUrl: "[TARS REPO URL]",
  beYear: "[YEAR]",
  linkedinUrl: "[MY LINKEDIN URL]",
} as const;

export function isValidHttpUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}
