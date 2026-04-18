import { useRoute, Link } from "wouter";
import { useGetPoliticalSkill } from "@workspace/api-client-react";
import { ArrowLeft, Loader2, Target, BookMarked, MessageSquare, Zap, AlertCircle } from "lucide-react";

export default function PoliticalSkillDetailPage() {
  const [, params] = useRoute("/skill-builder/:slug");
  const slug = params?.slug;

  const { data: skill, isLoading } = useGetPoliticalSkill(slug || "", {
    query: { enabled: !!slug }
  });

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!skill) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Skill not found</h2>
        <Link href="/skill-builder" className="text-primary hover:underline">Return to Skill Builder</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 animate-in fade-in duration-500">
      <Link href="/skill-builder" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-10 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Skill Builder
      </Link>

      <header className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-xs font-medium tracking-wide uppercase text-white/80">
            {skill.ferrisDimension}
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-gradient mb-6 leading-tight">
          {skill.skillName}
        </h1>
      </header>

      <div className="space-y-8 leading-relaxed">

        {/* Why It Matters */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm">
          <h2 className="text-xl font-display font-semibold mb-4 flex items-center gap-2 text-card-foreground">
            <Target className="text-primary w-5 h-5" /> Why This Matters
          </h2>
          <p className="text-slate-600 leading-relaxed">{skill.whyItMatters}</p>
        </section>

        {/* The Gap */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-destructive/30 shadow-sm">
          <h2 className="text-xl font-display font-semibold mb-4 flex items-center gap-2 text-destructive">
            <AlertCircle className="w-5 h-5" /> The Gap This Fills
          </h2>
          <p className="italic text-slate-600">"{skill.gapIndicator}"</p>
        </section>

        {/* Development Action */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm">
          <h2 className="text-xl font-display font-semibold mb-6 flex items-center gap-2 text-card-foreground">
            <Zap className="text-primary w-5 h-5" /> What to Do This Week
          </h2>
          <p className="text-slate-600 leading-relaxed">{skill.developmentAction}</p>
        </section>

        {/* Practice Phrase */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm">
          <h2 className="text-xl font-display font-semibold mb-4 flex items-center gap-2 text-card-foreground">
            <MessageSquare className="text-primary w-5 h-5" /> Practice Phrase
          </h2>
          <blockquote className="border-l-4 border-primary pl-6 py-3 bg-primary/5 rounded-r-xl">
            <p className="text-lg italic font-medium text-slate-700">"{skill.practicePhrase}"</p>
          </blockquote>
          {skill.sourceAnchor && (
            <p className="text-xs text-slate-400 mt-3 pl-6">{skill.sourceAnchor}</p>
          )}
        </section>

        {/* References */}
        {skill.references && skill.references.length > 0 && (
          <section className="bg-card pt-8 pb-6 px-6 md:px-8 mt-8 rounded-3xl border border-border shadow-sm">
            <h2 className="text-xl font-display font-semibold mb-6 flex items-center gap-2 text-card-foreground">
              <BookMarked className="text-primary w-5 h-5" /> Research Basis
            </h2>
            <ol className="space-y-3 list-none">
              {skill.references.map((ref, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-600 leading-relaxed">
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
