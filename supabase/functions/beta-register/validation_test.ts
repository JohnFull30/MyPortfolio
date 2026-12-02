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
