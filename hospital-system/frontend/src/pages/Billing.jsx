import React, { useState } from 'react';

const initialBills = [
  { id: 'INV-001', patient: 'Rahul Sharma', date: '2026-04-01', amount: 15000, paid: 15000, status: 'Paid', items: ['Consultation', 'Blood Test', 'X-Ray'] },
  { id: 'INV-002', patient: 'Priya Patel', date: '2026-04-02', amount: 8500, paid: 0, status: 'Pending', items: ['Consultation', 'MRI Scan'] },
  { id: 'INV-003', patient: 'Amit Kumar', date: '2026-04-03', amount: 32000, paid: 20000, status: 'Partial', items: ['Surgery', 'ICU - 2 days', 'Medicines'] },
  { id: 'INV-004', patient: 'Sunita Verma', date: '2026-04-04', amount: 5000, paid: 5000, status: 'Paid', items: ['Consultation', 'Medicines'] },
  { id: 'INV-005', patient: 'Kiran Patel', date: '2026-04-05', amount: 12000, paid: 0, status: 'Pending', items: ['Chemotherapy', 'Lab Tests'] },
];

const statusColor = { Paid: 'badge-green', Pending: 'badge-red', Partial: 'badge-yellow' };

export default function Billing() {
  const [bills, setBills] = useState(initialBills);
  const [filter, setFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ patient: '', amount: '', items: '', date: new Date().toISOString().split('T')[0] });

  const filtered = filter === 'All' ? bills : bills.filter(b => b.status === filter);

  const totalRevenue = bills.reduce((s, b) => s + b.paid, 0);
  const totalPending = bills.reduce((s, b) => s + (b.amount - b.paid), 0);

  const handleAdd = (e) => {
    e.preventDefault();
    const amt = parseInt(form.amount);
    setBills([...bills, {
      id: `INV-00${bills.length + 1}`,
      patient: form.patient,
      date: form.date,
      amount: amt,
      paid: 0,
      status: 'Pending',
      items: form.items.split(',').map(i => i.trim())
    }]);
    setShowModal(false);
    setForm({ patient: '', amount: '', items: '', date: new Date().toISOString().split('T')[0] });
  };

  const markPaid = (id) => {
    setBills(bills.map(b => b.id === id ? { ...b, paid: b.amount, status: 'Paid' } : b));
    setSelected(null);
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Billing & Invoices</h1>
          <p style={styles.subtitle}>{bills.length} total invoices</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowModal(true)}>+ New Invoice</button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: '💰', color: '#00a86b', bg: '#e6f9f2' },
          { label: 'Pending Amount', value: `₹${totalPending.toLocaleString()}`, icon: '⏳', color: '#dd6b20', bg: '#fff3e6' },
          { label: 'Paid Invoices', value: bills.filter(b => b.status === 'Paid').length, icon: '✅', color: '#0066cc', bg: '#ebf4ff' },
          { label: 'Pending Invoices', value: bills.filter(b => b.status !== 'Paid').length, icon: '📋', color: '#7c3aed', bg: '#f3f0ff' },
        ].map(s => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: s.bg, color: s.color }}>{s.icon}</div>
            <div><div style={styles.statValue}>{s.value}</div><div style={styles.statLabel}>{s.label}</div></div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={styles.filterRow}>
        {['All', 'Paid', 'Pending', 'Partial'].map(f => (
          <button key={f} style={{ ...styles.filterBtn, ...(filter === f ? styles.filterActive : {}) }} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {/* Table */}
      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {['Invoice', 'Patient', 'Date', 'Amount', 'Paid', 'Balance', 'Status', 'Actions'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.id} style={styles.tr}>
                <td style={styles.td}><strong>{b.id}</strong></td>
                <td style={styles.td}>{b.patient}</td>
                <td style={styles.td}>{b.date}</td>
                <td style={styles.td}>₹{b.amount.toLocaleString()}</td>
                <td style={styles.td}>₹{b.paid.toLocaleString()}</td>
                <td style={{ ...styles.td, color: b.amount - b.paid > 0 ? '#e53e3e' : '#00a86b', fontWeight: '600' }}>
                  ₹{(b.amount - b.paid).toLocaleString()}
                </td>
                <td style={styles.td}><span className={`badge ${statusColor[b.status]}`}>{b.status}</span></td>
                <td style={styles.td}>
                  <button style={styles.viewBtn} onClick={() => setSelected(b)}>View</button>
                  {b.status !== 'Paid' && <button style={styles.payBtn} onClick={() => markPaid(b.id)}>Mark Paid</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Detail Modal */}
      {selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3>Invoice {selected.id}</h3>
              <button style={styles.closeBtn} onClick={() => setSelected(null)}>✕</button>
            </div>
            <div style={styles.invoiceDetail}>
              <div style={styles.invoiceRow}><span>Patient</span><strong>{selected.patient}</strong></div>
              <div style={styles.invoiceRow}><span>Date</span><strong>{selected.date}</strong></div>
              <div style={styles.invoiceRow}><span>Status</span><span className={`badge ${statusColor[selected.status]}`}>{selected.status}</span></div>
              <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
              <div style={styles.itemsTitle}>Items</div>
              {selected.items.map((item, i) => <div key={i} style={styles.itemRow}>• {item}</div>)}
              <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
              <div style={styles.invoiceRow}><span>Total Amount</span><strong>₹{selected.amount.toLocaleString()}</strong></div>
              <div style={styles.invoiceRow}><span>Paid</span><strong style={{ color: '#00a86b' }}>₹{selected.paid.toLocaleString()}</strong></div>
              <div style={styles.invoiceRow}><span>Balance</span><strong style={{ color: '#e53e3e' }}>₹{(selected.amount - selected.paid).toLocaleString()}</strong></div>
            </div>
            {selected.status !== 'Paid' && (
              <button style={{ ...styles.addBtn, width: '100%', marginTop: '16px' }} onClick={() => markPaid(selected.id)}>Mark as Paid</button>
            )}
          </div>
        </div>
      )}

      {/* New Invoice Modal */}
      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}><h3>New Invoice</h3><button style={styles.closeBtn} onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={handleAdd}>
              {[{ label: 'Patient Name', key: 'patient' }, { label: 'Total Amount (₹)', key: 'amount', type: 'number' }, { label: 'Date', key: 'date', type: 'date' }].map(f => (
                <div key={f.key} style={{ marginBottom: '16px' }}>
                  <label style={styles.label}>{f.label}</label>
                  <input style={styles.input} type={f.type || 'text'} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
                </div>
              ))}
              <div style={{ marginBottom: '16px' }}>
                <label style={styles.label}>Items (comma separated)</label>
                <input style={styles.input} placeholder="Consultation, Blood Test, X-Ray" value={form.items} onChange={e => setForm({ ...form, items: e.target.value })} required />
              </div>
              <div style={styles.modalFooter}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" style={styles.addBtn}>Create Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', marginBottom: '4px' },
  subtitle: { color: '#718096', fontSize: '14px' },
  addBtn: { background: '#0066cc', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '20px' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon: { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' },
  statValue: { fontSize: '18px', fontWeight: '700' },
  statLabel: { fontSize: '12px', color: '#718096' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '16px' },
  filterBtn: { padding: '7px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '13px', cursor: 'pointer', color: '#718096' },
  filterActive: { background: '#0066cc', color: '#fff', border: '1px solid #0066cc' },
  tableCard: { background: '#fff', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f0f4f8' },
  td: { padding: '13px 16px', fontSize: '14px' },
  viewBtn: { background: '#ebf4ff', color: '#0066cc', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', marginRight: '6px', cursor: 'pointer' },
  payBtn: { background: '#e6f9f2', color: '#00a86b', border: 'none', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal: { background: '#fff', borderRadius: '16px', padding: '32px', width: '480px', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  closeBtn: { background: 'none', border: 'none', fontSize: '18px', color: '#718096', cursor: 'pointer' },
  invoiceDetail: { display: 'flex', flexDirection: 'column', gap: '12px' },
  invoiceRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px' },
  itemsTitle: { fontWeight: '600', fontSize: '14px', marginBottom: '8px' },
  itemRow: { fontSize: '13px', color: '#4a5568', marginBottom: '4px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '500', color: '#4a5568', marginBottom: '6px' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' },
  cancelBtn: { padding: '10px 20px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '14px', cursor: 'pointer' },
};
