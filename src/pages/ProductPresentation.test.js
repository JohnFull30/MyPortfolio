import { fireEvent, render, screen } from "@testing-library/react";
import HabitSquaresPage from "./HabitSquaresPage";
import { LeaveOnTimePage } from "./LeaveOnTimePages";
import RoutePlannerPage from "./RoutePlannerPage";

const pages = [
  ["HabitSquares", HabitSquaresPage, "Explore the app"],
  ["Leave On Time", LeaveOnTimePage, "How it works"],
  ["Route Planner", RoutePlannerPage, "How it works"],
];

test.each(pages)("%s explains the app before requesting beta access", (name, Page) => {
  const { container } = render(<Page />);
  const beta = container.querySelector("#beta-interest");
  const explanation = screen.getByRole("heading", { name: /Progress turns green|Your day, with room to breathe|See the plan before you start driving/ });
  expect(explanation.compareDocumentPosition(beta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(container.querySelector(".product-hero")).not.toHaveTextContent("Request beta access");
  expect(screen.getAllByRole("button", { name: "Join the Beta" })).toHaveLength(3);
});

test.each(pages)("%s exploration keeps the app route", (name, Page, label) => {
  const scrollIntoView = jest.fn();
  Element.prototype.scrollIntoView = scrollIntoView;
  window.history.replaceState(null, "", "#/projects/example");
  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: label }));
  expect(scrollIntoView).toHaveBeenCalled();
  expect(window.location.hash).toBe("#/projects/example");
  delete Element.prototype.scrollIntoView;
  window.history.replaceState(null, "", "/");
});


test.each(pages)("%s hero and navigation jump directly to its signup form", (name, Page) => {
  const scrollIntoView = jest.fn();
  Element.prototype.scrollIntoView = scrollIntoView;
  window.history.replaceState(null, "", "#/projects/example");
  const { container } = render(<Page />);
  for (const selector of [".product-nav-beta", ".product-hero .primary-button"]) {
    fireEvent.click(container.querySelector(selector));
    expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: "smooth", block: "start" });
    expect(window.location.hash).toBe("#/projects/example");
  }
  delete Element.prototype.scrollIntoView;
  window.history.replaceState(null, "", "/");
});
