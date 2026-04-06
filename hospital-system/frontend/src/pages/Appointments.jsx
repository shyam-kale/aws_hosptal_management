import React, { useState, useEffect } from 'react';
import { getAppointments, createAppointment, updateAppointment } from '../services/appointments';
import { getPatients } from '../services/patients';
import { useNavigate } from 'react-router-dom';

const statusColor = { scheduled: 'badge-blue', completed: 'badge-green', cancelled: 'badge-red' };

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ patient_id: '', scheduled_at: '', reason: '', notes: '' });
  const navigate = useNavigate();

  useEffect(() => { 
    fetchAppointments(); 
    fetchPatients();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await getAppointments();
      setAppointments(res.data);
    } catch {
      setError('Failed to load appointments. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await getPatients();
      setPatients(res.data);
    } catch (err) {
      console.error('Failed to load patients', err);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateAppointment(id, { status });
      fetchAppointments();
    } catch {
      setError('Failed to update appointment.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAppointment(formData);
      setShowForm(false);
      setFormData({ patient_id: '', scheduled_at: '', reason: '', notes: '' });
      fetchAppointments();
    } catch (err) {
      setError('Failed to create appointment: ' + (err.response?.data?.detail || err.message));
    }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Appointments</h1>
          <p style={styles.subtitle}>{appointments.length} total appointments</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ New Appointment'}
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {/* Create Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Schedule New Appointment</h3>
          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Patient *</label>
                <select style={styles.input} value={formData.patient_id} 
                  onChange={e => setFormData({...formData, patient_id: e.target.value})} required>
                  <option value="">Select patient</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                  ))}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Date & Time *</label>
                <input style={styles.input} type="datetime-local" value={formData.scheduled_at}
                  onChange={e => setFormData({...formData, scheduled_at: e.target.value})} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Reason</label>
                <input style={styles.input} placeholder="e.g., Regular checkup" value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Notes</label>
                <input style={styles.input} placeholder="Additional notes" value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>
            </div>
            <button style={styles.submitBtn} type="submit">Create Appointment</button>
          </form>
        </div>
      )}

      {/* Filter tabs */}
      <div style={styles.filters}>
        {['all', 'scheduled', 'completed', 'cancelled'].map(f => (
          <button key={f} style={{ ...styles.filterBtn, ...(filter === f ? styles.filterActive : {}) }}
            onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div style={styles.tableCard}>
        {loading ? (
          <div style={styles.loading}>Loading appointments...</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Patient', 'Scheduled At', 'Reason', 'Notes', 'Status', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => {
                const patient = patients.find(p => p.id === a.patient_id);
                return (
                  <tr key={a.id} style={styles.tr}>
                    <td style={styles.td}>
                      {patient ? (
                        <button style={styles.linkBtn} onClick={() => navigate(`/patients/${a.patient_id}`)}>
                          {patient.first_name} {patient.last_name}
                        </button>
                      ) : (
                        <span>{a.patient_id?.slice(0, 8)}...</span>
                      )}
                    </td>
                    <td style={styles.td}>{new Date(a.scheduled_at).toLocaleString()}</td>
                    <td style={styles.td}>{a.reason || '—'}</td>
                    <td style={styles.td}>{a.notes || '—'}</td>
                    <td style={styles.td}><span className={`badge ${statusColor[a.status]}`}>{a.status}</span></td>
                    <td style={styles.td}>
                      {a.status === 'scheduled' && (
                        <>
                          <button style={styles.completeBtn} onClick={() => handleStatusChange(a.id, 'completed')}>Complete</button>
                          <button style={styles.cancelBtn} onClick={() => handleStatusChange(a.id, 'cancelled')}>Cancel</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && <div style={styles.empty}>No appointments found</div>}
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', marginBottom: '4px' },
  subtitle: { color: '#718096', fontSize: '14px' },
  addBtn: { background: '#0066cc', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  error: { background: '#fed7d7', color: '#9b2c2c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '18px', fontWeight: '600', marginBottom: '16px' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#4a5568' },
  input: { padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px' },
  submitBtn: { background: '#0066cc', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  filters: { display: 'flex', gap: '8px', marginBottom: '16px' },
  filterBtn: { padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '13px', cursor: 'pointer', color: '#718096' },
  filterActive: { background: '#0066cc', color: '#fff', border: '1px solid #0066cc' },
  tableCard: { background: '#fff', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' },
  loading: { padding: '40px', textAlign: 'center', color: '#718096' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f0f4f8' },
  td: { padding: '14px 16px', fontSize: '14px' },
  linkBtn: { background: 'none', border: 'none', color: '#0066cc', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' },
  completeBtn: { background: '#c6f6d5', color: '#276749', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', marginRight: '6px', cursor: 'pointer' },
  cancelBtn: { background: '#fed7d7', color: '#9b2c2c', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '40px', color: '#718096' },
};
