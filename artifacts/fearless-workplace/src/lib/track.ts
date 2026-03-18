type TrackEvent =
  | { type: "pattern_view"; patternId: number; patternSlug: string; patternName: string }
  | { type: "search"; metadata: { query: string; resultCount: number } }
  | { type: "assessment_start" }
  | { type: "assessment_complete"; metadata: { totalMatched: number } }
  | { type: "page_view"; metadata: { page: string } };

export function track(event: TrackEvent): void {
  const body: Record<string, unknown> = { eventType: event.type };

  if (event.type === "pattern_view") {
    body.patternId = event.patternId;
    body.patternSlug = event.patternSlug;
    body.patternName = event.patternName;
  } else if ("metadata" in event) {
    body.metadata = event.metadata;
  }

  fetch("/api/analytics/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {});
}
