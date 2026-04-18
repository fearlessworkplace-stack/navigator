import { useEffect, useState } from "react";
import { Link } from "wouter";
import { PatternCard } from "@/components/PatternCard";
import { Button } from "@/components/ui/button";
import { Loader2, ClipboardList, ChevronRight, Clock, BarChart3, Network, Target, Brain, Heart, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";

interface SavedResult {
  id: number;
  totalMatched: number;
  createdAt: string;
  topPatterns: Array<{ id: number; name: string; slug: string; bucket: string }>;
}

interface PsiResult {
  id: number;
  networkingScore: string;
  interpersonalScore: string;
  socialAcutenessScore: string;
  apparentSincerityScore: string;
  overallScore: string;
  createdAt: string;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function getLabel(score: number): { label: string; color: string } {
  if (score >= 3.5) return { label: "Advanced", color: "text-emerald-700" };
  if (score >= 2.5) return { label: "Capable", color: "text-blue-700" };
  if (score >= 1.5) return { label: "Building", color: "text-amber-700" };
  return { label: "Developing", color: "text-rose-700" };
}

const PSI_DIMENSIONS = [
  { key: "networkingScore", label: "Networking Ability", icon: Network, bar: "bg-emerald-500", bg: "bg-emerald-50", color: "text-emerald-600" },
  { key: "interpersonalScore", label: "Interpersonal Influence", icon: Target, bar: "bg-amber-500", bg: "bg-amber-50", color: "text-amber-600" },
  { key: "socialAcutenessScore", label: "Social Astuteness", icon: Brain, bar: "bg-blue-500", bg: "bg-blue-50", color: "text-blue-600" },
  { key: "apparentSincerityScore", label: "Apparent Sincerity", icon: Heart, bar: "bg-rose-500", bg: "bg-rose-50", color: "text-rose-600" },
] as const;

export default function MyResultsPage() {
  const [results, setResults] = useState<SavedResult[] | null>(null);
  const [psiResults, setPsiResults] = useState<PsiResult[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/assessment/my-results").then(r => r.json()),
      fetch("/api/psi/my-results").then(r => r.json()),
    ])
      .then(([assessData, psiData]) => {
        setResults(assessData);
        setPsiResults(Array.isArray(psiData) ? psiData : []);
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

  const hasBehavior = results && results.length > 0;
  const hasPsi = psiResults && psiResults.length > 0;

  if (!hasBehavior && !hasPsi) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto">
          <ClipboardList className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold">No Results Yet</h1>
        <p className="text-muted-foreground text-lg">
          Take the assessment to identify the behaviors affecting your workplace. Your results will be saved here automatically.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/assessment">
            <Button size="lg">
              Take the Assessment <ChevronRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Link href="/psi-assessment">
            <Button size="lg" variant="outline">
              Take Skills Self-Check <ChevronRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const active = results?.[activeIdx];
  const latestPsi = psiResults?.[0];

  return (
    <div className="space-y-12 py-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-display font-bold mb-2">My Results</h1>
        <p className="text-muted-foreground text-lg">
          Your saved assessments, all in one place.
        </p>
      </motion.div>

      {/* ── Behavior Assessment ── */}
      {hasBehavior && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-display font-semibold">Workplace Behavior Assessment</h2>
              <p className="text-muted-foreground text-sm mt-1">Behaviors flagged across your assessments.</p>
            </div>
            <Link href="/assessment">
              <Button variant="outline" size="sm">
                <RotateCcw className="w-3.5 h-3.5 mr-2" /> Retake Assessment
              </Button>
            </Link>
          </div>

          {results!.length > 1 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {results!.map((r, i) => (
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

          {active && (
            <>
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
            </>
          )}
        </motion.section>
      )}

      {/* ── Skills Self-Check ── */}
      {hasPsi && latestPsi && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-display font-semibold">Political Skills Assessment</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Last taken: {formatDate(latestPsi.createdAt)} at {formatTime(latestPsi.createdAt)}
                {psiResults!.length > 1 && ` · ${psiResults!.length} sessions saved`}
              </p>
            </div>
            <Link href="/psi-assessment">
              <Button variant="outline" size="sm">
                <RotateCcw className="w-3.5 h-3.5 mr-2" /> Retake Self-Check
              </Button>
            </Link>
          </div>

          {/* Overall score banner */}
          <div className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-sm mb-4">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Overall Political Skill</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold text-slate-800">{parseFloat(latestPsi.overallScore).toFixed(1)}</span>
                    <span className="text-slate-400 text-sm">/4.0</span>
                    <span className={`text-sm font-semibold ml-1 ${getLabel(parseFloat(latestPsi.overallScore)).color}`}>
                      {getLabel(parseFloat(latestPsi.overallScore)).label}
                    </span>
                  </div>
                </div>
              </div>
              <div className="h-2 flex-1 min-w-[120px] bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(parseFloat(latestPsi.overallScore) / 4) * 100}%` }}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {PSI_DIMENSIONS.map(({ key, label, icon: Icon, bar, bg, color }) => {
                const score = parseFloat(latestPsi[key]);
                const pct = (score / 4) * 100;
                const interp = getLabel(score);
                return (
                  <div key={key} className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                          <Icon className={`w-4 h-4 ${color}`} />
                        </div>
                        <span className="text-sm font-semibold text-slate-800">{label}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-800">{score.toFixed(1)}</span>
                        <span className="text-slate-400 text-xs">/4</span>
                        <span className={`block text-xs font-medium ${interp.color}`}>{interp.label}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-full ${bar} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {psiResults!.length > 1 && (
            <p className="text-xs text-muted-foreground text-center">
              Showing most recent result. Retake anytime to track your progress over time.
            </p>
          )}
        </motion.section>
      )}

      {/* If only one section has data, show a nudge for the other */}
      {hasBehavior && !hasPsi && (
        <div className="p-6 rounded-2xl border border-dashed border-white/20 text-center space-y-3">
          <BarChart3 className="w-8 h-8 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground text-sm">Haven't taken the Political Skills Assessment yet?</p>
          <Link href="/psi-assessment">
            <Button variant="outline" size="sm">Take Skills Self-Check <ChevronRight className="w-3.5 h-3.5 ml-1" /></Button>
          </Link>
        </div>
      )}

      {!hasBehavior && hasPsi && (
        <div className="p-6 rounded-2xl border border-dashed border-white/20 text-center space-y-3">
          <ClipboardList className="w-8 h-8 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground text-sm">Haven't taken the Workplace Behavior Assessment yet?</p>
          <Link href="/assessment">
            <Button variant="outline" size="sm">Take the Assessment <ChevronRight className="w-3.5 h-3.5 ml-1" /></Button>
          </Link>
        </div>
      )}
    </div>
  );
}
