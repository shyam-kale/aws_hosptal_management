import React, { useState, useEffect } from 'react';
import { getBeds, assignBed, releaseBed } from '../services/beds';
import { getPatients } from '../services/patients';

const statusColor = { Available: '#00a86b', Occupied: '#0066cc', Reserved: '#dd6b20', Maintenance: '#718096' };
const statusBg = { Available: '#e6f9f2', Occupied: '#ebf4ff', Reserved: '#fff3e6', Maintenance: '#f7fafc' };

export default function Beds() {
  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ward, setWard] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAssign, setShowAssign] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [error, setError] = useState('');

  const wards = ['ICU', 'General', 'Pediatrics', 'Maternity', 'Emergency', 'Orthopedics'];

  useEffect(() => { 
    fetchBeds(); 
    fetchPatients();
  }, []);

  const fetchBeds = async () => {
    try {
      setLoading(true);
      const res = await getBeds();
      setBeds(res.data);
    } catch (err) {
      setError('Failed to load beds');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await getPatients();
      setPatients(res.data.filter(p => !p.assigned_bed_id)); // Only unassigned patients
    } catch (err) {
      console.error('Failed to load patients', err);
    }
  };

  const handleAssign = async (bedId) => {
    if (!selectedPatient) return;
    try {
      await assignBed(bedId, selectedPatient);
      setShowAssign(null);
      setSelectedPatient('');
      fetchBeds();
      fetchPatients();
    } catch (err) {
      setError('Failed to assign bed: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleRelease = async (bedId) => {
    if (!confirm('Release this bed?')) return;
    try {
      await releaseBed(bedId);
      fetchBeds();
      fetchPatients();
    } catch (err) {
      setError('Failed to release bed');
    }
  };

  const filtered = beds.filter(b =>
    (ward === 'All' || b.ward === ward) &&
    (statusFilter === 'All' || b.status === statusFilter)
  );

  const counts = {
    Available: beds.filter(b => b.status === 'Available').length,
    Occupied: beds.filter(b => b.status === 'Occupied').length,
    Reserved: beds.filter(b => b.status === 'Reserved').length,
    Maintenance: beds.filter(b => b.status === 'Maintenance').length,
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Bed Management</h1>
          <p style={styles.subtitle}>{beds.length} total beds across {wards.length} wards</p>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {/* Stats */}
      <div style={styles.statsRow}>
        {Object.entries(counts).map(([status, count]) => (
          <div key={status} style={{ ...styles.statCard, borderLeft: `4px solid ${statusColor[status]}` }}>
            <div style={{ ...styles.statDot, background: statusColor[status] }} />
            <div><div style={styles.statValue}>{count}</div><div style={styles.statLabel}>{status}</div></div>
            <div style={styles.statPct}>{beds.length ? Math.round(count / beds.length * 100) : 0}%</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={styles.filterRow}>
        <div style={styles.filters}>
          {['All', ...wards].map(w => (
            <button key={w} style={{ ...styles.filterBtn, ...(ward === w ? styles.filterActive : {}) }} onClick={() => setWard(w)}>{w}</button>
          ))}
        </div>
        <div style={styles.filters}>
          {['All', 'Available', 'Occupied', 'Reserved', 'Maintenance'].map(s => (
            <button key={s} style={{ ...styles.filterBtn, ...(statusFilter === s ? { ...styles.filterActive, background: statusColor[s] || '#0066cc', border: `1px solid ${statusColor[s] || '#0066cc'}` } : {}) }}
              onClick={() => setStatusFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      {/* Bed Grid */}
      {loading ? (
        <div style={styles.loading}>Loading beds...</div>
      ) : (
        <div style={styles.bedGrid}>
          {filtered.map(b => (
            <div key={b.id} style={{ ...styles.bedCard, background: statusBg[b.status], border: `1px solid ${statusColor[b.status]}30` }}>
              <div style={styles.bedTop}>
                <span style={styles.bedNum}>{b.bed_number}</span>
                <span style={{ ...styles.bedStatus, color: statusColor[b.status] }}>● {b.status}</span>
              </div>
              <div style={styles.bedWard}>{b.ward}</div>
              {b.patient_name && <div style={styles.bedPatient}>👤 {b.patient_name}</div>}
              {b.days_occupied !== null && <div style={styles.bedSince}>⏱ {b.days_occupied} days</div>}
              
              {/* Actions */}
              <div style={styles.bedActions}>
                {b.status === 'Available' && (
                  <button style={styles.assignBtn} onClick={() => setShowAssign(b.id)}>Assign</button>
                )}
                {b.status === 'Occupied' && (
                  <button style={styles.releaseBtn} onClick={() => handleRelease(b.id)}>Release</button>
                )}
              </div>

              {/* Assign Form */}
              {showAssign === b.id && (
                <div style={styles.assignForm}>
                  <select style={styles.selectPatient} value={selectedPatient} 
                    onChange={e => setSelectedPatient(e.target.value)}>
                    <option value="">Select patient</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                    ))}
                  </select>
                  <div style={styles.assignBtns}>
                    <button style={styles.confirmBtn} onClick={() => handleAssign(b.id)}>✓</button>
                    <button style={styles.cancelBtn} onClick={() => setShowAssign(null)}>✕</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', marginBottom: '4px' },
  subtitle: { color: '#718096', fontSize: '14px' },
  error: { background: '#fed7d7', color: '#9b2c2c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  loading: { padding: '40px', textAlign: 'center', color: '#718096' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '20px' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statDot: { width: '12px', height: '12px', borderRadius: '50%', flexShrink: 0 },
  statValue: { fontSize: '22px', fontWeight: '700' },
  statLabel: { fontSize: '12px', color: '#718096' },
  statPct: { marginLeft: 'auto', fontSize: '13px', color: '#718096', fontWeight: '600' },
  filterRow: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' },
  filters: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  filterBtn: { padding: '6px 14px', border: '1px solid #e2e8f0', borderRadius: '20px', background: '#fff', fontSize: '12px', cursor: 'pointer', color: '#718096' },
  filterActive: { background: '#0066cc', color: '#fff', border: '1px solid #0066cc' },
  bedGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' },
  bedCard: { borderRadius: '10px', padding: '12px', cursor: 'pointer', position: 'relative' },
  bedTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' },
  bedNum: { fontWeight: '700', fontSize: '14px' },
  bedStatus: { fontSize: '10px', fontWeight: '600' },
  bedWard: { fontSize: '11px', color: '#718096', marginBottom: '4px' },
  bedPatient: { fontSize: '11px', color: '#4a5568', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '2px' },
  bedSince: { fontSize: '10px', color: '#718096', marginBottom: '6px' },
  bedActions: { marginTop: '6px' },
  assignBtn: { width: '100%', padding: '5px', background: '#0066cc', color: '#fff', border: 'none', borderRadius: '5px', fontSize: '11px', cursor: 'pointer' },
  releaseBtn: { width: '100%', padding: '5px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '5px', fontSize: '11px', cursor: 'pointer' },
  assignForm: { marginTop: '8px', padding: '8px', background: '#fff', borderRadius: '6px', border: '1px solid #e2e8f0' },
  selectPatient: { width: '100%', padding: '6px', fontSize: '11px', border: '1px solid #e2e8f0', borderRadius: '4px', marginBottom: '6px' },
  assignBtns: { display: 'flex', gap: '4px' },
  confirmBtn: { flex: 1, padding: '5px', background: '#00a86b', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' },
  cancelBtn: { flex: 1, padding: '5px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' },
};
