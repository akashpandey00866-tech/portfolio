"use client";
import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { csvCell } from "@/lib/validation";

export type Summary = {
  sessions: number;
  active: number;
  engagement: number | null;
  arrivals: number;
  interested: number;
  launched: number;
  contacted: number;
  groups: { metric: string; category: string; amount: number }[];
};
export const tabs = {
  overview: ["Daily", "Events", "People"],
  realtime: ["Realtime"],
  pages: ["Pages"],
  projects: ["Projects", "Demo launches", "Engaged seconds"],
  journeys: ["Journeys"],
  traffic: ["Traffic"],
  geography: ["Geography"],
  devices: ["Devices", "Browsers"],
  universe: ["Universe"],
  conversions: ["Funnel", "Events"],
  reports: [
    "Daily",
    "Events",
    "People",
    "Projects",
    "Pages",
    "Universe",
    "Funnel",
    "Performance",
    "Traffic",
    "Devices",
    "Browsers",
    "Geography",
    "Journeys",
  ],
  performance: ["Performance"],
};
export type Tab = keyof typeof tabs;
function rows(s: Summary) {
  return [
    ...s.groups,
    ...Object.entries({
      "1 · Visits": s.arrivals,
      "2 · Viewed a project": s.interested,
      "3a · Opened demo": s.launched,
      "3b · Sent inquiry": s.contacted,
    }).map(([metric, amount]) => ({ category: "Funnel", metric, amount })),
  ];
}
const count = (s: Summary, k: string) =>
  s.groups.find((r) => r.category === "Events" && r.metric === k)?.amount ?? 0;
const people = (s: Summary, k: string) =>
  s.groups.find((r) => r.category === "People" && r.metric === k)?.amount;
function tiles(s: Summary) {
  return {
    "Page views": count(s, "page_view"),
    Sessions: s.sessions,
    "Active · 5 min": s.active,
    "Active sec / session": s.engagement,
    "Visitor estimate": people(s, "Visitors"),
    "Returning estimate": people(s, "Visitors")
      ? people(s, "Returning")
      : undefined,
    "Project views": count(s, "project_view"),
    "Demo launches": count(s, "demo"),
    "Resume downloads": count(s, "resume"),
    Inquiries: count(s, "inquiry"),
  };
}
export function Reports({
  current,
  previous,
  tab,
  days,
  end,
}: {
  current: Summary;
  previous: Summary;
  tab: Tab;
  days: number;
  end: string;
}) {
  const [q, set] = useState(""),
    [page, turn] = useState(0);
  useEffect(() => {
    if (tab !== "realtime") return;
    const timer = setInterval(() => {
      if (!document.hidden) location.reload();
    }, 60000);
    return () => clearInterval(timer);
  }, [tab]);
  const before = tiles(previous);
  const prev = rows(previous);
  const data = rows(current)
    .filter(
      (row) =>
        tabs[tab].includes(row.category) &&
        [row.metric, row.category]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .map((r) => ({
      ...r,
      prior: prev.find(
        (p) => p.category === r.category && p.metric === r.metric,
      )?.amount,
    }));
  const graph = data.filter((r) => r.category === tabs[tab][0]);
  const daily = tabs[tab][0] === "Daily";
  if (daily || tab === "conversions")
    graph.sort((a, b) => a.metric.localeCompare(b.metric));
  const chart = graph.slice(0, 30);
  function download() {
    const csv = [
      ["Group", "Metric", "Current", "Previous"],
      ...Object.entries(tiles(current)).map(([k, v]) => [
        "Summary",
        k,
        v,
        before[k as keyof typeof before],
      ]),
      ...data.map((r) => [r.category, r.metric, r.amount, r.prior]),
    ]
      .map((row) => row.map((x) => csvCell(String(x ?? ""))).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "nexora-" + tab + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const axes = (
    <>
      <CartesianGrid stroke="#213833" vertical={false} />
      <XAxis
        dataKey="metric"
        tick={{ fontSize: 11, fill: "#b0c4c1" }}
        tickFormatter={(x) => String(x).slice(0, 16)}
      />
      <YAxis width={45} />
      <Tooltip
        contentStyle={{ background: "#090e12", borderColor: "#25443d" }}
      />
    </>
  );
  return (
    <section className="reports">
      <div className="report-tabs">
        {Object.keys(tabs).map((k) => (
          <a
            key={k}
            aria-current={tab === k ? "page" : undefined}
            href={
              "/admin/analytics" +
              (k === "overview" ? "" : "/" + k) +
              "?days=" +
              days +
              "&end=" +
              end
            }
          >
            {k}
          </a>
        ))}
      </div>
      <form className="controls">
        <label>
          Period
          <select name="days" defaultValue={days}>
            {[1, 7, 14, 30].map((d) => (
              <option value={d} key={d}>
                {d} days
              </option>
            ))}
          </select>
        </label>
        <label>
          Through (UTC)
          <input type="date" name="end" defaultValue={end} />
        </label>
        <button>Apply</button>
        <button type="button" onClick={download}>
          Export CSV
        </button>
        <button type="button" onClick={() => window.print()}>
          Print
        </button>
      </form>
      <p>
        {days} days through {end} UTC · Previous period uses available retained
        data only.{" "}
        {tab === "realtime"
          ? "Active in the last five minutes. Refreshes every minute."
          : ""}
      </p>
      <div
        className={
          tab === "overview" ? "admin-grid admin-grid--six" : "admin-grid"
        }
      >
        {Object.entries(tiles(current))
          .filter(
            (_, index) =>
              tab === "reports" ||
              (tab === "projects" || tab === "conversions"
                ? index >= 6
                : tab === "overview"
                  ? index < 6
                  : index < 4),
          )
          .map(([k, v]) => (
            <article key={k}>
              <span>{k}</span>
              <strong>{v ?? "—"}</strong>
              <small>Previous {before[k as keyof typeof before] ?? "—"}</small>
            </article>
          ))}
      </div>
      <p>
        Visitor estimates require returning-visit consent. Returning means
        multiple sessions in this period. Conversions count consented actions
        only.
      </p>
      {tab === "performance" && (
        <p>75th percentile · LCP and INP in milliseconds, CLS is unitless.</p>
      )}
      {tab === "projects" && (
        <p>Project views, demo opens and active seconds per engaged session.</p>
      )}
      <div className="report-panel">
        <h2>{tabs[tab][0]}</h2>
        {current.sessions && chart.length ? (
          <ResponsiveContainer width="100%" height={245}>
            {daily ? (
              <AreaChart data={chart}>
                {axes}
                <Area
                  type="monotone"
                  name="Views"
                  dataKey="amount"
                  stroke="#00d9a3"
                  fill="#064e3b"
                  dot
                />
              </AreaChart>
            ) : (
              <BarChart data={chart}>
                {axes}
                <Bar dataKey="amount" fill="#00d9a3" radius={[5, 5, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        ) : (
          <p>No matching measurements in this period.</p>
        )}
      </div>
      <div className="controls">
        <input
          aria-label="Search metrics"
          placeholder="Search metrics"
          value={q}
          onChange={(e) => {
            set(e.target.value);
            turn(0);
          }}
        />
      </div>
      <table>
        <thead>
          <tr>
            <th>Group</th>
            <th>Metric</th>
            <th>Current</th>
            <th>Previous</th>
          </tr>
        </thead>
        <tbody>
          {data.slice(page * 10, page * 10 + 10).map((r) => (
            <tr key={r.category + r.metric}>
              <td>{r.category}</td>
              <td>{r.metric}</td>
              <td>{r.amount}</td>
              <td>{r.prior ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="controls">
        <button disabled={!page} onClick={() => turn(page - 1)}>
          Previous
        </button>
        {page + 1} / {Math.max(1, Math.ceil(data.length / 10))}
        <button
          disabled={(page + 1) * 10 >= data.length}
          onClick={() => turn(page + 1)}
        >
          Next
        </button>
      </div>
    </section>
  );
}
