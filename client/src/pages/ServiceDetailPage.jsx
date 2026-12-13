import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import LatencyChart from '../components/LatencyChart';

export default function ServiceDetailPage() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const loadData = async () => {
    try {
      const [svcRes, logsRes] = await Promise.all([
        api.get(`/services/${id}`),
        api.get(`/services/${id}/logs?limit=40`),
      ]);
      setService(svcRes.data.service);
      setLogs(logsRes.data.logs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleCheck = async () => {
    setChecking(true);
    try {
      await api.post(`/services/${id}/check`);
      await loadData();
    } finally {
      setChecking(false);
    }
  };

  if (loading) return <div className="container muted">Loading service details...</div>;
  if (!service) return <div className="container">Service not found.</div>;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <Link to="/" className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
          <div className="actions-row">
            <h2>{service.name}</h2>
            <StatusBadge status={service.status} />
          </div>
          <p className="muted">{service.url}</p>
        </div>

        <button className="btn btn-primary" disabled={checking} onClick={handleCheck}>
          <RefreshCw size={15} /> {checking ? 'Checking...' : 'Check Now'}
        </button>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Uptime</div>
          <div className="kpi-value">{service.uptimePercent !== null ? `${service.uptimePercent}%` : '—'}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Last Latency</div>
          <div className="kpi-value">{service.lastResponseTimeMs ?? '—'} ms</div>
        </div>
        <div className="card">
          <div className="kpi-label">Expected Status</div>
          <div className="kpi-value">HTTP {service.expectedStatus}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 14 }}>Response Time History</h3>
        <LatencyChart logs={logs} />
      </div>

      <div className="card table-wrap">
        <h3 style={{ marginBottom: 12 }}>Recent Ping Logs</h3>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Result</th>
              <th>HTTP Status</th>
              <th>Latency</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log._id}>
                <td>{new Date(log.checkedAt).toLocaleString()}</td>
                <td>
                  <StatusBadge status={log.isUp ? 'UP' : 'DOWN'} />
                </td>
                <td>{log.statusCode ?? '—'}</td>
                <td>{log.responseTimeMs} ms</td>
                <td className="muted">{log.errorMessage || 'Healthy'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
