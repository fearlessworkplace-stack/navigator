import { useEffect, useState } from "react";
import { Link } from "wouter";
import { PatternCard } from "@/components/PatternCard";
import { Button } from "@/components/ui/button";
import { Loader2, ClipboardList, ChevronRight, Clock } from "lucide-react";
import { motion } from "framer-motion";

interface SavedResult {
  id: number;
  totalMatched: number;
  createdAt: string;
  topPatterns: Array<{ id: number; name: string; slug: string; bucket: string }>;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function MyResultsPage() {
  const [results, setResults] = useState<SavedResult[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    fetch("/api/assessment/my-results")
      .then(r => r.json())
      .then(data => {
        setResults(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load your results.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto">
          <ClipboardList className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold">No Results Yet</h1>
        <p className="text-muted-foreground text-lg">
          Take the assessment to identify the behaviors affecting your workplace. Your results will be saved here automatically.
        </p>
        <Link href="/assessment">
          <Button size="lg">
            Take the Assessment <ChevronRight className="ml-2 w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  const active = results[activeIdx];

  return (
    <div className="space-y-8 py-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-display font-bold mb-2">My Assessment Results</h1>
            <p className="text-muted-foreground text-lg">
              Your top matched behaviors, saved from each assessment.
            </p>
          </div>
          <Link href="/assessment">
            <Button variant="outline">
              <ClipboardList className="w-4 h-4 mr-2" /> Retake Assessment
            </Button>
          </Link>
        </div>

        {results.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-8">
            {results.map((r, i) => (
              <button
                key={r.id}
                onClick={() => setActiveIdx(i)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  i === activeIdx
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-white/5 border-white/10 text-muted-foreground hover:border-white/20"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {i === 0 ? "Latest" : formatDate(r.createdAt)}
              </button>
            ))}
          </div>
        )}

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-6 flex flex-wrap gap-4 items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Taken on</p>
            <p className="font-semibold">{formatDate(active.createdAt)} at {formatTime(active.createdAt)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total behaviors flagged</p>
            <p className="font-semibold">{active.totalMatched}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Top matches shown</p>
            <p className="font-semibold">{active.topPatterns.length}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {active.topPatterns.map(pattern => (
            <PatternCard key={pattern.id} pattern={pattern} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
