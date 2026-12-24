import { render, screen } from "@testing-library/react";
import App from "./App";
import apps from "./config/betaApps.json";

beforeEach(() => { window.scrollTo = jest.fn(); });
afterEach(() => window.history.replaceState(null, "", "/"));
test("home links to general beta registration", () => {
  window.history.replaceState(null, "", "/");
  render(<App />);
  expect(screen.getAllByRole("link", { name: "Join the Beta" })[0]).toHaveAttribute("href", "#/beta");
  expect(screen.getAllByText(/HabitSquares/i).length).toBeGreaterThan(0);
});
test.each(["/beta", "/projects/habitsquares", "/projects/leaveontime", "/projects/routeplanner"])("direct URL and remount preserve %s", route => {
  window.history.replaceState(null, "", `#${route}`);
  let view = render(<App />);
  expect(screen.getAllByRole("button", { name: "Join the Beta" })[0]).toBeInTheDocument();
  for (const app of apps) expect(screen.getByRole("checkbox", { name: app.name })).toHaveProperty("checked", route.endsWith(`/projects/${app.id}`));
  view.unmount();
  view = render(<App />);
  for (const app of apps) expect(screen.getByRole("checkbox", { name: app.name })).toHaveProperty("checked", route.endsWith(`/projects/${app.id}`));
  expect(screen.getAllByRole("button", { name: "Join the Beta" })[0]).toBeInTheDocument();
  view.unmount();
});
