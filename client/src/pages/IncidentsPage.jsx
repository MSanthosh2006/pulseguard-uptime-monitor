import { useEffect, useState } from 'react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [notesDraft, setNotesDraft] = useState({});
  const [savingId, setSavingId] = useState(null);

  const loadIncidents = async (statusFilter = filter) => {
    const query = statusFilter === 'ALL' ? '' : `?status=${statusFilter}`;
    const res = await api.get(`/incidents${query}`);
    setIncidents(res.data.incidents);
    const drafts = {};
    res.data.incidents.forEach((inc) => {
      drafts[inc._id] = inc.resolutionNotes || '';
    });
    setNotesDraft(drafts);
  };

  useEffect(() => {
    loadIncidents(filter);
  }, [filter]);

  const handleSaveNotes = async (id, markResolved = false) => {
    setSavingId(id);
    try {
      await api.patch(`/incidents/${id}`, {
        resolutionNotes: notesDraft[id] || '',
        ...(markResolved ? { status: 'RESOLVED' } : {}),
      });
      await loadIncidents(filter);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>Incidents & Postmortems</h2>
          <p className="muted">Automatically recorded outages and resolution notes</p>
        </div>
        <div className="actions-row">
          {['ALL', 'OPEN', 'RESOLVED'].map((status) => (
            <button
              key={status}
              className={`btn ${filter === status ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {incidents.length === 0 ? (
        <div className="card muted">No incidents recorded for this filter.</div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {incidents.map((inc) => (
            <div className="card" key={inc._id}>
              <div className="page-header" style={{ marginBottom: 8 }}>
                <div className="actions-row">
                  <strong>{inc.serviceId?.name || 'Deleted Service'}</strong>
                  <StatusBadge status={inc.status} />
                </div>
                <span className="muted">
                  Started: {new Date(inc.startedAt).toLocaleString()}
                  {inc.durationSeconds ? ` • Duration: ${inc.durationSeconds}s` : ''}
                </span>
              </div>

              <p style={{ marginBottom: 10 }}>
                <span className="muted">Cause: </span>
                {inc.cause}
              </p>

              <div className="form-group">
                <label>Postmortem / Resolution Notes</label>
                <textarea
                  rows={2}
                  placeholder="Document root cause and fix..."
                  value={notesDraft[inc._id] ?? ''}
                  onChange={(e) => setNotesDraft({ ...notesDraft, [inc._id]: e.target.value })}
                />
              </div>

              <div className="actions-row">
                <button
                  className="btn btn-secondary"
                  disabled={savingId === inc._id}
                  onClick={() => handleSaveNotes(inc._id, false)}
                >
                  Save Notes
                </button>
                {inc.status === 'OPEN' && (
                  <button
                    className="btn btn-primary"
                    disabled={savingId === inc._id}
                    onClick={() => handleSaveNotes(inc._id, true)}
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
