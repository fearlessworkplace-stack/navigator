import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, Loader2, MessageSquare, Users, TrendingUp } from "lucide-react";

interface FeedbackRow {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  name: string;
  email: string;
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          className={`w-4 h-4 ${s <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
        />
      ))}
    </div>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric"
  });
}

export default function FeedbackPage() {
  const [rows, setRows] = useState<FeedbackRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/ratings/all")
      .then(r => {
        if (!r.ok) throw new Error("Access denied");
        return r.json();
      })
      .then(data => { setRows(data); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 space-y-4">
        <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto" />
        <h1 className="text-2xl font-display font-bold">No feedback yet</h1>
        <p className="text-muted-foreground">Ratings will appear here once users submit them.</p>
      </div>
    );
  }

  const avg = rows.reduce((sum, r) => sum + r.rating, 0) / rows.length;
  const withComments = rows.filter(r => r.comment);
  const dist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: rows.filter(r => r.rating === star).length,
  }));

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-display font-bold mb-1">User Feedback</h1>
        <p className="text-muted-foreground">All ratings submitted through the app.</p>
      </motion.div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm text-center">
          <div className="text-3xl font-bold text-slate-800 mb-1">{avg.toFixed(1)}</div>
          <StarDisplay rating={Math.round(avg)} />
          <p className="text-xs text-muted-foreground mt-2">Average rating</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Users className="w-5 h-5 text-primary" />
            <span className="text-3xl font-bold text-slate-800">{rows.length}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Total ratings</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <MessageSquare className="w-5 h-5 text-primary" />
            <span className="text-3xl font-bold text-slate-800">{withComments.length}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">With comments</p>
        </div>
      </div>

      {/* Rating distribution */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-slate-800">Rating Breakdown</h2>
        </div>
        <div className="space-y-2">
          {dist.map(({ star, count }) => (
            <div key={star} className="flex items-center gap-3">
              <div className="flex items-center gap-1 w-16 shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm text-slate-600">{star}</span>
              </div>
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{ width: rows.length ? `${(count / rows.length) * 100}%` : "0%" }}
                />
              </div>
              <span className="text-sm text-slate-500 w-6 text-right">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Individual ratings */}
      <div className="space-y-3">
        <h2 className="font-semibold text-slate-800">All Ratings</h2>
        {rows.map((row, i) => (
          <motion.div
            key={row.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="bg-card border border-border rounded-2xl p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <p className="font-medium text-slate-800 text-sm">{row.name}</p>
                <p className="text-xs text-muted-foreground">{row.email}</p>
              </div>
              <div className="text-right shrink-0">
                <StarDisplay rating={row.rating} />
                <p className="text-xs text-muted-foreground mt-1">{formatDate(row.created_at)}</p>
              </div>
            </div>
            {row.comment && (
              <p className="text-sm text-slate-600 border-t border-border pt-3 mt-3 leading-relaxed">
                "{row.comment}"
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
