import crypto from "node:crypto";

const DEFAULT_ADMIN_PIN = "kastrat2026";

export function getConfiguredAdminPin(): string {
  const envPin = process.env.OPINION_ADMIN_PIN?.trim();
  return envPin && envPin.length > 0 ? envPin : DEFAULT_ADMIN_PIN;
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isValidAdminPin(pin: string | null | undefined): boolean {
  if (!pin || typeof pin !== "string") return false;
  const cleaned = pin.trim();
  if (!cleaned) return false;
  return safeEqual(cleaned, getConfiguredAdminPin());
}

export function generateOwnerToken(): string {
  return `${crypto.randomUUID()}-${crypto.randomBytes(12).toString("hex")}`;
}
