import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";

export function RatingWidget() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("rating_dismissed");
    if (dismissed) return;

    const timer = setTimeout(() => {
      fetch("/api/ratings/my-rating")
        .then(r => r.json())
        .then(data => {
          if (!data.hasRated) {
            setVisible(true);
          }
        })
        .catch(() => {})
        .finally(() => setChecked(true));
    }, 8000);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    sessionStorage.setItem("rating_dismissed", "1");
    setVisible(false);
  };

  const submit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await fetch("/api/ratings/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: selected, comment }),
      });
      setSubmitted(true);
      setTimeout(() => setVisible(false), 2500);
    } catch {
      setSubmitting(false);
    }
  };

  if (!checked && !visible) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 right-6 z-50 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        >
          {submitted ? (
            <div className="p-5 flex flex-col items-center gap-2 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              <p className="font-semibold text-slate-800">Thank you!</p>
              <p className="text-sm text-slate-500">Your feedback means a lot.</p>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between p-4 pb-2">
                <p className="font-semibold text-slate-800 text-sm leading-snug pr-2">
                  How are you finding Fearless Workplace?
                </p>
                <button onClick={dismiss} className="text-slate-400 hover:text-slate-600 shrink-0 mt-0.5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-4 pb-3">
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onMouseEnter={() => setHovered(star)}
                      onMouseLeave={() => setHovered(0)}
                      onClick={() => setSelected(star)}
                      className="p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          star <= (hovered || selected)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {selected > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-2"
                  >
                    <textarea
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Anything you'd like to share? (optional)"
                      rows={2}
                      className="w-full text-sm border border-slate-200 rounded-lg p-2 resize-none text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={submit}
                      disabled={submitting}
                    >
                      {submitting ? "Submitting…" : "Submit"}
                    </Button>
                  </motion.div>
                )}
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
