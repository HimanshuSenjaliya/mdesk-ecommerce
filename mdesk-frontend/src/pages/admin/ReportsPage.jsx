import { useState } from 'react';
import { reportsApi } from '../../api/admin.api';
import { REPORTS, MONEY_FIELDS } from '../../constants/reports';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import { downloadCsv } from '../../utils/csv';
import Alert from '../../components/common/Alert';
import DataTable from '../../components/common/DataTable';

export default function ReportsPage() {
  const year = new Date().getFullYear();
  const [kind, setKind] = useState('sales-by-product');
  const [from, setFrom] = useState(`${year}-01-01`);
  const [to, setTo] = useState(`${year}-12-31`);
  const { data: rows, error } = useFetch(() => reportsApi.get(kind, from, to), [kind, from, to]);

  const report = REPORTS[kind];
  const columns = report.columns.map(([key, label]) => ({
    key, label, render: r => (MONEY_FIELDS.includes(key) ? money(r[key]) : r[key])
  }));

  return (
    <>
      <h2>Reports</h2>
      <div className="tabs">
        {Object.entries(REPORTS).map(([k, r]) => (
          <button key={k} className={k === kind ? '' : 'ghost'} onClick={() => setKind(k)}>{r.title}</button>
        ))}
      </div>
      <div className="actions">
        <label>From<input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label>To<input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
        <button className="ghost" onClick={() => downloadCsv(kind + '.csv', report.columns, rows || [])}>Export CSV</button>
      </div>
      <Alert>{error}</Alert>
      <DataTable columns={columns} rows={rows || []} empty="No data for this date range." />
    </>
  );
}
