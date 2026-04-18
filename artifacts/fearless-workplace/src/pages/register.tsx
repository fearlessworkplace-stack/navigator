import { useState } from "react";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation, Redirect } from "wouter";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [error, setError] = useState("");

  const { login, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { mutate: register, isPending } = useRegisterUser();

  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    register({ data: { name, email, password, sessionId: "", promoCode: promoCode.trim().toUpperCase() } }, {
      onSuccess: (data) => {
        login(data.token);
        setLocation("/dashboard");
      },
      onError: (err: any) => {
        setError(err.data?.error || err.message || "Registration failed. Please check your access code and try again.");
      }
    });
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 rounded-2xl bg-card border border-border shadow-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-2xl font-display font-semibold mb-2 text-card-foreground">Create your account</h1>
          <p className="text-slate-500 text-sm">Enter your access code to get started.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm text-center">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-700">Full Name</Label>
            <Input
              id="name"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400"
              placeholder="Jane Smith"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-700">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400"
              placeholder="jane@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-700">Password</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400"
              placeholder="At least 8 characters"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="promoCode" className="text-slate-700">Access Code</Label>
            <Input
              id="promoCode"
              value={promoCode}
              onChange={e => setPromoCode(e.target.value)}
              className="bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 uppercase"
              placeholder="Enter your access code"
              required
            />
            <p className="text-xs text-slate-400">Have a purchase receipt? Your code is in the confirmation email.</p>
          </div>

          <Button type="submit" className="w-full mt-6" isLoading={isPending}>
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">Log in</Link>
        </p>
      </motion.div>
    </div>
  );
}
