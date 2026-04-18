import { useState, useEffect } from "react";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, KeyRound } from "lucide-react";

export default function PaymentSuccessPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId && !promoCode) {
      setError("Missing payment verification. Please contact support.");
      return;
    }

    setError("");
    register({
      data: {
        name,
        email,
        password,
        ...(sessionId ? { sessionId } : {}),
        ...(promoCode ? { promoCode } : {}),
      }
    }, {
      onSuccess: (data) => {
        login(data.token);
        setLocation("/dashboard");
      },
      onError: (err) => {
        setError(err.error || "Registration failed");
      }
    });
  };

  const isPromo = !!promoCode && !sessionId;

  if (!sessionId && !promoCode) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-center">
        <p className="text-muted-foreground">Invalid access link. No session or code found.</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 rounded-2xl bg-card border border-white/5 shadow-2xl"
      >
        <div className="text-center mb-8">
          <div className="inline-flex justify-center items-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
            {isPromo ? <KeyRound className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
          </div>
          <h1 className="text-2xl font-display font-semibold mb-2">
            {isPromo ? "Access Code Accepted" : "Payment Successful!"}
          </h1>
          <p className="text-muted-foreground text-sm">Create your account to access the Navigator.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              value={name}
              onChange={e => setName(e.target.value)}
              className="bg-background/50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              required 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-background/50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password" 
              required 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="bg-background/50"
            />
          </div>

          <Button type="submit" className="w-full mt-6" isLoading={isPending}>
            Create Account & Enter
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
