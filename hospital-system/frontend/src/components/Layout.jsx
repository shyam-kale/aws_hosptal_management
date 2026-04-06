import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/patients', label: 'Patients', icon: '👥' },
  { path: '/appointments', label: 'Appointments', icon: '📅' },
  { path: '/doctors', label: 'Doctors', icon: '👨‍⚕️' },
  { path: '/beds', label: 'Bed Management', icon: '🛏️' },
  { path: '/billing', label: 'Billing', icon: '💳' },
  { path: '/reports', label: 'Reports', icon: '📈' },
];

export default function Layout({ children, user, onLogout }) {
  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarTop}>
          <div style={styles.brand}>
            <span style={styles.brandIcon}>🏥</span>
            <div>
              <div style={styles.brandName}>MediCare</div>
              <div style={styles.brandSub}>Hospital System</div>
            </div>
          </div>

          <nav style={styles.nav}>
            <div style={styles.navSection}>MAIN MENU</div>
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                style={({ isActive }) => ({
                  ...styles.navItem,
                  ...(isActive ? styles.navItemActive : {})
                })}
              >
                <span style={styles.navIcon}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div style={styles.sidebarBottom}>
          <div style={styles.userCard}>
            <div style={styles.avatar}>{user.name?.[0]?.toUpperCase() || 'U'}</div>
            <div>
              <div style={styles.userName}>{user.name}</div>
              <div style={styles.userRole}>{user.role}</div>
            </div>
          </div>
          <button style={styles.logoutBtn} onClick={onLogout}>⬅ Logout</button>
        </div>
      </aside>

      {/* Main content */}
      <main style={styles.main}>
        <div style={styles.content}>{children}</div>
      </main>
    </div>
  );
}

const styles = {
  shell: { display: 'flex', minHeight: '100vh' },
  sidebar: {
    width: '260px', background: '#0a1628', color: '#fff',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100
  },
  sidebarTop: { padding: '24px 0' },
  brand: { display: 'flex', alignItems: 'center', gap: '12px', padding: '0 24px 24px' },
  brandIcon: { fontSize: '28px' },
  brandName: { fontWeight: '700', fontSize: '18px' },
  brandSub: { fontSize: '11px', color: '#64748b' },
  nav: { display: 'flex', flexDirection: 'column', gap: '2px', padding: '0 12px' },
  navSection: { fontSize: '10px', color: '#475569', fontWeight: '600', letterSpacing: '1px', padding: '8px 12px 4px' },
  navItem: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '11px 16px', borderRadius: '8px', fontSize: '14px',
    color: '#94a3b8', transition: 'all 0.2s'
  },
  navItemActive: { background: '#0066cc', color: '#fff' },
  navIcon: { fontSize: '18px', width: '24px', textAlign: 'center' },
  sidebarBottom: { padding: '16px' },
  userCard: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: '#1e293b', borderRadius: '10px', marginBottom: '8px' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: '#0066cc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px' },
  userName: { fontSize: '13px', fontWeight: '600' },
  userRole: { fontSize: '11px', color: '#64748b', textTransform: 'capitalize' },
  logoutBtn: { width: '100%', padding: '10px', background: 'transparent', border: '1px solid #1e293b', color: '#64748b', borderRadius: '8px', fontSize: '13px' },
  main: { marginLeft: '260px', flex: 1, minHeight: '100vh' },
  content: { padding: '32px' }
};
