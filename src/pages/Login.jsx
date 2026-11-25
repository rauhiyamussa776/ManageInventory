import React, { useState } from 'react';
import './Login.css';

const Login = ({ show, onClose, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Kama modal haijaitwa, usionyeshe chochote
  if (!show) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    // Uhakiki wa mfano (Baadaye utaunganisha na Backend/Database)
    if (username.trim() === '' || password.trim() === '') {
      setError('Tafadhali jaza Username na Password.');
      return;
    }

    if (username === 'admin' && password === '1234') {
      setError('');
      onLoginSuccess(username); // Mruhusu aingie kwenye Dashboard
    } else {
      setError('Username au Password si sahihi! (Jaribu: admin / 1234)');
    }
  };

  return (
    <div className="custom-modal-backdrop">
      <div className="login-modal-card">
        
        {/* Header ya Modal */}
        <div className="login-modal-header">
          {onClose && (
            <button 
              type="button" 
              className="btn-close btn-close-white position-absolute top-0 end-0 m-3" 
              onClick={onClose}
              aria-label="Close"
            ></button>
          )}
          <div className="mb-2">
            <i className="bi bi-box-seam fs-1 text-info"></i>
          </div>
          <h4 className="fw-bold mb-1">RAHAN SUPLIE</h4>
          <p className="small mb-0 text-white-50">Login</p>
        </div>

        {/* Mwili wa Fomu */}
        <div className="p-4">
          {error && (
            <div className="alert alert-danger py-2 small d-flex align-items-center" role="alert">
              <i className="bi bi-exclamation-circle-fill me-2"></i>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div className="mb-3">
              <label className="form-label fw-semibold small text-secondary">Username</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-person text-primary"></i>
                </span>
                <input
                  type="text"
                  className="form-control login-input border-start-0"
                  placeholder="Ingiza username (mf. admin)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="form-label fw-semibold small text-secondary">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-lock text-primary"></i>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control login-input border-start-0 border-end-0"
                  placeholder="Ingiza password (mf. 1234)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-group-text bg-light border-start-0"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Ficha password' : 'Onyesha password'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} text-muted`}></i>
                </button>
              </div>
            </div>

            {/* Kitufe cha Kuingia */}
            <button type="submit" className="btn btn-primary w-100 btn-login-submit shadow-sm">
              <i className="bi bi-box-arrow-in-right me-2"></i>Login
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Login;
