/**
 * Builds a `tel:` link from a phone number in international format.
 * Only digits and a leading "+" stay in the result.
 * Throws if the result is not a valid E.164 number, so a bad number fails the build.
 */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "")
  if (!/^\+[1-9]\d{7,14}$/.test(digits)) {
    throw new Error("Phone number must be in international format, for example +27 82 000 0000")
  }
  return `tel:${digits}`
}
