import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPatient, updatePatient, uploadDocument, getDocumentUrl } from '../services/patients';
import { getPatientAppointments, createAppointment } from '../services/appointments';

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('info');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [apptForm, setApptForm] = useState({ scheduled_at: '', reason: '' });
  const [showApptModal, setShowApptModal] = useState(false);

  useEffect(() => {
    fetchPatient();
    fetchAppointments();
  }, [id]);

  const fetchPatient = async () => {
    try {
      const res = await getPatient(id);
      setPatient(res.data);
      setForm(res.data);
    } catch {
      setError('Failed to load patient.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await getPatientAppointments(id);
      setAppointments(res.data);
    } catch {}
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await updatePatient(id, form);
      setEditing(false);
      fetchPatient();
    } catch {
      setError('Failed to update patient.');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await uploadDocument(id, file);
      fetchPatient();
    } catch {
      setError('Failed to upload document.');
    }
  };

  const handleViewDoc = async (key) => {
    try {
      const res = await getDocumentUrl(id, key);
      window.open(res.data.url, '_blank');
    } catch {
      setError('Failed to get document URL.');
    }
  };

  const handleAddAppointment = async (e) => {
    e.preventDefault();
    try {
      await createAppointment({ ...apptForm, patient_id: id });
      setShowApptModal(false);
      setApptForm({ scheduled_at: '', reason: '' });
      fetchAppointments();
    } catch {
      setError('Failed to create appointment.');
    }
  };

  const statusColor = { scheduled: 'badge-blue', completed: 'badge-green', cancelled: 'badge-red' };

  if (loading) return <div style={styles.loading}>Loading patient...</div>;
  if (!patient) return <div style={styles.loading}>Patient not found.</div>;

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/patients')}>← Back</button>
        <div style={styles.patientHeader}>
          <div style={styles.bigAvatar}>{patient.first_name?.[0]}{patient.last_name?.[0]}</div>
          <div>
            <h1 style={styles.name}>{patient.first_name} {patient.last_name}</h1>
            <p style={styles.meta}>Blood Group: <strong>{patient.blood_group || '—'}</strong> · Gender: <strong>{patient.gender}</strong></p>
          </div>
        </div>
        <button style={styles.editBtn} onClick={() => setEditing(!editing)}>
          {editing ? 'Cancel' : '✏ Edit'}
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {/* Tabs */}
      <div style={styles.tabs}>
        {['info', 'appointments', 'documents'].map(t => (
          <button key={t} style={{ ...styles.tab, ...(tab === t ? styles.tabActive : {}) }}
            onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Info Tab */}
      {tab === 'info' && (
        <div style={styles.card}>
          {editing ? (
            <form onSubmit={handleUpdate}>
              <div style={styles.formGrid}>
                {[
                  { label: 'First Name', key: 'first_name' },
                  { label: 'Last Name', key: 'last_name' },
                  { label: 'Contact', key: 'contact_number' },
                  { label: 'Email', key: 'email' },
                  { label: 'Blood Group', key: 'blood_group' },
                  { label: 'Address', key: 'address' },
                ].map(f => (
                  <div key={f.key} style={styles.field}>
                    <label style={styles.label}>{f.label}</label>
                    <input style={styles.input} value={form[f.key] || ''}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                  </div>
                ))}
                <div style={{ ...styles.field, gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Allergies</label>
                  <textarea style={{ ...styles.input, height: '80px' }} value={form.allergies || ''}
                    onChange={e => setForm({ ...form, allergies: e.target.value })} />
                </div>
                <div style={{ ...styles.field, gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Medical History</label>
                  <textarea style={{ ...styles.input, height: '100px' }} value={form.medical_history || ''}
                    onChange={e => setForm({ ...form, medical_history: e.target.value })} />
                </div>
              </div>
              <button type="submit" style={styles.saveBtn}>Save Changes</button>
            </form>
          ) : (
            <div style={styles.infoGrid}>
              {[
                { label: 'First Name', value: patient.first_name },
                { label: 'Last Name', value: patient.last_name },
                { label: 'Date of Birth', value: patient.date_of_birth },
                { label: 'Gender', value: patient.gender },
                { label: 'Blood Group', value: patient.blood_group },
                { label: 'Contact', value: patient.contact_number },
                { label: 'Email', value: patient.email },
                { label: 'Address', value: patient.address },
              ].map(f => (
                <div key={f.label} style={styles.infoItem}>
                  <div style={styles.infoLabel}>{f.label}</div>
                  <div style={styles.infoValue}>{f.value || '—'}</div>
                </div>
              ))}
              <div style={{ ...styles.infoItem, gridColumn: '1 / -1' }}>
                <div style={styles.infoLabel}>Allergies</div>
                <div style={styles.infoValue}>{patient.allergies || '—'}</div>
              </div>
              <div style={{ ...styles.infoItem, gridColumn: '1 / -1' }}>
                <div style={styles.infoLabel}>Medical History</div>
                <div style={styles.infoValue}>{patient.medical_history || '—'}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Appointments Tab */}
      {tab === 'appointments' && (
        <div style={styles.card}>
          <div style={styles.tabHeader}>
            <h3 style={styles.sectionTitle}>Appointments</h3>
            <button style={styles.addBtn} onClick={() => setShowApptModal(true)}>+ New Appointment</button>
          </div>
          {appointments.length === 0 ? (
            <div style={styles.empty}>No appointments yet</div>
          ) : (
            appointments.map(a => (
              <div key={a.id} style={styles.apptRow}>
                <div>
                  <div style={{ fontWeight: 600 }}>{new Date(a.scheduled_at).toLocaleString()}</div>
                  <div style={{ fontSize: '13px', color: '#718096' }}>{a.reason || 'No reason provided'}</div>
                </div>
                <span className={`badge ${statusColor[a.status]}`}>{a.status}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Documents Tab */}
      {tab === 'documents' && (
        <div style={styles.card}>
          <div style={styles.tabHeader}>
            <h3 style={styles.sectionTitle}>Documents</h3>
            <label style={styles.addBtn}>
              + Upload Document
              <input type="file" style={{ display: 'none' }} onChange={handleFileUpload} />
            </label>
          </div>
          {(patient.document_keys || []).length === 0 ? (
            <div style={styles.empty}>No documents uploaded</div>
          ) : (
            (patient.document_keys || []).map((key, i) => (
              <div key={i} style={styles.docRow}>
                <span>📄 {key.split('/').pop()}</span>
                <button style={styles.viewBtn} onClick={() => handleViewDoc(key)}>View</button>
              </div>
            ))
          )}
        </div>
      )}

      {/* New Appointment Modal */}
      {showApptModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3>New Appointment</h3>
              <button style={styles.closeBtn} onClick={() => setShowApptModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddAppointment}>
              <div style={styles.field}>
                <label style={styles.label}>Date & Time</label>
                <input style={styles.input} type="datetime-local" value={apptForm.scheduled_at}
                  onChange={e => setApptForm({ ...apptForm, scheduled_at: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Reason</label>
                <textarea style={{ ...styles.input, height: '80px' }} value={apptForm.reason}
                  onChange={e => setApptForm({ ...apptForm, reason: e.target.value })} />
              </div>
              <div style={styles.modalFooter}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowApptModal(false)}>Cancel</button>
                <button type="submit" style={styles.saveBtn}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  loading: { padding: '40px', textAlign: 'center', color: '#718096' },
  header: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' },
  backBtn: { background: '#fff', border: '1px solid #e2e8f0', padding: '8px 16px', borderRadius: '8px', fontSize: '14px' },
  patientHeader: { display: 'flex', alignItems: 'center', gap: '16px', flex: 1 },
  bigAvatar: { width: '56px', height: '56px', borderRadius: '50%', background: '#ebf4ff', color: '#0066cc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '18px' },
  name: { fontSize: '22px', fontWeight: '700' },
  meta: { fontSize: '14px', color: '#718096', marginTop: '4px' },
  editBtn: { background: '#fff', border: '1px solid #e2e8f0', padding: '8px 16px', borderRadius: '8px', fontSize: '14px' },
  error: { background: '#fed7d7', color: '#9b2c2c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  tabs: { display: 'flex', gap: '4px', marginBottom: '16px', background: '#fff', padding: '4px', borderRadius: '10px', width: 'fit-content', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  tab: { padding: '8px 20px', border: 'none', background: 'transparent', borderRadius: '8px', fontSize: '14px', color: '#718096', cursor: 'pointer' },
  tabActive: { background: '#0066cc', color: '#fff' },
  card: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  infoItem: {},
  infoLabel: { fontSize: '12px', color: '#718096', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' },
  infoValue: { fontSize: '15px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '500', color: '#4a5568', marginBottom: '6px' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' },
  saveBtn: { padding: '10px 24px', background: '#0066cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  tabHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  sectionTitle: { fontSize: '16px', fontWeight: '600' },
  addBtn: { background: '#0066cc', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  apptRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #f0f4f8' },
  docRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f0f4f8' },
  viewBtn: { background: '#ebf4ff', color: '#0066cc', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '32px', color: '#718096' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal: { background: '#fff', borderRadius: '16px', padding: '32px', width: '460px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  closeBtn: { background: 'none', border: 'none', fontSize: '18px', color: '#718096', cursor: 'pointer' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' },
  cancelBtn: { padding: '10px 20px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '14px', cursor: 'pointer' },
};
