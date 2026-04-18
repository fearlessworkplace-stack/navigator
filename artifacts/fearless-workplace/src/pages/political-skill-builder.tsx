import { useState } from "react";
import { Link } from "wouter";
import { useGetPoliticalSkills } from "@workspace/api-client-react";
import { Loader2, ChevronRight, Target, Users, Network, Heart, Brain } from "lucide-react";

const DIMENSIONS = [
  {
    key: "Social Astuteness",
    label: "Social Astuteness",
    description: "Reading rooms, people, and subtext",
    icon: Brain,
    color: "from-blue-500/20 to-blue-600/10",
    border: "border-blue-500/30",
    iconColor: "text-blue-400",
  },
  {
    key: "Interpersonal Influence",
    label: "Interpersonal Influence",
    description: "Moving people without pushing them",
    icon: Target,
    color: "from-amber-500/20 to-amber-600/10",
    border: "border-amber-500/30",
    iconColor: "text-amber-400",
  },
  {
    key: "Networking Ability",
    label: "Networking Ability",
    description: "Building relationships before you need them",
    icon: Network,
    color: "from-emerald-500/20 to-emerald-600/10",
    border: "border-emerald-500/30",
    iconColor: "text-emerald-400",
  },
  {
    key: "Apparent Sincerity",
    label: "Apparent Sincerity",
    description: "Being consistent, genuine, and trusted",
    icon: Heart,
    color: "from-rose-500/20 to-rose-600/10",
    border: "border-rose-500/30",
    iconColor: "text-rose-400",
  },
  {
    key: "Self-Awareness in Action",
    label: "Self-Awareness in Action",
    description: "Knowing how you land and adjusting in real time",
    icon: Users,
    color: "from-purple-500/20 to-purple-600/10",
    border: "border-purple-500/30",
    iconColor: "text-purple-400",
  },
];

export default function PoliticalSkillBuilderPage() {
  const [activeDimension, setActiveDimension] = useState<string | null>(null);

  const { data: skills, isLoading } = useGetPoliticalSkills({});

  const visibleSkills = activeDimension
    ? (skills || []).filter(s => s.skillCategory === activeDimension)
    : skills || [];

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 animate-in fade-in duration-500">
      <header className="mb-10">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-gradient mb-4">
          Political Skill Builder
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Difficult behaviors are rarely random — they are responses to perceived threats, political dynamics, and power. These 33 skills help you navigate them with clarity instead of reactivity.
        </p>
        <p className="text-sm text-muted-foreground mt-3">
          Based on Gerald Ferris's Political Skill model (2005)
        </p>
      </header>

      {/* Dimension filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
        <button
          onClick={() => setActiveDimension(null)}
          className={`p-4 rounded-2xl border text-left transition-all ${
            !activeDimension
              ? "bg-primary/15 border-primary/40 text-slate-800"
              : "bg-card border-border text-slate-600 hover:border-primary/30 hover:bg-slate-50"
          }`}
        >
          <div className="font-semibold text-sm">All Skills</div>
          <div className="text-xs mt-1 text-slate-500">{skills?.length || 0} skills</div>
        </button>

        {DIMENSIONS.map(dim => {
          const Icon = dim.icon;
          const count = (skills || []).filter(s => s.skillCategory === dim.key).length;
          const isActive = activeDimension === dim.key;

          return (
            <button
              key={dim.key}
              onClick={() => setActiveDimension(isActive ? null : dim.key)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                isActive
                  ? `bg-gradient-to-br ${dim.color} ${dim.border}`
                  : "bg-card border-border text-slate-600 hover:border-primary/30 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${dim.iconColor}`} />
                <div className={`font-semibold text-sm ${isActive ? "text-slate-800" : "text-slate-700"}`}>{dim.label}</div>
              </div>
              <div className={`text-xs ${isActive ? "text-slate-600" : "text-slate-500"}`}>{dim.description}</div>
              <div className={`text-xs mt-2 ${isActive ? "text-slate-500" : "text-slate-400"}`}>{count} skills</div>
            </button>
          );
        })}
      </div>

      {/* Skills list */}
      <div className="space-y-3">
        {visibleSkills.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">No skills found.</div>
        ) : (
          visibleSkills.map(skill => {
            const dim = DIMENSIONS.find(d => skill.ferrisDimension === d.key || skill.ferrisDimension.includes(d.key.split(" / ")[0]));
            return (
              <Link
                key={skill.id}
                href={`/skill-builder/${skill.slug}`}
                className="block bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full bg-secondary ${dim?.iconColor || "text-primary"} border border-border`}>
                        {skill.ferrisDimension}
                      </span>
                    </div>
                    <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors">
                      {skill.skillName}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                      {skill.gapIndicator}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-primary shrink-0 mt-1 transition-colors" />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
