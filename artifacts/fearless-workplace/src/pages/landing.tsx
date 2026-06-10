import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, CheckCircle2, Loader2, Lock, KeyRound, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Redirect, Link, useLocation } from "wouter";

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPromo, setShowPromo] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [, setLocation] = useLocation();
  const [ratingsSummary, setRatingsSummary] = useState<{ average: number; count: number } | null>(null);

  useEffect(() => {
    fetch("/api/ratings/summary")
      .then(r => r.json())
      .then(data => {
        if (data.count >= 3 && data.average) setRatingsSummary(data);
      })
      .catch(() => {});
  }, []);

  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  const handleCheckout = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/payments/create-checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError("Could not start checkout. Please try again.");
        setIsLoading(false);
      }
    } catch {
      setError("Could not start checkout. Please try again.");
      setIsLoading(false);
    }
  };

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim();
    if (!code) return;
    setLocation(`/payment-success?promo_code=${encodeURIComponent(code)}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl space-y-8"
      >
        <div className="mb-4">
          <img src="/logo.png" alt="Fearless Workplace Navigator" className="h-32 w-auto mx-auto" />
        </div>
        
        <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-gradient">
          Navigate workplace politics with confidence.
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          A comprehensive field guide to 137 difficult workplace behaviors — plus a Political Skill Builder grounded in research. Identify what's happening, understand why, and know exactly what to say.
        </p>

        <div className="flex flex-col items-center gap-3 pt-8">
          {ratingsSummary && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2"
            >
              <div className="flex">
                {[1,2,3,4,5].map(s => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${s <= Math.round(ratingsSummary.average) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-foreground">{ratingsSummary.average.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">· rated by {ratingsSummary.count} users</span>
            </motion.div>
          )}

          <div className="flex items-center gap-2 text-3xl font-display font-bold text-foreground">
            $14
            <span className="text-base font-normal text-muted-foreground">one-time · lifetime access</span>
          </div>

          <Button
            size="lg"
            className="w-full sm:w-auto h-14 px-10 text-base"
            onClick={handleCheckout}
            disabled={isLoading}
          >
            {isLoading ? (
              <><Loader2 className="mr-2 w-5 h-5 animate-spin" /> Redirecting to checkout…</>
            ) : (
              <>Get Access <ArrowRight className="ml-2 w-5 h-5" /></>
            )}
          </Button>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
            <Lock className="w-3 h-3" />
            Secure payment via Stripe
          </div>

          <div className="pt-2">
            {!showPromo ? (
              <button
                type="button"
                onClick={() => setShowPromo(true)}
                className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                Have an access code?
              </button>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handlePromoSubmit}
                className="flex items-center gap-2 mt-1"
              >
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Enter access code"
                    value={promoInput}
                    onChange={e => setPromoInput(e.target.value)}
                    className="pl-8 h-9 text-sm w-52 bg-background/50"
                    autoFocus
                  />
                </div>
                <Button type="submit" size="sm" className="h-9">
                  Apply
                </Button>
                <button
                  type="button"
                  onClick={() => { setShowPromo(false); setPromoInput(""); }}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
              </motion.form>
            )}
          </div>

          <p className="text-xs text-muted-foreground mt-2">
            Already have an account?{" "}
            <Link href="/login" className="text-white/70 hover:text-white underline underline-offset-4">
              Log in
            </Link>
          </p>
        </div>

        <div className="pt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left max-w-4xl mx-auto">
          {[
            "137 behaviors documented",
            "Political Skill Builder — 33 skills",
            "24-question diagnostic assessment"
          ].map((feature, i) => (
            <div key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
