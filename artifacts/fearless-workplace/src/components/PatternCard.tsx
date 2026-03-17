import { Link } from "wouter";
import { ArrowRight, BookOpen } from "lucide-react";
import type { PatternSummary } from "@workspace/api-client-react";

export function PatternCard({ pattern }: { pattern: PatternSummary }) {
  return (
    <Link 
      href={`/library/pattern/${pattern.slug}`}
      className="group block relative p-6 rounded-2xl bg-card border border-white/5 shadow-lg hover:shadow-xl hover:-translate-y-1 hover:border-white/10 transition-all duration-300"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative z-10 flex flex-col h-full">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
            {pattern.bucket}
          </span>
          <BookOpen className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
        
        <h3 className="text-xl font-display font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
          {pattern.name}
        </h3>
        
        <div className="mt-auto pt-4 flex items-center text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
          Read details <ArrowRight className="ml-1 w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        </div>
      </div>
    </Link>
  );
}
