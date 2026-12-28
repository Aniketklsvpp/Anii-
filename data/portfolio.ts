// Central editable placeholders & portfolio data.

export const PROFILE = {
  tarsRole: "[WHAT I BUILT]",
  tarsLanguage: "[LANGUAGE]",
  tarsRepoUrl: "[TARS REPO URL]",
  beYear: "[YEAR]",
  linkedinUrl: "https://www.linkedin.com/in/aniket-hubballi",
} as const;

export function isValidHttpUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}
