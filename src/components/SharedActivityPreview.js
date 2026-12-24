import { useState } from "react";
import PreviewPanel from "./PreviewPanel";

const views = {
  island: {
    image: "both-apps-dynamic-island-edited.jpg",
    title: "Two activities, one quick glance",
    description: "In this example, Leave On Time shows the departure countdown in the main island. Route Planner shows the current lot number in the separate bubble.",
    alt: "Edited iPhone preview with a sample Leave On Time countdown and Route Planner lot number in two separate compact Dynamic Island regions over Pierre Fuller Labs wallpaper.",
  },
  lock: {
    image: "both-apps-lock-screen-edited.jpg",
    title: "Your stop and departure, together",
    description: "Check the current job and its timer alongside your upcoming departure on the Lock Screen, with each app’s controls close by.",
    alt: "Edited iPhone Lock Screen with sample Route Planner and Leave On Time Live Activities stacked over Pierre Fuller Labs logo wallpaper.",
  },
};

export default function SharedActivityPreview() {
  const [selected, setSelected] = useState("island");
  const view = views[selected];

  return (
    <section className="product-section split-section shared-activities" aria-labelledby="shared-activities-title">
      <div>
        <p className="eyebrow">Using both apps?</p>
        <h2 id="shared-activities-title">Keep your workday and departure within reach.</h2>
        <p>Route Planner keeps the current job close. Leave On Time keeps your next departure in sight. See an example of both Live Activities on the same iPhone.</p>
        <div className="activity-view-picker" role="group" aria-label="Choose a view with both apps">
          <button type="button" aria-pressed={selected === "island"} onClick={() => setSelected("island")}>Dynamic Island</button>
          <button type="button" aria-pressed={selected === "lock"} onClick={() => setSelected("lock")}>Lock Screen</button>
        </div>
        <p className="shared-activity-note">Example layouts. iOS decides which activities appear, their order and how much detail fits.</p>
      </div>
      <div aria-live="polite">
        <PreviewPanel
          image={`${process.env.PUBLIC_URL}/screenshots/${view.image}`}
          title={view.title}
          description={view.description}
          alt={view.alt}
          edited
        />
      </div>
    </section>
  );
}
