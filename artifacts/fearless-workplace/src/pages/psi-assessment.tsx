import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, RotateCcw, Network, Target, Brain, Heart, BookOpen, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

const QUESTIONS = [
  { id: 1, text: "I actively invest time and energy into building connections with colleagues across the organization.", subscale: "networking" as const },
  { id: 2, text: "I make it a priority to develop relationships with people who hold influence at work.", subscale: "networking" as const },
  { id: 3, text: "I have built a solid professional network I can draw on when I need to get things done.", subscale: "networking" as const },
  { id: 4, text: "I know many key people at work and would describe myself as well-connected.", subscale: "networking" as const },
  { id: 5, text: "I regularly set aside time to meet and build new professional connections at work.", subscale: "networking" as const },
  { id: 6, text: "I am good at using my network to create momentum and make things happen.", subscale: "networking" as const },
  { id: 7, text: "I have a natural ability to help people feel at ease and comfortable around me.", subscale: "interpersonal" as const },
  { id: 8, text: "I find it easy to communicate clearly and connect with a wide range of people.", subscale: "interpersonal" as const },
  { id: 9, text: "Building genuine rapport with new people tends to come naturally to me.", subscale: "interpersonal" as const },
  { id: 10, text: "I am good at getting people to warm up to me and feel positively toward me.", subscale: "interpersonal" as const },
  { id: 11, text: "I have a strong ability to read people and understand what motivates them.", subscale: "astuteness" as const },
  { id: 12, text: "I quickly notice when someone has an ulterior motive or a hidden agenda.", subscale: "astuteness" as const },
  { id: 13, text: "I have a natural sense of how to position myself and come across well in any situation.", subscale: "astuteness" as const },
  { id: 14, text: "I pay close attention to facial expressions and nonverbal cues when interacting with others.", subscale: "astuteness" as const },
  { id: 15, text: "I seem to instinctively know what to say or do to bring people around to my perspective.", subscale: "astuteness" as const },
  { id: 16, text: "When working with others, I make a consistent effort to come across as genuine and authentic.", subscale: "sincerity" as const },
  { id: 17, text: "It matters deeply to me that the people I work with perceive me as sincere.", subscale: "sincerity" as const },
  { id: 18, text: "I make a point of showing real interest in the people I work alongside.", subscale: "sincerity" as const },
];

const SCALE_LABELS = [
  { value: 0, label: "Strongly Disagree" },
  { value: 1, label: "Disagree" },
  { value: 2, label: "Neutral" },
  { value: 3, label: "Agree" },
  { value: 4, label: "Strongly Agree" },
];

const DIMENSIONS = {
  networking: {
    label: "Networking Ability",
    description: "Building and leveraging a broad network of professional relationships.",
    icon: Network,
    color: "text-emerald-600",
    bgLight: "bg-emerald-50",
    bar: "bg-emerald-500",
    ids: [1, 2, 3, 4, 5, 6],
    builderKey: "Networking Ability",
  },
  interpersonal: {
    label: "Interpersonal Influence",
    description: "Moving people through warmth, communication, and personal rapport.",
    icon: Target,
    color: "text-amber-600",
    bgLight: "bg-amber-50",
    bar: "bg-amber-500",
    ids: [7, 8, 9, 10],
    builderKey: "Interpersonal Influence",
  },
  astuteness: {
    label: "Social Astuteness",
    description: "Reading people, sensing subtext, and knowing how to position yourself.",
    icon: Brain,
    color: "text-blue-600",
    bgLight: "bg-blue-50",
    bar: "bg-blue-500",
    ids: [11, 12, 13, 14, 15],
    builderKey: "Social Astuteness",
  },
  sincerity: {
    label: "Apparent Sincerity",
    description: "Being seen as genuine, consistent, and trustworthy by those around you.",
    icon: Heart,
    color: "text-rose-600",
    bgLight: "bg-rose-50",
    bar: "bg-rose-500",
    ids: [16, 17, 18],
    builderKey: "Apparent Sincerity",
  },
};

type Subscale = keyof typeof DIMENSIONS;

function getLabel(score: number): { label: string; color: string } {
  if (score >= 3.5) return { label: "Advanced", color: "text-emerald-700" };
  if (score >= 2.5) return { label: "Capable", color: "text-blue-700" };
  if (score >= 1.5) return { label: "Building", color: "text-amber-700" };
  return { label: "Developing", color: "text-rose-700" };
}

function calcScores(answers: Record<number, number>) {
  const mean = (ids: number[]) => {
    const vals = ids.map(id => answers[id] ?? 0);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  const networking = mean(DIMENSIONS.networking.ids);
  const interpersonal = mean(DIMENSIONS.interpersonal.ids);
  const astuteness = mean(DIMENSIONS.astuteness.ids);
  const sincerity = mean(DIMENSIONS.sincerity.ids);
  const overall = mean(QUESTIONS.map(q => q.id));
  return { networking, interpersonal, astuteness, sincerity, overall };
}

export default function PsiAssessmentPage() {
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [results, setResults] = useState<ReturnType<typeof calcScores> | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [lastTaken, setLastTaken] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/psi/my-results")
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const d = new Date(data[0].createdAt || data[0].created_at);
          setLastTaken(d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }));
        }
      })
      .catch(() => {});
  }, []);

  const currentQ = QUESTIONS[currentIndex];
  const progress = (currentIndex / QUESTIONS.length) * 100;
  const isLast = currentIndex === QUESTIONS.length - 1;

  const handleAnswer = (value: number) => {
    const newAnswers = { ...answers, [currentQ.id]: value };
    setAnswers(newAnswers);
    if (isLast) {
      const scores = calcScores(newAnswers);
      setResults(scores);
      saveResults(scores, newAnswers);
    } else {
      setTimeout(() => setCurrentIndex(i => i + 1), 150);
    }
  };

  const saveResults = async (scores: ReturnType<typeof calcScores>, ans: Record<number, number>) => {
    setSaving(true);
    setSaveError(false);
    try {
      const res = await fetch("/api/psi/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: ans,
          networkingScore: scores.networking,
          interpersonalScore: scores.interpersonal,
          socialAcutenessScore: scores.astuteness,
          apparentSincerityScore: scores.sincerity,
          overallScore: scores.overall,
        }),
      });
      if (res.ok) {
        setSaved(true);
      } else {
        setSaveError(true);
      }
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const restart = () => {
    setCurrentIndex(0);
    setAnswers({});
    setResults(null);
    setSaved(false);
  };

  if (results) {
    const scores = [
      { key: "networking" as Subscale, score: results.networking },
      { key: "interpersonal" as Subscale, score: results.interpersonal },
      { key: "astuteness" as Subscale, score: results.astuteness },
      { key: "sincerity" as Subscale, score: results.sincerity },
    ].sort((a, b) => b.score - a.score);

    const strongest = scores[0];
    const weakest = scores[scores.length - 1];

    return (
      <div className="max-w-2xl mx-auto py-8 space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            <h1 className="text-3xl font-display font-bold">Your Political Skills Profile</h1>
          </div>
          <p className="text-muted-foreground mb-2">
            Overall score: <span className="font-semibold text-foreground">{results.overall.toFixed(1)} / 4.0</span>
            {" "}— <span className={getLabel(results.overall).color + " font-medium"}>{getLabel(results.overall).label}</span>
          </p>
          {saved && <p className="text-sm text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Results saved to your account.</p>}
          {saving && <p className="text-sm text-muted-foreground">Saving…</p>}
          {saveError && <p className="text-sm text-rose-600">Could not save results — please check your connection.</p>}
        </motion.div>

        <div className="space-y-4">
          {scores.map(({ key, score }, i) => {
            const dim = DIMENSIONS[key];
            const Icon = dim.icon;
            const interp = getLabel(score);
            const pct = (score / 4) * 100;
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${dim.bgLight} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${dim.color}`} />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-slate-800">{dim.label}</h3>
                      <p className="text-xs text-slate-500">{dim.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-slate-800">{score.toFixed(1)}</span>
                    <span className="text-slate-400 text-sm">/4</span>
                    <p className={`text-xs font-medium mt-0.5 ${interp.color}`}>{interp.label}</p>
                  </div>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${dim.bar} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ delay: i * 0.1 + 0.3, duration: 0.6, ease: "easeOut" }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
        >
          <div>
            <h3 className="font-display font-semibold text-slate-800 mb-1">Your strongest dimension</h3>
            <p className="text-slate-600 text-sm">
              <span className="font-medium text-slate-800">{DIMENSIONS[strongest.key].label}</span> — this is where you naturally operate with the most skill. Build on it.
            </p>
          </div>
          <div>
            <h3 className="font-display font-semibold text-slate-800 mb-1">Your biggest opportunity</h3>
            <p className="text-slate-600 text-sm">
              <span className="font-medium text-slate-800">{DIMENSIONS[weakest.key].label}</span> — this is where focused practice will have the most impact.
            </p>
          </div>
          <Link href={`/skill-builder?dimension=${encodeURIComponent(DIMENSIONS[weakest.key].builderKey)}`}>
            <Button variant="outline" className="w-full mt-2 border-slate-300 text-slate-700 hover:bg-slate-50">
              <BookOpen className="w-4 h-4 mr-2" />
              Explore {DIMENSIONS[weakest.key].label} skills
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </motion.div>

        <div className="flex gap-3">
          <Button onClick={restart} variant="ghost" className="text-muted-foreground hover:text-foreground">
            <RotateCcw className="w-4 h-4 mr-2" /> Retake Assessment
          </Button>
          <Link href="/skill-builder">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              Open Skill Builder <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Political Skills Assessment</h1>
        <p className="text-muted-foreground">
          Rate yourself honestly on each statement. There are no right or wrong answers — 18 questions, about 3 minutes.
        </p>
        {lastTaken && (
          <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Last completed: {lastTaken}
          </p>
        )}
      </motion.div>

      <div className="mb-6">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>Question {currentIndex + 1} of {QUESTIONS.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeOut" }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 mb-6"
        >
          <div className="mb-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {DIMENSIONS[currentQ.subscale].label}
            </span>
          </div>
          <p className="text-xl font-display font-semibold text-slate-800 leading-relaxed mb-8">
            {currentQ.text}
          </p>

          <div className="grid grid-cols-5 gap-2">
            {SCALE_LABELS.map(({ value, label }) => {
              const selected = answers[currentQ.id] === value;
              return (
                <button
                  key={value}
                  onClick={() => handleAnswer(value)}
                  className={`
                    flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all cursor-pointer
                    ${selected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-slate-200 hover:border-primary/40 hover:bg-slate-50 text-slate-600"
                    }
                  `}
                >
                  <span className="text-lg font-bold">{value}</span>
                  <span className="text-[10px] font-medium text-center leading-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-xs text-muted-foreground">
        Click any number to answer and advance automatically
      </p>
    </div>
  );
}
