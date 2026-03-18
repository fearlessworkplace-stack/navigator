import { useEffect, useState } from "react";
import { Loader2, TrendingUp, Eye, Search, ClipboardList, BarChart3 } from "lucide-react";

interface AnalyticsSummary {
  totalEvents: number;
  eventsByType: { eventType: string; count: number }[];
  topPatterns: { patternSlug: string | null; patternName: string | null; count: number }[];
  dailyActivity: { date: string; count: number }[];
  activeUsersLast30Days: number;
}

const EVENT_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
  pattern_view: { label: "Pattern Views", icon: <Eye className="w-4 h-4" /> },
  search: { label: "Searches", icon: <Search className="w-4 h-4" /> },
  assessment_start: { label: "Assessment Starts", icon: <ClipboardList className="w-4 h-4" /> },
  assessment_complete: { label: "Assessment Completions", icon: <ClipboardList className="w-4 h-4 text-primary" /> },
  page_view: { label: "Page Views", icon: <BarChart3 className="w-4 h-4" /> },
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/analytics/summary")
      .then(r => {
        if (!r.ok) throw new Error("Failed to load analytics");
        return r.json();
      })
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>;
  }

  if (error) {
    return <div className="text-center py-20 text-destructive">{error}</div>;
  }

  if (!data) return null;

  const maxDaily = Math.max(...data.dailyActivity.map(d => d.count), 1);

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-10 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-display font-bold mb-2">Usage Analytics</h1>
        <p className="text-muted-foreground">How people are using the Fearless Workplace library.</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Events"
          value={data.totalEvents.toLocaleString()}
          icon={<TrendingUp className="w-5 h-5 text-primary" />}
        />
        <StatCard
          label="Active Users (30d)"
          value={data.activeUsersLast30Days.toLocaleString()}
          icon={<Eye className="w-5 h-5 text-primary" />}
        />
        <StatCard
          label="Pattern Views"
          value={(data.eventsByType.find(e => e.eventType === "pattern_view")?.count ?? 0).toLocaleString()}
          icon={<Eye className="w-5 h-5 text-primary" />}
        />
        <StatCard
          label="Assessments Done"
          value={(data.eventsByType.find(e => e.eventType === "assessment_complete")?.count ?? 0).toLocaleString()}
          icon={<ClipboardList className="w-5 h-5 text-primary" />}
        />
      </div>

      {/* Events by type */}
      <section className="bg-card rounded-3xl border border-white/5 p-6">
        <h2 className="text-xl font-display font-semibold mb-6">Events by Type</h2>
        <div className="space-y-3">
          {data.eventsByType.map(e => {
            const meta = EVENT_LABELS[e.eventType] ?? { label: e.eventType, icon: null };
            const pct = data.totalEvents > 0 ? (e.count / data.totalEvents) * 100 : 0;
            return (
              <div key={e.eventType} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-white/80">
                    {meta.icon}
                    {meta.label}
                  </span>
                  <span className="font-mono text-muted-foreground">{e.count.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary/70 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          {data.eventsByType.length === 0 && (
            <p className="text-muted-foreground text-sm">No events recorded yet.</p>
          )}
        </div>
      </section>

      {/* Top patterns */}
      <section className="bg-card rounded-3xl border border-white/5 p-6">
        <h2 className="text-xl font-display font-semibold mb-6">Most Viewed Behaviors</h2>
        <div className="space-y-3">
          {data.topPatterns.map((p, i) => {
            const maxCount = data.topPatterns[0]?.count ?? 1;
            const pct = (p.count / maxCount) * 100;
            return (
              <div key={p.patternSlug ?? i} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground w-5 text-right">{i + 1}.</span>
                    <span className="text-white/90">{p.patternName ?? p.patternSlug ?? "Unknown"}</span>
                  </span>
                  <span className="font-mono text-muted-foreground">{p.count.toLocaleString()} views</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden ml-8">
                  <div className="h-full bg-primary/60 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          {data.topPatterns.length === 0 && (
            <p className="text-muted-foreground text-sm">No pattern views recorded yet.</p>
          )}
        </div>
      </section>

      {/* Daily activity chart */}
      {data.dailyActivity.length > 0 && (
        <section className="bg-card rounded-3xl border border-white/5 p-6">
          <h2 className="text-xl font-display font-semibold mb-6">Daily Activity (Last 30 Days)</h2>
          <div className="flex items-end gap-1 h-32">
            {data.dailyActivity.map(d => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
                <div
                  className="w-full bg-primary/50 rounded-t hover:bg-primary/80 transition-colors cursor-default"
                  style={{ height: `${(d.count / maxDaily) * 100}%`, minHeight: "2px" }}
                />
                <span className="absolute bottom-[-24px] text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 whitespace-nowrap">
                  {new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}: {d.count}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-8 text-xs text-muted-foreground">
            <span>{data.dailyActivity[0]?.date ? new Date(data.dailyActivity[0].date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}</span>
            <span>{data.dailyActivity[data.dailyActivity.length - 1]?.date ? new Date(data.dailyActivity[data.dailyActivity.length - 1].date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}</span>
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-card rounded-2xl border border-white/5 p-5 space-y-2">
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        {icon}
        {label}
      </div>
      <p className="text-3xl font-display font-bold">{value}</p>
    </div>
  );
}
