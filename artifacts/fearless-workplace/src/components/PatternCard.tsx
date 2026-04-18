import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import type { PatternSummary } from "@workspace/api-client-react";

export function PatternCard({ pattern }: { pattern: PatternSummary }) {
  return (
    <Link 
      href={`/library/pattern/${pattern.slug}`}
      className="group block relative p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-primary/30 transition-all duration-300"
    >
      <div className="flex flex-col h-full">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
            {pattern.bucket}
          </span>
        </div>
        
        <h3 className="text-lg font-display font-semibold text-card-foreground mb-2 group-hover:text-primary transition-colors">
          {pattern.name}
        </h3>
        
        <div className="mt-auto pt-4 flex items-center text-sm font-medium text-slate-400 group-hover:text-primary transition-colors">
          Read details <ArrowRight className="ml-1 w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        </div>
      </div>
    </Link>
  );
}
