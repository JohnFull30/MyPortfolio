import { render, screen } from "@testing-library/react";
import App from "./App";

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
  if (route === "/beta") expect(screen.getByRole("combobox")).toBeInTheDocument();
  else expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  view.unmount();
  view = render(<App />);
  expect(screen.getAllByRole("button", { name: "Join the Beta" })[0]).toBeInTheDocument();
  view.unmount();
});
