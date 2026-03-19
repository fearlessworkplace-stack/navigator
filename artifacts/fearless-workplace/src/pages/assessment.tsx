import { useState, useEffect, useRef } from "react";
import { useGetAssessmentQuestions, useSubmitAssessment, type AssessmentAnswerValue } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { PatternCard } from "@/components/PatternCard";
import { Loader2, ArrowLeft, RotateCcw, BookmarkCheck } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { track } from "@/lib/track";

export default function AssessmentPage() {
  const { user } = useAuth();
  const { data: questions, isLoading: isLoadingQuestions } = useGetAssessmentQuestions();
  const { mutate: submit, isPending: isSubmitting, data: results } = useSubmitAssessment();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AssessmentAnswerValue>>({});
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

  const handleAnswer = (value: AssessmentAnswerValue) => {
    const currentQ = questions[currentIndex];
    const newAnswers = { ...answers, [currentQ.id]: value };
    setAnswers(newAnswers);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(curr => curr + 1);
    } else {
      // Finished
      const formattedAnswers = Object.entries(newAnswers).map(([id, val]) => ({
        questionId: parseInt(id),
        value: val
      }));
      submit({ data: { answers: formattedAnswers } });
    }
  };

  const progress = ((currentIndex) / questions.length) * 100;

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
          <Button variant="outline" onClick={() => { setAnswers({}); setCurrentIndex(0); }}>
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

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto py-12">
      <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>

      <div className="mb-12">
        <div className="flex justify-between text-xs font-medium text-muted-foreground mb-3">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% completed</span>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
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
