import { existsSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { siteData } from "./site"
import type { Project } from "./site"
import { telHref } from "../lib/contact"
import { projectId } from "../lib/projects"

const isHttps = (url: string) => new URL(url).protocol === "https:"
const publicFile = (href: string) => join(process.cwd(), "public", decodeURIComponent(href))

describe("siteData contact details", () => {
  it("has a phone number that makes a valid tel link", () => {
    expect(telHref(siteData.phone)).toMatch(/^tel:\+[1-9]\d{7,14}$/)
  })

  it("has a valid email address", () => {
    expect(siteData.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  })

  it("uses https for all profile links", () => {
    expect(isHttps(siteData.links.github)).toBe(true)
    expect(isHttps(siteData.links.linkedin)).toBe(true)
    expect(isHttps(siteData.links.source)).toBe(true)
  })
})

describe("siteData CV", () => {
  it("points to a PDF that exists in the public folder", () => {
    expect(siteData.cv.href).toMatch(/^\/[a-z0-9-]+\.pdf$/)
    expect(existsSync(publicFile(siteData.cv.href))).toBe(true)
  })
})

describe("siteData projects", () => {
  it("uses https for all project links", () => {
    for (const project of siteData.projects) {
      if (project.github) expect(isHttps(project.github), project.title).toBe(true)
      if (project.live) expect(isHttps(project.live), project.title).toBe(true)
    }
  })

  it("links each source to a repository, not to a profile page", () => {
    for (const project of siteData.projects) {
      if (!project.github) continue
      const segments = new URL(project.github).pathname.split("/").filter(Boolean)
      expect(segments.length, project.title).toBeGreaterThanOrEqual(2)
    }
  })

  it("gives each project a unique anchor id", () => {
    const ids = siteData.projects.map(projectId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("matches each client to an experience entry", () => {
    const orgs: string[] = siteData.experience.map((item) => item.org)
    for (const project of siteData.projects) {
      if (project.client) expect(orgs, project.title).toContain(project.client)
    }
  })

  it("has project images that exist and have alt text", () => {
    const projects: readonly Project[] = siteData.projects
    for (const project of projects) {
      for (const image of project.images ?? []) {
        expect(image.alt.trim().length, project.title).toBeGreaterThan(0)
        expect(image.src.startsWith("/"), project.title).toBe(true)
        expect(existsSync(publicFile(image.src)), project.title).toBe(true)
      }
    }
  })
})

describe("siteData hero", () => {
  it("lists the primary role as the first rotating role", () => {
    expect(siteData.typewriterRoles[0]).toBe(siteData.role)
  })

  it("has one current role in the experience list", () => {
    const current = siteData.experience.filter((item) => item.period.includes("Present"))
    expect(current).toHaveLength(1)
  })
})
