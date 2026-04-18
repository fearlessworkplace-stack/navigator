import { useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useGetPatterns, useGetPattern } from "@workspace/api-client-react";
import { ArrowLeft, Loader2, Lightbulb, AlertTriangle, FileText, BookMarked, MessageSquare, TrendingUp } from "lucide-react";
import { track } from "@/lib/track";

export default function PatternDetailPage() {
  const [, params] = useRoute("/library/pattern/:slug");
  const slug = params?.slug;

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
        <span className="inline-block px-3 py-1 bg-white/15 rounded-full text-xs font-medium tracking-wide uppercase mb-4 text-white/90">
          {pattern.bucket}
        </span>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-gradient mb-6 leading-tight">
          {pattern.name}
        </h1>
      </header>

      <div className="space-y-12 leading-relaxed">
        
        {/* What It Is */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm">
          <h2 className="text-2xl font-display font-semibold mb-4 flex items-center gap-2 text-card-foreground">
            <Lightbulb className="text-primary w-6 h-6" /> What It Is
          </h2>
          <p className="text-lg text-slate-600">{pattern.whatItIs}</p>
        </section>

        {/* Why They Do It */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4 text-foreground">Why They Do It</h2>
          <p className="text-muted-foreground">{pattern.whyTheyDoIt}</p>
        </section>

        {/* What It Looks Like */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4 text-foreground">What It Looks Like</h2>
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
            <h3 className="text-2xl font-display font-semibold mb-3 text-foreground">{pattern.primaryTacticTitle}</h3>
            <p className="mb-6 text-muted-foreground">{pattern.primaryTacticDescription}</p>
            <blockquote className="border-l-4 border-primary pl-6 py-2 my-6 bg-primary/5 rounded-r-xl">
              <p className="text-lg italic font-medium text-foreground">"{pattern.primaryTacticScript}"</p>
            </blockquote>
          </section>

          <section>
            <h2 className="text-xl font-bold uppercase tracking-wider text-muted-foreground mb-6 flex items-center gap-2">
               Backup Tactic
            </h2>
            <h3 className="text-2xl font-display font-semibold mb-3 text-foreground">{pattern.backupTacticTitle}</h3>
            <p className="mb-6 text-muted-foreground">{pattern.backupTacticDescription}</p>
            <blockquote className="border-l-4 border-white/30 pl-6 py-2 my-6 bg-white/5 rounded-r-xl">
              <p className="text-lg italic font-medium text-foreground">"{pattern.backupTacticScript}"</p>
            </blockquote>
          </section>
        </div>

        {/* What to Say */}
        {pattern.examplePhrasing && pattern.examplePhrasing.length > 0 && (
          <section className="bg-primary/5 p-6 md:p-8 rounded-3xl border border-primary/20">
            <h2 className="text-2xl font-display font-semibold mb-6 flex items-center gap-2 text-foreground">
              <MessageSquare className="text-primary w-6 h-6" /> What to Say
            </h2>
            <div className="space-y-4">
              {pattern.examplePhrasing.map((phrase, i) => (
                <div key={i} className="flex items-start gap-4">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-primary/20 text-primary text-sm font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-foreground leading-relaxed">{phrase}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skill to Build */}
        {pattern.skillToBuild && (
          <section className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm">
            <h2 className="text-xl font-display font-semibold mb-3 flex items-center gap-2 text-card-foreground">
              <TrendingUp className="text-primary w-5 h-5" /> Build This Skill
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Handling this behavior well requires developing a specific capability:
            </p>
            <Link
              href={`/skill-builder/${pattern.skillToBuild.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim()}`}
              className="inline-flex items-center gap-3 px-5 py-3 bg-primary/20 hover:bg-primary/30 border border-primary/30 rounded-xl transition-all group"
            >
              <span className="font-semibold text-primary">{pattern.skillToBuild}</span>
              <ArrowLeft className="w-4 h-4 text-primary rotate-180 group-hover:translate-x-1 transition-transform" />
            </Link>
          </section>
        )}

        {/* What to Watch For */}
        {pattern.watchFor && (
          <section className="bg-destructive/5 p-6 md:p-8 rounded-3xl border border-destructive/20">
            <h2 className="text-2xl font-display font-semibold mb-4 flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-6 h-6" /> What to Watch For
            </h2>
            <p className="text-slate-600">{pattern.watchFor}</p>
          </section>
        )}

        {/* Documentation */}
        {pattern.documentationTips && pattern.documentationTips.length > 0 && (
          <section>
            <h2 className="text-2xl font-display font-semibold mb-4 flex items-center gap-2 text-foreground">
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
        )}

        {/* Related */}
        {pattern.relatedPatterns && pattern.relatedPatterns.length > 0 && (
          <section className="pt-12 mt-12 border-t border-white/10">
            <h2 className="text-xl font-display font-semibold mb-6 text-foreground">Related Behaviors</h2>
            <div className="flex flex-wrap gap-3">
              {pattern.relatedPatterns.map(rp => (
                <Link 
                  key={rp.id} 
                  href={`/library/pattern/${rp.slug}`}
                  className="px-4 py-2 bg-card border border-border rounded-xl text-sm font-medium text-card-foreground hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  {rp.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* References */}
        {pattern.references && pattern.references.length > 0 && (
          <section className="pt-12 mt-12 border-t border-white/10">
            <h2 className="text-xl font-display font-semibold mb-6 flex items-center gap-2 text-foreground">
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
