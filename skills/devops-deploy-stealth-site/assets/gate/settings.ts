/** What the owner decides. Everything a stranger can read is in this file. */
export const settings = {
  /** The browser tab and the heading of the locked page. A stranger sees it: use a neutral name if the real one is secret. */
  title: "Private site",
  message: "Enter your code to continue.",
  /** Shown under the code box. Visits are recorded by name, so say so. */
  notice: "Your visits here are recorded under your name.",
  /** Where someone without a code can ask for one, such as { label: "Ask for access", href: "mailto:hello@example.com" }. */
  contact: null as { label: string; href: string } | null,

  /** Kinds of visitor, such as ["Customer", "Investor"], for pages that change their wording. Empty hides the choice. */
  audiences: [] as string[],
  /** How long a browser stays unlocked, and how long an admin stays signed in. */
  passDays: 30,
  /** Recorded page visits are deleted after this many days. */
  keepVisitsDays: 365,
  timeZone: "UTC",

  /**
   * Paths that outside services call without a code: payment webhooks, scheduled jobs, sign-in callbacks.
   * "/api/stripe" opens that path alone; "/api/hooks/" opens everything under it. Each must check its own caller.
   */
  openPaths: [] as string[],

  /** The visitor's address, which wrong guesses are counted by. Use a header the host overwrites, never one a visitor can set. */
  clientIp: (headers: Headers) => headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown",
};
