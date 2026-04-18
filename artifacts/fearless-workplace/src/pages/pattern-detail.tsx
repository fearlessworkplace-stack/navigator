import { useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useGetPatterns, useGetPattern } from "@workspace/api-client-react";
import { ArrowLeft, Loader2, Lightbulb, AlertTriangle, FileText, BookMarked, MessageSquare, TrendingUp, Shield, ShieldAlert } from "lucide-react";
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

  const card = "bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm";
  const cardHeading = "text-xl font-display font-semibold mb-4 flex items-center gap-2 text-card-foreground";
  const cardBody = "text-slate-600 leading-relaxed";

  return (
    <div className="max-w-3xl mx-auto py-8 animate-in fade-in duration-500">
      <Link href="/library" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-10 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Library
      </Link>

      <header className="mb-10">
        <span className="inline-block px-3 py-1 bg-white/15 rounded-full text-xs font-medium tracking-wide uppercase mb-4 text-white/90">
          {pattern.bucket}
        </span>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-gradient mb-6 leading-tight">
          {pattern.name}
        </h1>
      </header>

      <div className="space-y-6">

        {/* What It Is */}
        <section className={card}>
          <h2 className={cardHeading}>
            <Lightbulb className="text-primary w-5 h-5" /> What It Is
          </h2>
          <p className={`text-lg ${cardBody}`}>{pattern.whatItIs}</p>
        </section>

        {/* Why They Do It */}
        <section className={card}>
          <h2 className={cardHeading}>Why They Do It</h2>
          <p className={cardBody}>{pattern.whyTheyDoIt}</p>
        </section>

        {/* What It Looks Like */}
        <section className={card}>
          <h2 className={cardHeading}>What It Looks Like</h2>
          <ul className="space-y-3">
            {pattern.whatItLooksLike.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <span className="text-slate-600">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Primary Defense Tactic */}
        <section className={card}>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Primary Defense Tactic</p>
          <h2 className="text-xl font-display font-semibold mb-3 flex items-center gap-2 text-card-foreground">
            <Shield className="text-primary w-5 h-5" /> {pattern.primaryTacticTitle}
          </h2>
          <p className={`mb-5 ${cardBody}`}>{pattern.primaryTacticDescription}</p>
          <blockquote className="border-l-4 border-primary pl-5 py-3 bg-primary/5 rounded-r-xl">
            <p className="text-base italic font-medium text-slate-700">"{pattern.primaryTacticScript}"</p>
          </blockquote>
        </section>

        {/* Backup Tactic */}
        <section className={card}>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Backup Tactic</p>
          <h2 className="text-xl font-display font-semibold mb-3 flex items-center gap-2 text-card-foreground">
            <ShieldAlert className="text-primary w-5 h-5" /> {pattern.backupTacticTitle}
          </h2>
          <p className={`mb-5 ${cardBody}`}>{pattern.backupTacticDescription}</p>
          <blockquote className="border-l-4 border-primary/50 pl-5 py-3 bg-primary/5 rounded-r-xl">
            <p className="text-base italic font-medium text-slate-700">"{pattern.backupTacticScript}"</p>
          </blockquote>
        </section>

        {/* What to Say */}
        {pattern.examplePhrasing && pattern.examplePhrasing.length > 0 && (
          <section className={card}>
            <h2 className={cardHeading}>
              <MessageSquare className="text-primary w-5 h-5" /> What to Say
            </h2>
            <div className="space-y-4">
              {pattern.examplePhrasing.map((phrase, i) => (
                <div key={i} className="flex items-start gap-4">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-primary/15 text-primary text-sm font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-slate-600 leading-relaxed">{phrase}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* What to Watch For */}
        {pattern.watchFor && (
          <section className={`${card} border-destructive/30`}>
            <h2 className="text-xl font-display font-semibold mb-4 flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" /> What to Watch For
            </h2>
            <p className={cardBody}>{pattern.watchFor}</p>
          </section>
        )}

        {/* Build This Skill */}
        {pattern.skillToBuild && (
          <section className={card}>
            <h2 className={cardHeading}>
              <TrendingUp className="text-primary w-5 h-5" /> Build This Skill
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Handling this behavior well requires developing a specific capability:
            </p>
            <Link
              href={`/skill-builder/${pattern.skillToBuild.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim()}`}
              className="inline-flex items-center gap-3 px-5 py-3 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-xl transition-all group"
            >
              <span className="font-semibold text-primary">{pattern.skillToBuild}</span>
              <ArrowLeft className="w-4 h-4 text-primary rotate-180 group-hover:translate-x-1 transition-transform" />
            </Link>
          </section>
        )}

        {/* Documentation Tips */}
        {pattern.documentationTips && pattern.documentationTips.length > 0 && (
          <section className={card}>
            <h2 className={cardHeading}>
              <FileText className="text-primary w-5 h-5" /> Documentation Tips
            </h2>
            <ul className="space-y-3">
              {pattern.documentationTips.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <span className="text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Related Behaviors */}
        {pattern.relatedPatterns && pattern.relatedPatterns.length > 0 && (
          <section className={card}>
            <h2 className={cardHeading}>Related Behaviors</h2>
            <div className="flex flex-wrap gap-3">
              {pattern.relatedPatterns.map(rp => (
                <Link
                  key={rp.id}
                  href={`/library/pattern/${rp.slug}`}
                  className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:border-primary/40 hover:bg-primary/5 transition-all"
                >
                  {rp.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Research References */}
        {pattern.references && pattern.references.length > 0 && (
          <section className={card}>
            <h2 className={cardHeading}>
              <BookMarked className="text-primary w-5 h-5" /> Research References
            </h2>
            <ol className="space-y-3 list-none">
              {pattern.references.map((ref, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-500 leading-relaxed">
                  <span className="mt-0.5 text-xs font-mono text-primary/60 shrink-0 w-5 text-right">{i + 1}.</span>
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
