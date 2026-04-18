import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Loader2, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Redirect, Link } from "wouter";

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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
