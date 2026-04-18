import { useState, useEffect } from "react";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, KeyRound, ArrowRight } from "lucide-react";

export default function PaymentSuccessPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState<string | null>(null);

  const [codeInput, setCodeInput] = useState("");
  const [pendingCode, setPendingCode] = useState<string | null>(null);

  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { mutate: register, isPending } = useRegisterUser();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get("session_id");
    const code = params.get("promo_code");
    if (sid) setSessionId(sid);
    if (code) setPromoCode(code);
  }, []);

  const activePromoCode = promoCode || pendingCode;
  const hasAccess = !!sessionId || !!activePromoCode;
  const isPromo = !!activePromoCode && !sessionId;

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = codeInput.trim();
    if (!code) return;
    setPendingCode(code);
    setError("");
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    register({
      data: {
        name,
        email,
        password,
        ...(sessionId ? { sessionId } : {}),
        ...(activePromoCode ? { promoCode: activePromoCode } : {}),
      }
    }, {
      onSuccess: (data) => {
        login(data.token);
        setLocation("/dashboard");
      },
      onError: (err) => {
        if (pendingCode && (err.error?.toLowerCase().includes("code") || err.error?.toLowerCase().includes("invalid"))) {
          setPendingCode(null);
          setCodeInput("");
        }
        setError(err.error || "Registration failed");
      }
    });
  };

  const cardClass = "w-full max-w-md p-8 rounded-2xl bg-card border border-border shadow-2xl";
  const inputClass = "bg-slate-50 border-slate-200";

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cardClass}>
          <div className="text-center mb-8">
            <div className="inline-flex justify-center items-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-display font-semibold mb-2 text-card-foreground">Enter your access code</h1>
            <p className="text-slate-500 text-sm">
              Got a code from a purchase or invitation? Enter it here.
            </p>
          </div>

          <form onSubmit={handleCodeSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm text-center">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="code">Access Code</Label>
              <Input
                id="code"
                required
                autoFocus
                placeholder="e.g. FEARLESS"
                value={codeInput}
                onChange={e => setCodeInput(e.target.value.toUpperCase())}
                className={`${inputClass} tracking-widest font-mono text-center text-lg uppercase`}
              />
            </div>
            <Button type="submit" className="w-full mt-2">
              Continue <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh] px-4">
      <AnimatePresence mode="wait">
        <motion.div
          key="register"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cardClass}
        >
          <div className="text-center mb-8">
            <div className="inline-flex justify-center items-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
              {isPromo ? <KeyRound className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
            </div>
            <h1 className="text-2xl font-display font-semibold mb-2 text-card-foreground">
              {isPromo ? "Access Code Accepted" : "Payment Successful!"}
            </h1>
            <p className="text-slate-500 text-sm">Create your account to access the Navigator.</p>
            {isPromo && activePromoCode && (
              <p className="mt-2 text-xs font-mono bg-primary/10 border border-primary/20 rounded-lg px-3 py-1.5 inline-block tracking-widest text-primary">
                {activePromoCode}
              </p>
            )}
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm text-center">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                required
                placeholder="Jane Smith"
                value={name}
                onChange={e => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="jane@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                placeholder="At least 8 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <Button type="submit" className="w-full mt-6" isLoading={isPending}>
              Create Account & Enter
            </Button>

            {isPromo && (
              <button
                type="button"
                onClick={() => { setPendingCode(null); setCodeInput(""); setError(""); }}
                className="w-full text-xs text-slate-400 hover:text-slate-600 text-center transition-colors"
              >
                Use a different code
              </button>
            )}
          </form>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
