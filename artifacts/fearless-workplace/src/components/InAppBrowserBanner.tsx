import { useState, useEffect } from "react";
import { X, ExternalLink } from "lucide-react";

function detectInAppBrowser(): "instagram" | "facebook" | "other" | null {
  const ua = navigator.userAgent || "";
  if (/Instagram/.test(ua)) return "instagram";
  if (/FBAN|FBAV|FB_IAB/.test(ua)) return "facebook";
  if (/Line\//.test(ua) || /\[FBAN\]/.test(ua)) return "other";
  return null;
}

export function InAppBrowserBanner() {
  const [visible, setVisible] = useState(false);
  const [browser, setBrowser] = useState<"instagram" | "facebook" | "other" | null>(null);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("iab_banner_dismissed");
    if (dismissed) return;
    const detected = detectInAppBrowser();
    if (detected) {
      setBrowser(detected);
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    sessionStorage.setItem("iab_banner_dismissed", "1");
    setVisible(false);
  };

  if (!visible) return null;

  const instruction =
    browser === "instagram"
      ? "Tap the ⋯ menu (top right) → Open in external browser"
      : browser === "facebook"
      ? "Tap the ⋯ menu → Open in browser"
      : "Open in your phone's browser";

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center gap-3 text-sm">
      <ExternalLink className="w-4 h-4 text-amber-600 shrink-0" />
      <p className="text-amber-800 flex-1">
        <span className="font-semibold">For the best experience,</span> open this in your browser.{" "}
        <span className="text-amber-600">{instruction}.</span>
      </p>
      <button onClick={dismiss} className="text-amber-500 hover:text-amber-700 shrink-0" aria-label="Dismiss">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
