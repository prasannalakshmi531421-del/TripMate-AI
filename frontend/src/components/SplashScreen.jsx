import { useEffect, useState } from "react";
import { Compass, Plane } from "lucide-react";

export default function SplashScreen({ onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = window.setTimeout(onComplete, 300);
      return () => window.clearTimeout(timer);
    }

    const exitTimer = window.setTimeout(() => setVisible(false), 2600);
    const completeTimer = window.setTimeout(onComplete, 3100);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`splash-screen ${visible ? "splash-visible" : "splash-exiting"}`}
      role="status"
      aria-label="TripMate AI is loading"
    >
      <div className="splash-grain" />
      <svg className="splash-flight-path" viewBox="0 0 700 260" aria-hidden="true">
        <path d="M55 205 C 210 20, 500 20, 645 150" />
      </svg>
      <Plane className="splash-plane" aria-hidden="true" />
      <div className="splash-brand">
        <div className="splash-mark">
          <Compass className="h-7 w-7" />
        </div>
        <div className="splash-name">TripMate AI</div>
        <div className="splash-tagline">Your Journey, Your Way.</div>
      </div>
    </div>
  );
}
