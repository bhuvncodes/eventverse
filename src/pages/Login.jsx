import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', rollNo: '', year: '1', branch: '', section: ''
  });
  
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleToggle = () => setIsLogin(!isLogin);
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await signup({ ...formData, role });
      }
      navigate('/');
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass-panel animate-fade-in" style={styles.card}>
        <div style={styles.header}>
          <h2 className="text-gradient-primary" style={{ fontSize: '2rem' }}>EventVerse</h2>
          <p style={{ color: 'var(--text-muted)' }}>AI-Powered Unified Event Management</p>
        </div>

        <div style={styles.roleTabs}>
          {['student', 'faculty', 'admin'].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              style={{
                ...styles.roleTab,
                background: role === r ? 'var(--primary)' : 'transparent',
                borderColor: role === r ? 'var(--primary)' : 'var(--glass-border)'
              }}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <div className="input-group">
              <label>Full Name</label>
              <input type="text" name="name" className="input-field" placeholder="John Doe" onChange={handleChange} required={!isLogin} />
            </div>
          )}
          
          <div className="input-group">
            <label>Email Address</label>
            <input type="email" name="email" className="input-field" placeholder="user@college.edu" onChange={handleChange} required />
          </div>
          
          <div className="input-group">
            <label>Password</label>
            <input type="password" name="password" className="input-field" placeholder="••••••••" onChange={handleChange} required />
          </div>

          {!isLogin && role === 'student' && (
            <div style={styles.grid}>
              <div className="input-group">
                <label>Roll No</label>
                <input type="text" name="rollNo" className="input-field" placeholder="20XX0001" onChange={handleChange} required={!isLogin} />
              </div>
              <div className="input-group">
                <label>Year</label>
                <select name="year" className="input-field" onChange={handleChange} required={!isLogin}>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>
              <div className="input-group">
                <label>Branch</label>
                <input type="text" name="branch" className="input-field" placeholder="e.g. CSE" onChange={handleChange} required={!isLogin} />
              </div>
              <div className="input-group">
                <label>Section</label>
                <input type="text" name="section" className="input-field" placeholder="e.g. A" onChange={handleChange} required={!isLogin} />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '1rem' }}>
            {isLogin ? <><LogIn size={20} /> Login</> : <><UserPlus size={20} /> Sign Up</>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button type="button" onClick={handleToggle} style={{ color: 'var(--secondary)', background: 'none', fontWeight: 'bold' }}>
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  card: {
    width: '100%',
    maxWidth: '480px',
    padding: '2.5rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  roleTabs: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
    background: 'rgba(0,0,0,0.2)',
    padding: '0.5rem',
    borderRadius: '12px',
  },
  roleTab: {
    flex: 1,
    padding: '0.75rem',
    borderRadius: '8px',
    color: 'white',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    border: '1px solid transparent',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  }
};

export default Login;
