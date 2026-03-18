import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { ClipboardList, BookOpen, ChevronRight, History } from "lucide-react";
import { motion } from "framer-motion";

interface SavedResult {
  id: number;
  totalMatched: number;
  createdAt: string;
  topPatterns: Array<{ id: number; name: string; slug: string; bucket: string }>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [lastResult, setLastResult] = useState<SavedResult | null>(null);

  useEffect(() => {
    fetch("/api/assessment/my-results")
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setLastResult(data[0]);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-8 py-8">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-display font-bold mb-2">Hello, {user?.name?.split(' ')[0] || 'there'}.</h1>
        <p className="text-lg text-muted-foreground">What would you like to do today?</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <Link href="/assessment">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group cursor-pointer h-full p-8 rounded-3xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 hover:border-primary/40 transition-colors"
          >
            <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary/30 transition-colors">
              <ClipboardList className="w-7 h-7 text-primary transition-colors" />
            </div>
            <h2 className="text-2xl font-display font-semibold mb-3">Take the Assessment</h2>
            <p className="text-muted-foreground mb-8">
              Answer 24 questions to identify the specific toxic behaviors affecting your workplace.
            </p>
            <div className="flex items-center text-sm font-medium text-primary transition-colors">
              Start Assessment <ChevronRight className="ml-1 w-4 h-4" />
            </div>
          </motion.div>
        </Link>

        <Link href="/library">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group cursor-pointer h-full p-8 rounded-3xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 hover:border-primary/40 transition-colors"
          >
            <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary/30 transition-colors">
              <BookOpen className="w-7 h-7 text-primary transition-colors" />
            </div>
            <h2 className="text-2xl font-display font-semibold mb-3">Browse the Library</h2>
            <p className="text-muted-foreground mb-8">
              Explore all 95 documented behaviors, actionable scripts, and defense strategies.
            </p>
            <div className="flex items-center text-sm font-medium text-primary transition-colors">
              Open Library <ChevronRight className="ml-1 w-4 h-4" />
            </div>
          </motion.div>
        </Link>
      </div>

      {lastResult && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Link href="/my-results">
            <div className="group cursor-pointer p-6 rounded-3xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 hover:border-primary/40 transition-colors">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary/30 transition-colors">
                    <History className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-semibold mb-0.5">Your Last Assessment Results</h2>
                    <p className="text-sm text-muted-foreground">
                      {lastResult.totalMatched} behavior{lastResult.totalMatched !== 1 ? "s" : ""} flagged — top {lastResult.topPatterns.length} shown
                    </p>
                  </div>
                </div>
                <div className="flex items-center text-sm font-medium text-primary transition-colors mt-1">
                  Review Results <ChevronRight className="ml-1 w-4 h-4" />
                </div>
              </div>
              {lastResult.topPatterns.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {lastResult.topPatterns.slice(0, 5).map(p => (
                    <span key={p.id} className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-foreground border border-white/10">
                      {p.name}
                    </span>
                  ))}
                  {lastResult.topPatterns.length > 5 && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-muted-foreground border border-white/10">
                      +{lastResult.topPatterns.length - 5} more
                    </span>
                  )}
                </div>
              )}
            </div>
          </Link>
        </motion.div>
      )}
    </div>
  );
}
