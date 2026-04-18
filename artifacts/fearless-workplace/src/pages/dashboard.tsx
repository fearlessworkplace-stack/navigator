import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { ClipboardList, BookOpen, ChevronRight, History, Network, BarChart3 } from "lucide-react";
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

  const actionCard = "group cursor-pointer h-full p-7 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/40 transition-all";
  const iconWrap = "w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors";

  return (
    <div className="space-y-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-display font-bold mb-2">Hello, {user?.name?.split(' ')[0] || 'there'}.</h1>
        <p className="text-lg text-muted-foreground">What would you like to do today?</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Diagnose</p>
        <div className="grid md:grid-cols-2 gap-5">
          <Link href="/assessment">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={actionCard}>
              <div className={iconWrap}>
                <ClipboardList className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-display font-semibold mb-2 text-slate-800">Take the Assessment</h2>
              <p className="text-slate-500 text-sm mb-6">
                Answer 32 questions to identify the specific toxic behaviors affecting your workplace.
              </p>
              <div className="flex items-center text-sm font-medium text-primary">
                Start Assessment <ChevronRight className="ml-1 w-4 h-4" />
              </div>
            </motion.div>
          </Link>

          <Link href="/library">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={actionCard}>
              <div className={iconWrap}>
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-display font-semibold mb-2 text-slate-800">Browse the Library</h2>
              <p className="text-slate-500 text-sm mb-6">
                Explore all 137 documented behaviors, actionable scripts, and defense strategies.
              </p>
              <div className="flex items-center text-sm font-medium text-primary">
                Open Library <ChevronRight className="ml-1 w-4 h-4" />
              </div>
            </motion.div>
          </Link>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Develop</p>
        <div className="grid md:grid-cols-2 gap-5">
          <Link href="/skill-builder">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={actionCard}>
              <div className={iconWrap}>
                <Network className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-display font-semibold mb-2 text-slate-800">Political Skill Builder</h2>
              <p className="text-slate-500 text-sm mb-6">
                Browse 33 skills across 4 dimensions based on the Ferris political skill model.
              </p>
              <div className="flex items-center text-sm font-medium text-primary">
                Explore Skills <ChevronRight className="ml-1 w-4 h-4" />
              </div>
            </motion.div>
          </Link>

          <Link href="/psi-assessment">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={actionCard}>
              <div className={iconWrap}>
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-display font-semibold mb-2 text-slate-800">Political Skills Assessment</h2>
              <p className="text-slate-500 text-sm mb-6">
                Rate yourself on 18 statements to get your score across all four political skill dimensions.
              </p>
              <div className="flex items-center text-sm font-medium text-primary">
                Take Assessment <ChevronRight className="ml-1 w-4 h-4" />
              </div>
            </motion.div>
          </Link>
        </div>
      </motion.div>

      {lastResult && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Link href="/my-results">
            <div className="group cursor-pointer p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/40 transition-all">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                    <History className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-display font-semibold mb-0.5 text-slate-800">Your Last Assessment Results</h2>
                    <p className="text-sm text-slate-500">
                      {lastResult.totalMatched} behavior{lastResult.totalMatched !== 1 ? "s" : ""} flagged — top {lastResult.topPatterns.length} shown
                    </p>
                  </div>
                </div>
                <div className="flex items-center text-sm font-medium text-primary mt-1">
                  Review Results <ChevronRight className="ml-1 w-4 h-4" />
                </div>
              </div>
              {lastResult.topPatterns.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {lastResult.topPatterns.slice(0, 5).map(p => (
                    <span key={p.id} className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                      {p.name}
                    </span>
                  ))}
                  {lastResult.topPatterns.length > 5 && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-500 border border-slate-200">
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
