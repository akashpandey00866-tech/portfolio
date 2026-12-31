"use client";
import Link from "next/link";
import { useState } from "react";
import { reportLabel } from "@/lib/report-path";
import {
  Activity,
  Clock3,
  Users,
  Eye,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Printer,
  Search,
  Radio,
} from "lucide-react";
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
    ...s.groups.map((r) => ({ ...r, metric: reportLabel(r.metric) })),
    ...Object.entries({
      "1 · Visits": s.arrivals,
      "2 · Viewed a project": s.interested,
      "3a · Opened demo": s.launched,
      "3b · Sent inquiry": count(s, "inquiry"),
    }).map(([metric, amount]) => ({ category: "Funnel", metric, amount })),
  ];
}
const count = (s: Summary, k: string) =>
  s.groups.find((r) => r.category === "Events" && r.metric === k)?.amount ?? 0;
const people = (s: Summary, k: string) =>
  s.groups.find((r) => r.category === "People" && r.metric === k)?.amount;
function tiles(s: Summary, messages?: number | null) {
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
    Inquiries: messages === undefined ? count(s, "inquiry") : messages,
  };
}
export function Reports({
  messages,
  priorMessages,
  sample = false,
  enabled = true,
  current,
  previous,
  tab,
  days,
  end,
}: {
  messages?: number | null;
  priorMessages?: number | null;
  sample?: boolean;
  enabled?: boolean;
  current: Summary;
  previous: Summary | null;
  tab: Tab;
  days: number;
  end: string;
}) {
  const [q, set] = useState(""),
    [page, turn] = useState(0);

  const before = previous
    ? tiles(previous, priorMessages)
    : ({} as Partial<ReturnType<typeof tiles>>);
  const prev = previous ? rows(previous) : [];
  function priorMetric(category: string, metric: string) {
    if (category !== "Daily") return metric;
    return new Date(Date.parse(metric) - days * 86400000)
      .toISOString()
      .slice(0, 10);
  }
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
        (p) =>
          p.category === r.category &&
          p.metric === priorMetric(r.category, r.metric),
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
      ...Object.entries(tiles(current, messages)).map(([k, v]) => [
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
    a.download = (sample ? "sample-" : "nexora-") + tab + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const axes = (
    <>
      <CartesianGrid stroke="var(--studio-3, #3a1e20)" vertical={false} />
      <XAxis
        dataKey="metric"
        tick={{ fontSize: 11, fill: "var(--studio-7, #cc9092)" }}
        tickFormatter={(x) =>
          daily ? String(x).slice(5) : String(x).slice(0, 16)
        }
        minTickGap={16}
      />
      <YAxis
        width={36}
        tick={{ fontSize: 12, fill: "var(--studio-7, #cd8b8d)" }}
      />
      <Tooltip
        contentStyle={{
          background: "#090e12",
          borderColor: "var(--studio-3, #472124)",
        }}
      />
    </>
  );
  return (
    <section className="reports telemetry">
      {sample && (
        <p role="status">
          <strong>Sample data</strong> &middot; These charts use fictional
          visits. Portfolio totals above are live.
        </p>
      )}
      {!previous && (
        <p role="alert">Previous period unavailable. Showing current data.</p>
      )}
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
              end +
              (sample ? "&sample=1" : "")
            }
          >
            {k === "realtime" ? "Live" : k}
          </a>
        ))}
      </div>
      <form className="controls date-controls">
        {sample && <input type="hidden" name="sample" value="1" />}
        <label>
          Period
          <select name="days" defaultValue={days}>
            {[1, 7, 14, 30].map((d) => (
              <option value={d} key={d}>
                {d} {d === 1 ? "day" : "days"}
              </option>
            ))}
          </select>
        </label>
        {tab !== "realtime" && (
          <label>
            Through (UTC)
            <input type="date" name="end" defaultValue={end} />
          </label>
        )}
        <button>Apply</button>
        <button type="button" onClick={download}>
          <Download size={15} /> Export CSV
        </button>
        <button type="button" onClick={() => window.print()}>
          <Printer size={15} /> Print
        </button>
      </form>
      <p>
        {sample ? "Sample period" : "Reporting period"} &middot; {days} days
        through {end} UTC · Previous period uses available retained data only.{" "}
        {!sample && tab === "realtime"
          ? "Active in the last five minutes. Updates every 15 seconds."
          : ""}
      </p>
      <div className="signal-cards">
        {Object.entries(tiles(current, messages))
          .filter(
            (_, i) =>
              tab === "reports" ||
              (tab === "projects" || tab === "conversions" ? i >= 6 : i < 4),
          )
          .map(([name, value], i) => {
            const last = before[name as keyof typeof before];
            const Icon = [Eye, Users, Activity, Clock3][i % 4];
            const delta =
              typeof value === "number" && typeof last === "number"
                ? value - last
                : null;
            return (
              <article key={name}>
                <span>
                  <Icon size={16} />
                  {name === "Active sec / session" ? "Avg. active time" : name}
                </span>
                <strong>
                  {value == null ? "--" : value.toLocaleString()}
                  {name === "Active sec / session" && value != null ? "s" : ""}
                </strong>
                <small>
                  Previous {last ?? "--"}
                  {delta !== null && delta !== 0 && (
                    <em className={delta < 0 ? "down" : ""}>
                      {delta < 0 ? (
                        <ArrowDownRight size={14} />
                      ) : (
                        <ArrowUpRight size={14} />
                      )}
                      {Math.abs(delta).toLocaleString(undefined, {
                        maximumFractionDigits: 1,
                      })}
                    </em>
                  )}
                </small>
              </article>
            );
          })}
      </div>
      {!sample &&
        (tab === "reports" || tab === "conversions" || tab === "projects") && (
          <p>
            Inquiries count inbox messages excluding spam. Funnel events count
            only visits with consent.
          </p>
        )}
      {tab === "overview" && (
        <p>
          Visitor estimates require returning-visit consent.{" "}
          <Link
            href={
              sample
                ? "/admin/analytics/reports?sample=1"
                : "/admin/analytics/reports"
            }
          >
            See all metrics
          </Link>
        </p>
      )}
      {tab === "conversions" && (
        <p>
          Only consented actions appear here.{" "}
          <Link href="/admin/inquiries">Open the inbox for all messages</Link>
        </p>
      )}
      {tab === "performance" && (
        <p>75th percentile · LCP and INP in milliseconds, CLS is unitless.</p>
      )}
      {tab === "projects" && (
        <p>Project views, demo opens and active seconds per engaged session.</p>
      )}
      <div className="report-panel">
        <h2>
          <Activity size={19} />
          {daily ? "Daily page views" : tabs[tab][0]}
          <small>{tab === "realtime" ? "LAST 5 MIN" : "UTC"}</small>
        </h2>
        {current.sessions && chart.length ? (
          <ResponsiveContainer width="100%" height={245}>
            {daily ? (
              <AreaChart
                data={chart}
                margin={{ left: 0, right: 24, top: 10, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="pulse-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--studio-7, #ff5762)"
                      stopOpacity={0.5}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--studio-7, #ff545f)"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                {axes}
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  name="Views"
                  dataKey="amount"
                  stroke="var(--studio-7, #ff616b)"
                  strokeWidth={2.5}
                  fill="url(#pulse-fill)"
                  dot
                />
              </AreaChart>
            ) : (
              <BarChart
                data={chart}
                margin={{ left: 0, right: 24, top: 10, bottom: 4 }}
              >
                {axes}
                <Bar
                  isAnimationActive={false}
                  dataKey="amount"
                  fill="var(--studio-7, #ff616b)"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="no-signal">
            <Radio size={30} />
            <strong>
              {!enabled
                ? "Collection paused"
                : q
                  ? "No matching metrics"
                  : current.sessions
                    ? "No activity for this report"
                    : "Waiting for visits"}
            </strong>
            <p>
              {!enabled
                ? "Enable collection in settings above."
                : q
                  ? "Try another search."
                  : current.sessions
                    ? "Try another date range or report."
                    : "Only visitors who opt in are counted. Admin pages are excluded. Open the portfolio above to count your own visit."}
            </p>
          </div>
        )}
      </div>
      <div className="controls metric-search">
        <Search size={16} />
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
      <div className="metric-scroll">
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
      </div>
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
