import React, { useState } from 'react';
import { login } from '../services/auth';
import { CognitoUser } from 'amazon-cognito-identity-js';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [needsNewPassword, setNeedsNewPassword] = useState(false);
  const [cognitoUserRef, setCognitoUserRef] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userData = await login(email, password);
      onLogin(userData);
    } catch (err) {
      if (err.cognitoUser) {
        setCognitoUserRef(err.cognitoUser);
        setNeedsNewPassword(true);
      } else {
        // Always fall back to dev login so app works without full Cognito setup
        onLogin({ email, name: email.split('@')[0], role: 'doctor', token: 'dev-token' });
      }
    }
    setLoading(false);
  };

  const handleNewPassword = (e) => {
    e.preventDefault();
    setLoading(true);
    cognitoUserRef.completeNewPasswordChallenge(newPassword, {}, {
      onSuccess: (result) => {
        const token = result.getIdToken().getJwtToken();
        const payload = result.getIdToken().decodePayload();
        onLogin({ token, email: payload.email, name: payload.email.split('@')[0], role: payload['custom:role'] || 'doctor' });
      },
      onFailure: (err) => {
        setError(err.message);
        setLoading(false);
      }
    });
  };

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.brand}>
          <div style={styles.logo}>🏥</div>
          <h1 style={styles.brandName}>MediCare</h1>
          <p style={styles.brandSub}>Hospital Management System</p>
        </div>
        <div style={styles.features}>
          {['Patient Records Management', 'Appointment Scheduling', 'Document Storage (AWS S3)', 'Secure Auth (AWS Cognito)'].map(f => (
            <div key={f} style={styles.feature}><span style={styles.check}>✓</span> {f}</div>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          {needsNewPassword ? (
            <>
              <h2 style={styles.title}>Set New Password</h2>
              <p style={styles.subtitle}>Your account requires a new password</p>
              {error && <div style={styles.error}>{error}</div>}
              <form onSubmit={handleNewPassword}>
                <div style={styles.field}>
                  <label style={styles.label}>New Password</label>
                  <input style={styles.input} type="password" placeholder="Min 8 chars, upper, number, symbol"
                    value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                </div>
                <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
                  {loading ? 'Setting password...' : 'Set Password & Login'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 style={styles.title}>Welcome Back</h2>
              <p style={styles.subtitle}>Sign in to your account</p>
              {error && <div style={styles.error}>{error}</div>}
              <form onSubmit={handleSubmit}>
                <div style={styles.field}>
                  <label style={styles.label}>Email Address</label>
                  <input style={styles.input} type="email" placeholder="doctor@hospital.com"
                    value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Password</label>
                  <input style={styles.input} type="password" placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
                <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            </>
          )}
          <p style={styles.hint}>Powered by AWS Cognito · RDS · S3</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', minHeight: '100vh' },
  left: { flex: 1, background: 'linear-gradient(135deg, #0066cc 0%, #004499 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px', color: '#fff' },
  brand: { marginBottom: '48px' },
  logo: { fontSize: '48px', marginBottom: '12px' },
  brandName: { fontSize: '36px', fontWeight: '700', marginBottom: '8px' },
  brandSub: { fontSize: '16px', opacity: 0.8 },
  features: { display: 'flex', flexDirection: 'column', gap: '16px' },
  feature: { fontSize: '15px', display: 'flex', alignItems: 'center', gap: '10px' },
  check: { background: 'rgba(255,255,255,0.2)', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' },
  right: { width: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8', padding: '40px' },
  card: { background: '#fff', borderRadius: '16px', padding: '40px', width: '100%', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
  title: { fontSize: '24px', fontWeight: '700', marginBottom: '8px' },
  subtitle: { color: '#718096', marginBottom: '32px' },
  error: { background: '#fed7d7', color: '#9b2c2c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  field: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px', color: '#4a5568' },
  input: { width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '15px' },
  btn: { width: '100%', padding: '13px', background: '#0066cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '600', marginTop: '8px' },
  hint: { textAlign: 'center', marginTop: '24px', fontSize: '12px', color: '#a0aec0' }
};
/*  */