interface TrackEvent {
  type: "pattern_view" | "search" | "assessment_start" | "assessment_complete" | "page_view";
  patternId?: number;
  patternSlug?: string;
  patternName?: string;
  metadata?: Record<string, unknown>;
}

export function track(event: TrackEvent): void {
  fetch("/api/analytics/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }).catch(() => {});
}
