import { useId, useState, useCallback, useRef } from "react";
import apps from "../config/betaApps.json";
import TurnstileChallenge from "./TurnstileChallenge";
import "../styles/beta-interest.css";

export function scrollToBetaInterest() {
  document.getElementById("beta-interest")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function BetaInterestForm({ appId, appName, heading, confirmation, className = "", endpoint = process.env.REACT_APP_BETA_ENDPOINT, siteKey = process.env.REACT_APP_TURNSTILE_SITE_KEY }) {
  const id = useId();
  const app = apps.find(item => item.id === appId || item.name === appName);
  const available = apps.filter(item => item.acceptingTesters);
  const [selectedApps, setSelectedApps] = useState(() => app?.acceptingTesters ? [app.id] : []);
  const [registeredApps, setRegisteredApps] = useState([]);
  const [selectionError, setSelectionError] = useState(false);
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);
  const onError = useCallback(message => setError(message), []);
  const enabled = app ? app.acceptingTesters : available.length > 0;
  const configured = Boolean(endpoint && siteKey);

  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    if (!selectedApps.length) {
      setSelectionError(true);
      setError("Please choose at least one app to test.");
      event.currentTarget.querySelector('input[name="appIds"]')?.focus();
      return;
    }
    if (!configured || !token) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const firstName = data.get("firstName").trim();
    const lastName = data.get("lastName").trim();
    if (!firstName || !lastName) { setError("Please enter your first and last name."); return; }
    busy.current = true;
    setState("loading"); setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ firstName, lastName, email: data.get("email").trim(), appIds: selectedApps, marketingConsent: data.get("marketingConsent") === "on", website: data.get("website"), token }),
      });
      if (!response.ok) throw new Error(response.status === 429 ? "Too many attempts. Please try again in an hour." : "We couldn’t confirm all your app selections. Please try again; existing registrations will be kept.");
      setRegisteredApps(available.filter(item => selectedApps.includes(item.id)).map(item => item.name));
      setState("success");
      form.reset();
    } catch (err) { setError(err.name === "TimeoutError" ? "The request timed out. Please try again." : err.message); setState("idle"); }
    finally { busy.current = false; setToken(""); setAttempt(value => value + 1); }
  }

  return <section id="beta-interest" className={`product-section beta-interest ${className}`} aria-labelledby={`${id}-title`}>
    <div><p className="eyebrow">Beta testing</p><h2 id={`${id}-title`}>{heading || (app ? `Help shape ${app.name}.` : "Find your next beta.")}</h2><p>Choose one or more apps and enter your details once. TestFlight invitations are sent separately for each app when places become available.</p></div>
    {!enabled ? <p role="status">Beta registration is currently closed{app ? ` for ${app.name}` : ""}. Please check back soon.</p> : state === "success" ? <div role="status" className="beta-success"><h3>You’re on the list!</h3><p>{confirmation || `Thanks for your interest in ${registeredApps.join(", ")}. We’ll be in touch as testing places become available for each app.`}</p><p>No TestFlight invitation has been sent yet.</p></div> : <form className="beta-interest-form" onSubmit={submit} aria-busy={state === "loading"}>
      <fieldset disabled={state === "loading"}>
        <legend className="beta-sr-only">Beta registration details</legend>
        <fieldset className="beta-app-choices" aria-describedby={`${id}-app-help${selectionError ? ` ${id}-error` : ""}`} aria-invalid={selectionError || undefined}>
          <legend>Which apps would you like to test?</legend>
          <p id={`${id}-app-help`} className="beta-interest-note">Choose at least one. {app ? `${app.name} is selected to get you started; you can change it or add others.` : "You can join several beta lists at once."}</p>
          <div className="beta-app-options">
            {available.map(item => <label key={item.id} className="beta-app-option" htmlFor={`${id}-app-${item.id}`}>
              <input id={`${id}-app-${item.id}`} name="appIds" type="checkbox" value={item.id} checked={selectedApps.includes(item.id)} onChange={event => {
                const checked = event.target.checked;
                setSelectedApps(previous => checked ? [...previous, item.id] : previous.filter(value => value !== item.id));
                setSelectionError(false); setError("");
              }} />
              <span>{item.name}</span>
            </label>)}
          </div>
        </fieldset>
        <div className="beta-name-fields">{[["firstName", "First name", "given-name"], ["lastName", "Last name", "family-name"]].map(([name, label, autocomplete]) => <label key={name} htmlFor={`${id}-${name}`}>{label} (required)<input id={`${id}-${name}`} name={name} autoComplete={autocomplete} required maxLength={80} /></label>)}</div>
        <label htmlFor={`${id}-email`}>Email address (required)<input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} required maxLength={254} /></label>
        <div className="beta-trap" aria-hidden="true"><label>Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="beta-consent" htmlFor={`${id}-consent`}><input id={`${id}-consent`} name="marketingConsent" type="checkbox" /> <span>Send me optional Pierre Fuller Labs product news and marketing emails. I can unsubscribe at any time.</span></label>
        <p className="beta-interest-note">We use your name, email, and selected apps to manage beta testing. Read our <a href="#/privacy">privacy policy</a>.</p>
        {configured && <TurnstileChallenge key={attempt} siteKey={siteKey} onToken={setToken} onError={onError} />}
        {!configured && <p role="status">Registration is being prepared. Please check back soon.</p>}
        <button className="primary-button" type="submit" disabled={!configured || !token || state === "loading"}>{state === "loading" ? "Joining…" : "Join the Beta"}</button>
      </fieldset>
      {error && <p id={`${id}-error`} role="alert">{error}</p>}
    </form>}
  </section>;
}
