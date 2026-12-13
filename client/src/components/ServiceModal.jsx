import { useState } from 'react';

export default function ServiceModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    url: '',
    method: 'GET',
    intervalMinutes: 5,
    expectedStatus: 200,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit({ ...form, url: form.url.trim() });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add service');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="card modal-card">
        <div className="page-header" style={{ marginBottom: 14 }}>
          <h3>Add Monitored Service</h3>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Service Name</label>
            <input
              required
              placeholder="e.g., GitHub API"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Endpoint URL</label>
            <input
              required
              type="url"
              placeholder="https://api.github.com"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
            />
          </div>

          <div className="actions-row" style={{ gap: 12 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>HTTP Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
              >
                <option value="GET">GET</option>
                <option value="HEAD">HEAD</option>
              </select>
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <label>Interval (min)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.intervalMinutes}
                onChange={(e) => setForm({ ...form, intervalMinutes: Number(e.target.value) })}
              />
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <label>Expected Status</label>
              <input
                type="number"
                min={100}
                max={599}
                value={form.expectedStatus}
                onChange={(e) => setForm({ ...form, expectedStatus: Number(e.target.value) })}
              />
            </div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving} style={{ width: '100%', justifyContent: 'center' }}>
            {saving ? 'Adding & Checking...' : 'Add Service'}
          </button>
        </form>
      </div>
    </div>
  );
}
