import { useGetPatterns } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Loader2, ArrowLeft } from "lucide-react";
import { useMemo } from "react";

export default function AzIndexPage() {
  const { data: patterns, isLoading } = useGetPatterns();

  const groupedPatterns = useMemo(() => {
    if (!patterns) return {};
    
    return patterns.reduce((acc, pattern) => {
      const firstLetter = pattern.name.charAt(0).toUpperCase();
      if (!acc[firstLetter]) {
        acc[firstLetter] = [];
      }
      acc[firstLetter].push(pattern);
      return acc;
    }, {} as Record<string, typeof patterns>);
  }, [patterns]);

  const sortedLetters = Object.keys(groupedPatterns).sort();

  return (
    <div className="max-w-4xl mx-auto py-8">
      <Link href="/library" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Search
      </Link>

      <h1 className="text-4xl font-display font-bold mb-12">A–Z Index</h1>

      {/* Quick jump nav */}
      <div className="flex flex-wrap gap-2 mb-16">
        {sortedLetters.map(letter => (
          <a 
            key={letter} 
            href={`#letter-${letter}`}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 hover:border-white/20 transition-colors"
          >
            {letter}
          </a>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-16">
          {sortedLetters.map(letter => (
            <div key={letter} id={`letter-${letter}`} className="scroll-mt-24">
              <h2 className="text-3xl font-display font-bold mb-6 text-white/50 border-b border-white/10 pb-2">
                {letter}
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {groupedPatterns[letter].map(pattern => (
                  <Link 
                    key={pattern.id}
                    href={`/library/pattern/${pattern.slug}`}
                    className="group p-4 rounded-xl border border-transparent hover:bg-white/5 hover:border-white/10 transition-colors flex items-center justify-between"
                  >
                    <span className="font-medium text-white/90 group-hover:text-white">{pattern.name}</span>
                    <span className="text-xs text-muted-foreground px-2 py-1 bg-black/20 rounded-md">
                      {pattern.bucket}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
