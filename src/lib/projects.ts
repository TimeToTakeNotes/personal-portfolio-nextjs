import type { Project } from "@arno/assets/site"

/** Short project name: "HMS App – Marvellous Machines" becomes "HMS App". */
export const shortTitle = (title: string) => title.split(" – ")[0]

/** Stable anchor id for a project, for example "project-hms-app". */
export const projectId = (project: Pick<Project, "title">) =>
  `project-${shortTitle(project.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`

/**
 * Moves a slideshow index by `step` and wraps at both ends.
 * Returns 0 when there are no slides.
 */
export const wrapIndex = (index: number, step: number, count: number) =>
  count > 0 ? (((index + step) % count) + count) % count : 0
