import { validate } from "./validation.ts";
const base = { firstName: " Ada ", lastName: "Lovelace", email: " ADA@example.com ", appId: "habitsquares", marketingConsent: false, website: "", token: "token" };
Deno.test("normalizes email and names; consent stays optional", () => {
  const value = validate(base, ["habitsquares"]);
  if (value?.email !== "ada@example.com" || value.first_name !== "Ada" || value.marketing_consent !== false) throw new Error("Normalization failed");
  if (!validate({ ...base, marketingConsent: true }, ["habitsquares"])?.marketing_consent) throw new Error("Consent failed");
});
Deno.test("rejects invalid input, disabled apps, honeypots, missing tokens", () => {
  for (const change of [{ email: "bad" }, { email: "a@b" }, { email: "a@@b.com" }, { email: ".a@example.com" }, { email: "a..b@example.com" }, { email: "a@-example.com" }, { email: "a@exa_mple.com" }, { firstName: " " }, { lastName: "x".repeat(81) }, { appId: "disabled" }, { marketingConsent: "true" }, { token: "" }, { website: "bot" }]) {
    if (validate({ ...base, ...change }, ["habitsquares"])) throw new Error("Accepted invalid input");
  }
});

const { appId: _legacyApp, ...multiBase } = base;
Deno.test("multiple app selections normalize to unique allowed app IDs", () => {
  const result = validate({ ...multiBase, appIds: ["habitsquares", "routeplanner", "habitsquares"] }, ["habitsquares", "routeplanner", "leaveontime"]);
  if (JSON.stringify(result?.app_ids) !== JSON.stringify(["habitsquares", "routeplanner"])) throw new Error("Selections not normalized");
  if (validate(base, ["habitsquares"])?.app_ids[0] !== "habitsquares") throw new Error("Legacy appId not accepted");
});
Deno.test("rejects empty, malformed, conflicting, unknown or excessive app selections", () => {
  for (const appIds of [[], null, "habitsquares", [1], ["closed"], ["habitsquares", "closed"], Array(4).fill("habitsquares")]) {
    if (validate({ ...multiBase, appIds }, ["habitsquares", "routeplanner", "leaveontime"])) throw new Error("Invalid selection accepted");
  }
  if (validate({ ...base, appIds: ["routeplanner"] }, ["habitsquares", "routeplanner"])) throw new Error("Ambiguous selection accepted");
});
