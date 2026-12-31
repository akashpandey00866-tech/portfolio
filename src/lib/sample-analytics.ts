import type { Summary } from "@/components/admin/reports";

// Preview only. Never send these rows to the ingestion API.
export function sampleAnalytics(
  days: number,
  end: string,
  prior = false,
): Summary {
  const groups: Summary["groups"] = [];
  function add(category: string, metric: string, amount: number) {
    groups.push({ category, metric, amount });
  }
  let views = 0;
  for (let i = days - 1; i >= 0; i--) {
    const time = Date.parse(end) - (i + (prior ? days : 0)) * 86400000;
    const amount =
      [17, 26, 19, 31, 42, 24, 36][(i + (prior ? 2 : 0)) % 7] - (prior ? 4 : 0);
    views += amount;
    add("Daily", new Date(time).toISOString().slice(0, 10), amount);
  }
  const sessions = Math.floor(views * 0.68),
    projects = Math.floor(views * 0.31),
    launched = Math.ceil(projects * 0.4),
    contacted = Math.ceil(projects * 0.12);
  const split = (category: string, x: string, y: string, n: number) => {
    add(category, x, views - n);
    add(category, y, n);
  };
  add("Events", "page_view", views);
  add("Events", "project_view", projects);
  add("Events", "demo", launched);
  add("Events", "inquiry", contacted);
  add("Events", "resume", launched);
  add("People", "Visitors", Math.floor(sessions * 0.9));
  add("People", "Returning", Math.floor(sessions * 0.1));
  const project = "/projects/school-portal";
  split("Pages", "/", project, projects);
  split("Traffic", "Direct", "Search", projects);
  split("Devices", "Desktop", "Mobile", projects);
  split("Browsers", "Chrome", "Firefox", projects);
  split("Geography", "IN", "US", projects);
  add("Realtime", "/", 2);
  add("Projects", project, projects);
  add("Demo launches", project, launched);
  add("Engaged seconds", project, 45);
  add("Journeys", "Home to School Portal", projects);
  add("Universe", "Planet selected", launched);
  add("Performance", "LCP", 1240);
  add("Performance", "INP", 135);
  return {
    groups,
    sessions,
    active: 2,
    engagement: 38,
    arrivals: sessions,
    interested: projects,
    launched,
    contacted,
  };
}
