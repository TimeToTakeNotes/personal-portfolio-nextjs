import { describe, expect, it } from "vitest"
import { telHref } from "./contact"

describe("telHref", () => {
  it("removes spaces and punctuation from an international number", () => {
    expect(telHref("+27 82 654 2130")).toBe("tel:+27826542130")
    expect(telHref("+1 (555) 010-9999")).toBe("tel:+15550109999")
  })

  it("rejects a number without a country code", () => {
    expect(() => telHref("082 654 2130")).toThrow()
  })

  it("rejects empty, too short and too long input", () => {
    expect(() => telHref("")).toThrow()
    expect(() => telHref("+27 82")).toThrow()
    expect(() => telHref("+27 82 654 2130 0000 0000")).toThrow()
  })

  it("rejects input with no digits", () => {
    expect(() => telHref("javascript:alert(1)")).toThrow()
  })
})
