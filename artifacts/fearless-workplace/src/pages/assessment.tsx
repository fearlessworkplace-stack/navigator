import { useState, useEffect, useRef } from "react";
import { useGetAssessmentQuestions, useSubmitAssessment, type AssessmentAnswerValue } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { PatternCard } from "@/components/PatternCard";
import { Loader2, ArrowLeft, RotateCcw, BookmarkCheck, ChevronRight, Flag } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { track } from "@/lib/track";

const BATCH_SIZE = 8;

type CheckpointState = { batchIndex: number; answeredSoFar: Record<number, AssessmentAnswerValue> };

export default function AssessmentPage() {
  const { user } = useAuth();
  const { data: questions, isLoading: isLoadingQuestions } = useGetAssessmentQuestions();
  const { mutate: submit, isPending: isSubmitting, data: results } = useSubmitAssessment();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AssessmentAnswerValue>>({});
  const [checkpoint, setCheckpoint] = useState<CheckpointState | null>(null);
  const startTracked = useRef(false);

  useEffect(() => {
    if (questions && questions.length > 0 && !startTracked.current) {
      startTracked.current = true;
      track({ type: "assessment_start" });
    }
  }, [questions]);

  useEffect(() => {
    if (results) {
      track({ type: "assessment_complete", metadata: { totalMatched: results.totalMatched } });
    }
  }, [results]);

  if (isLoadingQuestions) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>;
  }

  if (!questions || questions.length === 0) {
    return <div className="text-center py-20 text-muted-foreground">No questions found.</div>;
  }

  const totalBatches = Math.ceil(questions.length / BATCH_SIZE);
  const currentBatch = Math.floor(currentIndex / BATCH_SIZE);
  const batchStart = currentBatch * BATCH_SIZE;
  const batchEnd = Math.min(batchStart + BATCH_SIZE, questions.length);
  const indexWithinBatch = currentIndex - batchStart;
  const isLastBatch = currentBatch === totalBatches - 1;
  const isLastQuestionInBatch = currentIndex === batchEnd - 1;

  const doSubmit = (answersToSubmit: Record<number, AssessmentAnswerValue>) => {
    const formattedAnswers = Object.entries(answersToSubmit).map(([id, val]) => ({
      questionId: parseInt(id),
      value: val
    }));
    submit({ data: { answers: formattedAnswers } });
  };

  const handleAnswer = (value: AssessmentAnswerValue) => {
    const currentQ = questions[currentIndex];
    const newAnswers = { ...answers, [currentQ.id]: value };
    setAnswers(newAnswers);

    if (isLastQuestionInBatch) {
      if (isLastBatch) {
        doSubmit(newAnswers);
      } else {
        setCheckpoint({ batchIndex: currentBatch, answeredSoFar: newAnswers });
      }
    } else {
      setCurrentIndex(curr => curr + 1);
    }
  };

  const handleContinue = () => {
    if (!checkpoint) return;
    setCheckpoint(null);
    setCurrentIndex(batchEnd);
  };

  const handleSeeResultsSoFar = () => {
    if (!checkpoint) return;
    setCheckpoint(null);
    doSubmit(checkpoint.answeredSoFar);
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIndex(0);
    setCheckpoint(null);
  };

  // Overall progress bar (across all questions answered so far, not current position)
  const answeredCount = Object.keys(answers).length;
  const overallProgress = (answeredCount / questions.length) * 100;

  // Checkpoint screen
  if (checkpoint !== null && !results) {
    const completedBatch = checkpoint.batchIndex + 1;
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </Link>

        <div className="mb-10">
          <div className="flex justify-between text-xs font-medium text-muted-foreground mb-3">
            <span>Part {completedBatch} of {totalBatches} complete</span>
            <span>{Math.round(overallProgress)}% done</span>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: `${((completedBatch - 1) / totalBatches) * 100}%` }}
              animate={{ width: `${overallProgress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-white/10 rounded-3xl p-8 md:p-12 shadow-xl text-center space-y-6"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-2">
            <Flag className="w-7 h-7" />
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-display font-semibold mb-3">
              Part {completedBatch} done — {batchEnd} of {questions.length} questions answered
            </h2>
            <p className="text-muted-foreground">
              {isSubmitting
                ? "Analyzing…"
                : `You have ${questions.length - batchEnd} questions left. Want to see your results now, or keep going for a more complete picture?`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button
              variant="outline"
              size="lg"
              className="h-14 px-8 bg-white/5 border-white/10 hover:bg-white/10"
              onClick={handleSeeResultsSoFar}
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              See results so far
            </Button>
            <Button
              size="lg"
              className="h-14 px-8"
              onClick={handleContinue}
              disabled={isSubmitting}
            >
              Keep going — Part {completedBatch + 1}
              <ChevronRight className="ml-2 w-4 h-4" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground pt-2">
            Answering more questions gives a more accurate match.
          </p>
        </motion.div>
      </div>
    );
  }

  // Results screen
  if (results) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 py-8 animate-in fade-in duration-500">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-display font-bold mb-4 text-gradient">Your Results</h1>
          <p className="text-muted-foreground text-lg">
            {results.totalMatched > 10
              ? `Your answers flagged ${results.totalMatched} behaviors. Here are the top ${results.topPatterns.length} most strongly matched.`
              : results.totalMatched > 0
              ? `Based on your answers, ${results.totalMatched === results.topPatterns.length ? "these are" : `here are the top ${results.topPatterns.length} of ${results.totalMatched}`} the behaviors most likely affecting your workplace.`
              : "Based on your answers, these are the behaviors most likely affecting your workplace."
            }
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.topPatterns.map(pattern => (
            <PatternCard key={pattern.id} pattern={pattern} />
          ))}
        </div>

        {results.topPatterns.length === 0 && (
          <div className="text-center py-12 p-8 border border-white/10 rounded-2xl bg-white/5">
            <p className="text-muted-foreground">No behaviors were strongly matched. Try answering "Sometimes" where things occasionally apply.</p>
          </div>
        )}

        {user && results && results.topPatterns.length > 0 && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground bg-white/5 border border-white/10 rounded-2xl py-3 px-5">
            <BookmarkCheck className="w-4 h-4 text-primary flex-shrink-0" />
            Results saved to your profile.{" "}
            <Link href="/my-results" className="text-primary underline underline-offset-4 hover:text-primary/80">
              View all past results
            </Link>
          </div>
        )}

        <div className="flex justify-center pt-4 gap-4 flex-wrap">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-2" /> Retake Assessment
          </Button>
          <Link href="/my-results">
            <Button variant="outline">My Saved Results</Button>
          </Link>
          <Link href="/library">
            <Button>Browse Full Library</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Question screen
  const currentQuestion = questions[currentIndex];
  const batchProgress = ((indexWithinBatch) / BATCH_SIZE) * 100;

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>

      <div className="mb-12 space-y-3">
        <div className="flex justify-between text-xs font-medium text-muted-foreground">
          <span>Part {currentBatch + 1} of {totalBatches} — Question {indexWithinBatch + 1} of {BATCH_SIZE}</span>
          <span>{Math.round(overallProgress)}% overall</span>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${batchProgress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <div className="flex gap-1.5 mt-1">
          {Array.from({ length: totalBatches }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                i < currentBatch ? "bg-primary" : i === currentBatch ? "bg-primary/40" : "bg-white/10"
              }`}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="bg-card border border-white/10 rounded-3xl p-8 md:p-12 shadow-xl"
        >
          {isSubmitting ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
              <h2 className="text-xl font-display font-medium">Analyzing responses...</h2>
            </div>
          ) : (
            <>
              <h2 className="text-2xl md:text-3xl font-display font-medium leading-tight mb-10 text-center">
                {currentQuestion.text}
              </h2>

              <div className="grid grid-cols-1 gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-16 text-lg justify-start px-6 bg-white/5 border-white/10 hover:bg-white/10"
                  onClick={() => handleAnswer("yes")}
                >
                  Yes, often
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-16 text-lg justify-start px-6 bg-white/5 border-white/10 hover:bg-white/10"
                  onClick={() => handleAnswer("sometimes")}
                >
                  Sometimes
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-16 text-lg justify-start px-6 bg-white/5 border-white/10 hover:bg-white/10"
                  onClick={() => handleAnswer("no")}
                >
                  No, rarely or never
                </Button>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
