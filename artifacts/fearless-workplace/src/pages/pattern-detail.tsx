import { useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useGetPatterns, useGetPattern } from "@workspace/api-client-react";
import { ArrowLeft, Loader2, Lightbulb, AlertTriangle, FileText, BookMarked } from "lucide-react";
import { track } from "@/lib/track";

export default function PatternDetailPage() {
  const [, params] = useRoute("/library/pattern/:slug");
  const slug = params?.slug;

  // Since API uses ID, we need to map slug to ID first
  const { data: allPatterns, isLoading: isLoadingAll } = useGetPatterns({ search: undefined, letter: undefined, symptomId: undefined });
  
  const patternSummary = allPatterns?.find(p => p.slug === slug);
  const patternId = patternSummary?.id;

  const { data: pattern, isLoading: isLoadingDetail } = useGetPattern(patternId || 0, {
    query: {
      enabled: !!patternId
    }
  });

  useEffect(() => {
    if (pattern) {
      track({ type: "pattern_view", patternId: pattern.id, patternSlug: pattern.slug, patternName: pattern.name });
    }
  }, [pattern?.id]);

  if (isLoadingAll || isLoadingDetail) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>;
  }

  if (!pattern) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Behavior not found</h2>
        <Link href="/library" className="text-primary hover:underline">Return to library</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 animate-in fade-in duration-500">
      <Link href="/library" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-10 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Library
      </Link>

      <header className="mb-12">
        <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-xs font-medium tracking-wide uppercase mb-4 text-white/80">
          {pattern.bucket}
        </span>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-gradient mb-6 leading-tight">
          {pattern.name}
        </h1>
      </header>

      <div className="space-y-12 text-white/90 leading-relaxed">
        
        {/* What It Is */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-white/5">
          <h2 className="text-2xl font-display font-semibold mb-4 flex items-center gap-2">
            <Lightbulb className="text-primary w-6 h-6" /> What It Is
          </h2>
          <p className="text-lg">{pattern.whatItIs}</p>
        </section>

        {/* Why They Do It */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4">Why They Do It</h2>
          <p className="text-muted-foreground">{pattern.whyTheyDoIt}</p>
        </section>

        {/* What It Looks Like */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4">What It Looks Like</h2>
          <ul className="space-y-3">
            {pattern.whatItLooksLike.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Tactics */}
        <div className="my-16 border-y border-white/10 py-12 space-y-12">
          <section>
            <h2 className="text-xl font-bold uppercase tracking-wider text-muted-foreground mb-6 flex items-center gap-2">
               Primary Defense Tactic
            </h2>
            <h3 className="text-2xl font-display font-semibold mb-3 text-white">{pattern.primaryTacticTitle}</h3>
            <p className="mb-6 text-muted-foreground">{pattern.primaryTacticDescription}</p>
            <blockquote className="border-l-4 border-primary pl-6 py-2 my-6 bg-primary/5 rounded-r-xl">
              <p className="text-lg italic font-medium">"{pattern.primaryTacticScript}"</p>
            </blockquote>
          </section>

          <section>
            <h2 className="text-xl font-bold uppercase tracking-wider text-muted-foreground mb-6 flex items-center gap-2">
               Backup Tactic
            </h2>
            <h3 className="text-2xl font-display font-semibold mb-3 text-white">{pattern.backupTacticTitle}</h3>
            <p className="mb-6 text-muted-foreground">{pattern.backupTacticDescription}</p>
            <blockquote className="border-l-4 border-white/30 pl-6 py-2 my-6 bg-white/5 rounded-r-xl">
              <p className="text-lg italic font-medium">"{pattern.backupTacticScript}"</p>
            </blockquote>
          </section>
        </div>

        {/* What to Watch For */}
        <section className="bg-destructive/5 p-6 md:p-8 rounded-3xl border border-destructive/20">
          <h2 className="text-2xl font-display font-semibold mb-4 flex items-center gap-2 text-destructive/90">
            <AlertTriangle className="w-6 h-6" /> What to Watch For
          </h2>
          <p className="text-muted-foreground">{pattern.watchFor}</p>
        </section>

        {/* Documentation */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4 flex items-center gap-2">
            <FileText className="text-primary w-6 h-6" /> Documentation Tips
          </h2>
          <ul className="space-y-3">
            {pattern.documentationTips.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-white/40 shrink-0" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Related */}
        {pattern.relatedPatterns && pattern.relatedPatterns.length > 0 && (
          <section className="pt-12 mt-12 border-t border-white/5">
            <h2 className="text-xl font-display font-semibold mb-6">Related Behaviors</h2>
            <div className="flex flex-wrap gap-3">
              {pattern.relatedPatterns.map(rp => (
                <Link 
                  key={rp.id} 
                  href={`/library/pattern/${rp.slug}`}
                  className="px-4 py-2 bg-card border border-white/5 rounded-xl text-sm font-medium hover:bg-white/5 hover:border-white/20 transition-all"
                >
                  {rp.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* References */}
        {pattern.references && pattern.references.length > 0 && (
          <section className="pt-12 mt-12 border-t border-white/5">
            <h2 className="text-xl font-display font-semibold mb-6 flex items-center gap-2">
              <BookMarked className="text-primary w-5 h-5" /> Research References
            </h2>
            <ol className="space-y-3 list-none">
              {pattern.references.map((ref, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                  <span className="mt-0.5 text-xs font-mono text-primary/70 shrink-0 w-5 text-right">{i + 1}.</span>
                  <span>{ref}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

      </div>
    </div>
  );
}
