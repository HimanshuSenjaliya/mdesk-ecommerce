import { useMemo, useState } from "react";
import { reportsApi } from "../../api/admin.api";
import Alert from "../../components/common/Alert";
import DataTable from "../../components/common/DataTable";
import { MONEY_FIELDS, REPORTS } from "../../constants/reports";
import { useFetch } from "../../hooks/useFetch";
import { money } from "../../utils/format";
import { downloadXlsx } from "../../utils/xlsx";

const dateLabel = (value) => {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

export default function ReportsPage() {
  const year = new Date().getFullYear();
  const [kind, setKind] = useState("sales-by-product");
  const [from, setFrom] = useState(`${year}-01-01`);
  const [to, setTo] = useState(`${year}-12-31`);
  const report = REPORTS[kind];
  const invalidRange = from > to;
  const { data, error, loading } = useFetch(
    () => (invalidRange ? Promise.resolve([]) : reportsApi.get(kind, from, to)),
    [kind, from, to],
  );
  const rows = data || [];
  const metrics = useMemo(() => {
    const volume = rows.reduce(
      (sum, row) => sum + Number(row[report.volumeKey] || 0),
      0,
    );
    const amount = rows.reduce(
      (sum, row) => sum + Number(row[report.moneyKey] || 0),
      0,
    );
    const values = [
      {
        label: `REPORT ${report.subject.toUpperCase()}`,
        value: rows.length,
        kind: "count",
      },
      { label: report.volumeLabel.toUpperCase(), value: volume, kind: "count" },
      { label: report.moneyLabel.toUpperCase(), value: amount, kind: "money" },
    ];
    if (report.columns.some(([key]) => key === "unpaid_amount"))
      values.push({
        label: "UNPAID",
        value: rows.reduce(
          (sum, row) => sum + Number(row.unpaid_amount || 0),
          0,
        ),
        kind: "money",
      });
    return values;
  }, [rows, report]);
  const ranked = useMemo(
    () =>
      [...rows]
        .sort(
          (a, b) =>
            Number(b[report.rankKey] || 0) - Number(a[report.rankKey] || 0),
        )
        .slice(0, 5),
    [rows, report],
  );
  const rankMax = Math.max(
    0,
    ...ranked.map((row) => Number(row[report.rankKey] || 0)),
  );
  const columns = report.columns.map(([key, label]) => ({
    key,
    label,
    render: (row) =>
      MONEY_FIELDS.includes(key) ? (
        <b className="report-money-value">{money(row[key])}</b>
      ) : key === report.volumeKey ? (
        <span className="report-count-value">
          {Number(row[key] || 0).toLocaleString("en-IN")}
        </span>
      ) : (
        <span className="report-label-value">{row[key] ?? "—"}</span>
      ),
  }));
  const exportExcel = () =>
    downloadXlsx(
      `${kind}-${from}-to-${to}.xlsx`,
      report.title,
      dateLabel(from),
      dateLabel(to),
      report.columns,
      rows,
      MONEY_FIELDS,
    );

  return (
    <>
      <div className="admin-page-header">
        <div>
          <span className="admin-kicker">STORE PERFORMANCE</span>
          <h1>Reports</h1>
          <p>
            Review sales and purchases over a date range, then export a
            ready-to-use Excel workbook.
          </p>
        </div>
      </div>
      <div className="report-tabs" role="tablist" aria-label="Report type">
        {Object.entries(REPORTS).map(([key, item]) => (
          <button
            key={key}
            role="tab"
            aria-selected={kind === key}
            className={kind === key ? "active" : ""}
            onClick={() => setKind(key)}
          >
            <span className="report-tab-mark" aria-hidden="true" />
            {item.title}
          </button>
        ))}
      </div>
      <section className="report-filter-card">
        <div className="report-period-copy">
          <span className="report-filter-icon" aria-hidden="true">
            ◷
          </span>
          <div>
            <b>Reporting period</b>
            <small>Choose the dates to include in this report.</small>
          </div>
        </div>
        <div className="report-date-fields">
          <label>
            From
            <input
              type="date"
              value={from}
              max={to}
              onChange={(event) => setFrom(event.target.value)}
            />
          </label>
          <span className="date-range-arrow" aria-hidden="true">
            →
          </span>
          <label>
            To
            <input
              type="date"
              value={to}
              min={from}
              onChange={(event) => setTo(event.target.value)}
            />
          </label>
          <button
            className="report-export-button"
            onClick={exportExcel}
            disabled={loading || invalidRange}
          >
            <span aria-hidden="true">↓</span> Export .xlsx
          </button>
        </div>
      </section>
      {invalidRange && (
        <Alert>Start date must be on or before the end date.</Alert>
      )}
      <Alert>{error}</Alert>
      <div
        className={`report-metrics${metrics.length === 4 ? " four-metrics" : ""}`}
      >
        {metrics.map((metric) => (
          <article key={metric.label}>
            <span className="report-metric-icon" aria-hidden="true">
              {metric.kind === "money" ? "₹" : "▦"}
            </span>
            <div>
              <small>{metric.label}</small>
              <b>
                {metric.kind === "money"
                  ? money(metric.value)
                  : Number(metric.value).toLocaleString("en-IN")}
              </b>
            </div>
          </article>
        ))}
      </div>
      <div className="report-workspace-grid">
        <section className="report-results-panel">
          <header className="report-panel-header">
            <div>
              <span className="admin-kicker">
                {dateLabel(from)} — {dateLabel(to)}
              </span>
              <h2>{report.title}</h2>
              <p>
                {rows.length} {report.subject} in this period
              </p>
            </div>
            <span className="report-updated-pill">
              <i />
              {loading ? "Updating" : "Current report"}
            </span>
          </header>
          <DataTable
            className="report-table-shell"
            columns={columns}
            rows={rows}
            empty={
              loading ? "Loading report…" : "No report data in this date range."
            }
          />
        </section>
        <aside className="report-ranking-panel">
          <header>
            <span className="admin-kicker">AT A GLANCE</span>
            <h2>Top {report.subject}</h2>
            <p>Ranked by {report.moneyLabel.toLowerCase()}.</p>
          </header>
          {ranked.length ? (
            <div className="report-rank-list">
              {ranked.map((row, index) => {
                const name = row.product_name || row.name || "Unnamed";
                const value = Number(row[report.rankKey] || 0);
                const width =
                  rankMax > 0 ? Math.max(3, (value / rankMax) * 100) : 0;
                return (
                  <div className="report-rank-item" key={`${name}-${index}`}>
                    <div className="report-rank-label">
                      <span>
                        <i>{index + 1}</i>
                        {name}
                      </span>
                      <b>{money(value)}</b>
                    </div>
                    <div className="report-rank-track">
                      <span style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="report-rank-empty">
              Top performers will appear when this report has data.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
