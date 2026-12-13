import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import ServiceModal from '../components/ServiceModal';

export default function DashboardPage() {
  const [summary, setSummary] = useState({
    totalServices: 0,
    servicesUp: 0,
    openIncidents: 0,
    avgLatencyMs: 0,
  });
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingId, setCheckingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredServices = services.filter((svc) => {
    const matchText =
      !searchQuery ||
      svc.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.url?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus =
      statusFilter === 'ALL' || svc.status === statusFilter;
    return matchText && matchStatus;
  });

  const fetchDashboard = async () => {
    try {
      setError('');
      const res = await api.get('/services');
      setSummary(res.data.summary);
      setServices(res.data.services);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleAddService = async (payload) => {
    await api.post('/services', payload);
    await fetchDashboard();
  };

  const handleCheckNow = async (id) => {
    setCheckingId(id);
    try {
      await api.post(`/services/${id}/check`);
      await fetchDashboard();
    } finally {
      setCheckingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this monitored service and its logs?')) return;
    await api.delete(`/services/${id}`);
    await fetchDashboard();
  };

  const handleToggleActive = async (id) => {
    setTogglingId(id);
    try {
      await api.put(`/services/${id}`, { isActive: !services.find((s) => s._id === id)?.isActive });
      await fetchDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update service');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>Monitoring Dashboard</h2>
          <p className="muted">Live endpoint health, latency, and incident overview</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Service
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Total Services</div>
          <div className="kpi-value">{summary.totalServices}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Services Up</div>
          <div className="kpi-value" style={{ color: '#86efac' }}>
            {summary.servicesUp}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Open Incidents</div>
          <div className="kpi-value" style={{ color: summary.openIncidents > 0 ? '#fca5a5' : '#f1f5f9' }}>
            {summary.openIncidents}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Avg Latency</div>
          <div className="kpi-value">{summary.avgLatencyMs} ms</div>
        </div>
      </div>

      <div className="actions-row" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search by name or URL..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, minWidth: 180 }}
        />
        <button
          className={statusFilter === 'ALL' ? 'btn btn-primary' : 'btn btn-secondary'}
          onClick={() => setStatusFilter('ALL')}
        >
          ALL
        </button>
        <button
          className={statusFilter === 'UP' ? 'btn btn-primary' : 'btn btn-secondary'}
          onClick={() => setStatusFilter('UP')}
        >
          UP
        </button>
        <button
          className={statusFilter === 'DOWN' ? 'btn btn-primary' : 'btn btn-secondary'}
          onClick={() => setStatusFilter('DOWN')}
        >
          DOWN
        </button>
      </div>

      <div className="card table-wrap">
        {loading ? (
          <p className="muted">Loading services...</p>
        ) : services.length === 0 ? (
          <p className="muted">No monitored services yet. Click "Add Service" to start monitoring an endpoint.</p>
        ) : filteredServices.length === 0 ? (
          <p className="muted">No services match your current filter.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Status</th>
                <th>Uptime</th>
                <th>Latency</th>
                <th>Interval</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.map((svc) => (
                <tr key={svc._id}>
                  <td>
                    <Link to={`/services/${svc._id}`} style={{ fontWeight: 600 }}>
                      {svc.name}
                      {svc.isActive === false && <span className="muted" style={{ marginLeft: 8 }}> (Paused)</span>}
                    </Link>
                    <div className="muted">{svc.url}</div>
                  </td>
                  <td>
                    <StatusBadge status={svc.status} />
                  </td>
                  <td>{svc.uptimePercent !== null ? `${svc.uptimePercent}%` : '—'}</td>
                  <td>{svc.lastResponseTimeMs !== null ? `${svc.lastResponseTimeMs} ms` : '—'}</td>
                  <td>Every {svc.intervalMinutes}m</td>
                  <td>
                    <div className="actions-row">
                      <button
                        className="btn btn-secondary"
                        disabled={checkingId === svc._id}
                        onClick={() => handleCheckNow(svc._id)}
                      >
                        <RefreshCw size={14} /> {checkingId === svc._id ? 'Checking...' : 'Check'}
                      </button>
                      <button
                        className="btn btn-secondary"
                        disabled={togglingId === svc._id}
                        onClick={() => handleToggleActive(svc._id)}
                      >
                        {togglingId === svc._id ? '...' : (svc.isActive === false ? 'Resume' : 'Pause')}
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(svc._id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && <ServiceModal onClose={() => setShowModal(false)} onSubmit={handleAddService} />}
    </div>
  );
}
