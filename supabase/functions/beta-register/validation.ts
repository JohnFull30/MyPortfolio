export function validate(body: unknown, appIds: string[]) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  const name = (value: unknown) => typeof value === "string" && value.trim().length >= 1 && value.trim().length <= 80 && !/[\u0000-\u001f\u007f]/.test(value);
  if (!name(b.firstName) || !name(b.lastName) || typeof b.email !== "string" || typeof b.appId !== "string" || !appIds.includes(b.appId) || typeof b.marketingConsent !== "boolean") return null;
  const email = b.email.trim().toLowerCase();
  const parts = email.split("@");
  if (parts.length !== 2 || email.length > 254) return null;
  const [local, domain] = parts;
  if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..") || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)) return null;
  const labels = domain.split(".");
  if (labels.length < 2 || labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return null;
  if (typeof b.website !== "string" || b.website !== "" || typeof b.token !== "string" || !b.token || b.token.length > 2048) return null;
  return { first_name: (b.firstName as string).trim(), last_name: (b.lastName as string).trim(), email, app_id: b.appId, marketing_consent: b.marketingConsent };
}
