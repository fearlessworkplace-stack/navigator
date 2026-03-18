import { useState, useMemo } from "react";
import { useGetPatterns, useGetSymptoms } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { PatternCard } from "@/components/PatternCard";
import { Search, List, Loader2, X } from "lucide-react";
import { Link } from "wouter";

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [selectedSymptom, setSelectedSymptom] = useState<number | undefined>();

  const { data: allPatterns, isLoading: isLoadingPatterns } = useGetPatterns();
  const { data: symptoms } = useGetSymptoms();

  const selectedSymptomData = useMemo(
    () => symptoms?.find(s => s.id === selectedSymptom),
    [symptoms, selectedSymptom]
  );

  const patterns = useMemo(() => {
    if (!allPatterns) return [];

    let result = allPatterns;

    if (selectedSymptom && selectedSymptomData) {
      const allowed = new Set(selectedSymptomData.patternIds as number[]);
      result = result.filter(p => allowed.has(p.id));
    }

    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(lower) ||
        p.bucket.toLowerCase().includes(lower)
      );
    }

    return result;
  }, [allPatterns, selectedSymptom, selectedSymptomData, search]);

  return (
    <div className="space-y-10 py-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold mb-2">Behavior Library</h1>
          <p className="text-muted-foreground">Search by keyword or filter by what you're experiencing.</p>
        </div>

        <Link href="/az-index" className="inline-flex items-center text-sm font-medium text-white/80 hover:text-white bg-white/5 px-4 py-2 rounded-full border border-white/10 transition-colors">
          <List className="w-4 h-4 mr-2" />
          View A-Z Index
        </Link>
      </div>

      <div className="relative max-w-2xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search behaviors (e.g., Micromanagement, Gaslighting)..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelectedSymptom(undefined);
          }}
          className="h-14 pl-12 rounded-2xl bg-card border-white/10 text-lg shadow-sm"
        />
      </div>

      {!search && symptoms && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Navigate by Experience</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSymptom(undefined)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                selectedSymptom === undefined
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent border-white/10 text-muted-foreground hover:text-white hover:border-white/20"
              }`}
            >
              All
            </button>
            {symptoms.map(symptom => (
              <button
                key={symptom.id}
                onClick={() => setSelectedSymptom(symptom.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                  selectedSymptom === symptom.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent border-white/10 text-muted-foreground hover:text-white hover:border-white/20"
                }`}
              >
                {symptom.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedSymptom && selectedSymptomData && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20 text-sm">
          <span className="text-primary font-medium">Showing {patterns.length} behavior{patterns.length !== 1 ? "s" : ""} matching:</span>
          <span className="text-white/80 flex-1">{selectedSymptomData.label}</span>
          <button
            onClick={() => setSelectedSymptom(undefined)}
            className="text-muted-foreground hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="pt-6 border-t border-white/5">
        {isLoadingPatterns ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : patterns.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {patterns.map(pattern => (
              <PatternCard key={pattern.id} pattern={pattern} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 p-8 border border-white/5 rounded-2xl bg-white/[0.02]">
            <p className="text-muted-foreground text-lg mb-2">No behaviors found</p>
            <p className="text-sm text-muted-foreground/60">Try adjusting your search terms or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
