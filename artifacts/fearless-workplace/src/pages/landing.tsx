import { useCreateCheckout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Shield, ArrowRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Redirect } from "wouter";

export default function LandingPage() {
  const { mutate: createCheckout, isPending } = useCreateCheckout();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  const handlePurchase = () => {
    createCheckout(undefined, {
      onSuccess: (data) => {
        window.location.href = data.url;
      }
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl space-y-8"
      >
        <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-full mb-4">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        
        <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-gradient">
          Navigate workplace toxicity with confidence.
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          A comprehensive pattern library and assessment tool designed to help you identify, document, and gracefully handle difficult workplace behaviors before they drain you.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
          <Button 
            size="lg" 
            className="w-full sm:w-auto h-14 px-8 text-base bg-white text-black hover:bg-white/90"
            onClick={handlePurchase}
            isLoading={isPending}
          >
            Purchase Access ($49) <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>

        <div className="pt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left max-w-4xl mx-auto">
          {[
            "80+ Behavior Patterns documented",
            "Actionable scripts & tactics",
            "15-point diagnostic assessment"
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
