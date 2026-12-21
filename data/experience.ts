import data from "./experience.json";

/** Work history flattened from experience.json, newest first. */
export const roles = data[0].details.map((d) => ({
  org: d.experienceOrg.name,
  url: d.experienceOrg.link,
  title: d.experienceTitle,
  /** The title without its bracketed qualifier, for one-line lists. */
  shortTitle: d.experienceTitle.includes("(Internship)")
    ? "Internship"
    : d.experienceTitle.replace(/\s*\(.*\)$/, ""),
  points: d.experienceDescription,
  start: d.experienceStatus.startAt,
  end: d.experienceStatus.endAt,
}));
