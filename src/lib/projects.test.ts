import { describe, expect, it } from "vitest"
import { projectId, shortTitle, wrapIndex } from "./projects"

describe("shortTitle", () => {
  it("returns the part before the en dash separator", () => {
    expect(shortTitle("HMS App – Marvellous Machines")).toBe("HMS App")
  })

  it("returns the full title when there is no separator", () => {
    expect(shortTitle("AI Notes App")).toBe("AI Notes App")
  })

  it("returns an empty string for an empty title", () => {
    expect(shortTitle("")).toBe("")
  })
})

describe("projectId", () => {
  it("builds a lower-case anchor id from the short title", () => {
    expect(projectId({ title: "HMS App – Marvellous Machines" })).toBe("project-hms-app")
  })

  it("replaces unsafe characters and trims separators", () => {
    expect(projectId({ title: "  C# & .NET <script> Demo!  " })).toBe("project-c-net-script-demo")
  })
})

describe("wrapIndex", () => {
  it("moves forward and backward inside the range", () => {
    expect(wrapIndex(0, 1, 3)).toBe(1)
    expect(wrapIndex(2, -1, 3)).toBe(1)
  })

  it("wraps at both ends", () => {
    expect(wrapIndex(2, 1, 3)).toBe(0)
    expect(wrapIndex(0, -1, 3)).toBe(2)
  })

  it("stays at 0 for one slide or no slides", () => {
    expect(wrapIndex(0, 1, 1)).toBe(0)
    expect(wrapIndex(0, -1, 0)).toBe(0)
  })
})
