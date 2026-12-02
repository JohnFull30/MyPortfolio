import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import BetaInterestForm from "./BetaInterestForm";
import apps from "../config/betaApps.json";

jest.mock("./TurnstileChallenge", () => function Challenge({ onToken }) { return <button type="button" onClick={() => onToken("test-token")}>Verify</button>; });
const props = { endpoint: "https://example.supabase.co/functions/v1/beta-register", siteKey: "test" };
function fill() {
  fireEvent.change(screen.getByLabelText("First name (required)"), { target: { value: " Ada " } });
  fireEvent.change(screen.getByLabelText("Last name (required)"), { target: { value: " Lovelace " } });
  fireEvent.change(screen.getByLabelText("Email address (required)"), { target: { value: "ada@example.com" } });
  fireEvent.click(screen.getByText("Verify"));
}
afterEach(() => { jest.restoreAllMocks(); delete global.fetch; });
test.each(apps)("$name is associated without an app selector", app => {
  render(<BetaInterestForm {...props} appId={app.id} />);
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: `Help shape ${app.name}.` })).toBeInTheDocument();
  for (const name of ["First name (required)", "Last name (required)", "Email address (required)"]) expect(screen.getByLabelText(name)).toBeRequired();
  const email = screen.getByLabelText("Email address (required)");
  for (const [value, valid] of [["", false], ["bad", false], ["ada@example.com", true]]) { fireEvent.change(email, { target: { value } }); expect(email.checkValidity()).toBe(valid); }
  expect(screen.getByRole("checkbox")).not.toBeChecked();
});
test("general form offers only open apps", () => {
  const saved = apps[1].acceptingTesters; apps[1].acceptingTesters = false;
  render(<BetaInterestForm {...props} />);
  expect(screen.queryByRole("option", { name: apps[1].name })).not.toBeInTheDocument();
  expect(screen.getByRole("combobox")).toBeRequired();
  apps[1].acceptingTesters = saved;
});
test.each([false, true])("submits consent %s and shows loading then success", async consent => {
  let resolve;
  global.fetch = jest.fn(() => new Promise(r => { resolve = r; }));
  const timeout = jest.spyOn(AbortSignal, "timeout").mockReturnValue(undefined);
  render(<BetaInterestForm {...props} appId="habitsquares" />); fill();
  if (consent) fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Join the Beta" }));
  expect(screen.getByRole("button", { name: "Joining…" })).toBeDisabled();
  expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toMatchObject({ firstName: "Ada", lastName: "Lovelace", appId: "habitsquares", marketingConsent: consent });
  resolve({ ok: true });
  await screen.findByText("You’re on the list!");
  expect(screen.getByText("No TestFlight invitation has been sent yet.")).toBeInTheDocument();
  timeout.mockRestore();
});
test("server errors allow retry with fresh verification", async () => {
  jest.spyOn(AbortSignal, "timeout").mockReturnValue(undefined);
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 429 });
  render(<BetaInterestForm {...props} appId="routeplanner" />); fill();
  fireEvent.click(screen.getByRole("button", { name: "Join the Beta" }));
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Too many attempts"));
  expect(screen.getByRole("button", { name: "Join the Beta" })).toBeDisabled();
  expect(screen.getByLabelText("Email address (required)")).toHaveValue("ada@example.com");
});
test("unconfigured registration never submits", () => {
  render(<BetaInterestForm appId="routeplanner" />);
  expect(screen.getByText(/Registration is being prepared/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Join the Beta" })).toBeDisabled();
});
