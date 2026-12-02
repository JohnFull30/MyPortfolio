import { useEffect, useRef } from "react";

let loader;
function load() {
  if (window.turnstile) return Promise.resolve();
  if (!loader) loader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => { loader = null; script.remove(); reject(new Error("Verification unavailable")); };
    document.head.appendChild(script);
  });
  return loader;
}

export default function TurnstileChallenge({ siteKey, onToken, onError }) {
  const container = useRef(null);
  useEffect(() => {
    let disposed = false;
    let widget;
    load().then(() => {
      if (disposed) return;
      widget = window.turnstile.render(container.current, {
        sitekey: siteKey, action: "beta-register", theme: "auto", size: "flexible",
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => { onToken(""); onError("Verification could not load. Please reload and try again."); },
      });
    }).catch(() => { if (!disposed) onError("Verification could not load. Please reload and try again."); });
    return () => { disposed = true; if (widget !== undefined) window.turnstile.remove(widget); };
  }, [siteKey, onToken, onError]);
  return <div ref={container} aria-label="Spam protection" />;
}
