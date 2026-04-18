import { useState, useEffect } from "react";
import { useGetPatterns, useGetSymptoms } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { PatternCard } from "@/components/PatternCard";
import { Search, List, Loader2, X } from "lucide-react";
import { Link } from "wouter";
import { track } from "@/lib/track";

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<{
    id: number;
    label: string;
    patternIds: number[];
  } | null>(null);

  const { data: allPatterns, isLoading: isLoadingPatterns, isError, error } = useGetPatterns();
  const { data: symptoms } = useGetSymptoms();

  function handleSymptomClick(symptom: { id: number; label: string; patternIds: number[] }) {
    setSearch("");
    setActiveFilter({ id: symptom.id, label: symptom.label, patternIds: symptom.patternIds });
  }

  function clearFilter() {
    setActiveFilter(null);
  }

  useEffect(() => {
    if (search.trim().length < 3) return;
    const timer = setTimeout(() => {
      const lower = search.toLowerCase();
      const resultCount = (allPatterns ?? []).filter(p =>
        p.name.toLowerCase().includes(lower) || p.bucket.toLowerCase().includes(lower)
      ).length;
      track({ type: "search", metadata: { query: search.trim(), resultCount } });
    }, 1500);
    return () => clearTimeout(timer);
  }, [search, allPatterns]);

  let visiblePatterns = allPatterns ?? [];

  if (activeFilter) {
    const allowed = new Set(activeFilter.patternIds);
    visiblePatterns = visiblePatterns.filter(p => allowed.has(p.id));
  }

  if (search.trim()) {
    const lower = search.toLowerCase();
    visiblePatterns = visiblePatterns.filter(p =>
      p.name.toLowerCase().includes(lower) ||
      p.bucket.toLowerCase().includes(lower)
    );
  }

  return (
    <div className="space-y-10 py-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold mb-2">Behavior Library</h1>
          <p className="text-muted-foreground">Search by keyword or filter by what you're experiencing.</p>
        </div>

        <Link href="/az-index" className="inline-flex items-center text-sm font-medium text-white/90 hover:text-white bg-white/10 px-4 py-2 rounded-full border border-white/20 transition-colors">
          <List className="w-4 h-4 mr-2" />
          View A-Z Index
        </Link>
      </div>

      <div className="relative max-w-2xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          type="text"
          placeholder="Search behaviors (e.g., Micromanagement, Gaslighting)..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setActiveFilter(null);
          }}
          className="h-14 pl-12 rounded-2xl bg-card border-border text-slate-800 placeholder:text-slate-400 text-lg shadow-sm"
        />
      </div>

      {!search && symptoms && symptoms.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Navigate by Experience</h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={clearFilter}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                !activeFilter
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-white/10 border-white/20 text-white/80 hover:text-white hover:bg-white/15 hover:border-white/30"
              }`}
            >
              All
            </button>
            {symptoms.map(symptom => (
              <button
                type="button"
                key={symptom.id}
                onClick={() => handleSymptomClick(symptom)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                  activeFilter?.id === symptom.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-white/10 border-white/20 text-white/80 hover:text-white hover:bg-white/15 hover:border-white/30"
                }`}
              >
                {symptom.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeFilter && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm">
          <span className="font-medium text-white">Showing {visiblePatterns.length} behavior{visiblePatterns.length !== 1 ? "s" : ""}:</span>
          <span className="text-white/80 flex-1">{activeFilter.label}</span>
          <button
            type="button"
            onClick={clearFilter}
            className="text-white/60 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="pt-6 border-t border-white/10">
        {isLoadingPatterns ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : visiblePatterns.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visiblePatterns.map(pattern => (
              <PatternCard key={pattern.id} pattern={pattern} />
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-20 p-8 border border-destructive/20 rounded-2xl bg-destructive/5">
            <p className="text-destructive text-lg mb-2">Could not load behaviors</p>
            <p className="text-sm text-muted-foreground/60">{(error as any)?.message || "API error — please try refreshing the page."}</p>
          </div>
        ) : (
          <div className="text-center py-20 p-8 border border-white/10 rounded-2xl bg-white/5">
            <p className="text-muted-foreground text-lg mb-2">No behaviors found</p>
            <p className="text-sm text-muted-foreground/60">Try adjusting your search terms or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
