
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ toggleSidebar }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [adminName, setAdminName] = useState('Admin');
  const [adminEmail, setAdminEmail] = useState('admin@myinventory.com');

  const [profileImg, setProfileImg] = useState(
    'https://ui-avatars.com/api/?name=Admin&background=0D6EFD&color=fff'
  );

  const [passwords, setPasswords] = useState({
    current: '',
    newPass: '',
    confirmPass: ''
  });

  const [passMessage, setPassMessage] = useState({
    type: '',
    text: ''
  });

  const navigate = useNavigate();

  // Live Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const formattedTime = currentTime.toLocaleTimeString('en-GB');

  // Profile Image Upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setProfileImg(URL.createObjectURL(file));
    }
  };

  // Change Password
  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (passwords.newPass !== passwords.confirmPass) {
      setPassMessage({
        type: 'danger',
        text: 'New passwords do not match!'
      });
      return;
    }

    if (passwords.newPass.length < 4) {
      setPassMessage({
        type: 'danger',
        text: 'Password must be at least 4 characters.'
      });
      return;
    }

    setPassMessage({
      type: 'success',
      text: 'Password updated successfully!'
    });

    setTimeout(() => {
      setShowPasswordModal(false);
      setPassMessage({ type: '', text: '' });

      setPasswords({
        current: '',
        newPass: '',
        confirmPass: ''
      });
    }, 1200);
  };

  // Logout
  const handleLogout = () => {
    setDropdownOpen(false);
    navigate('/');
  };

  return (
    <>
      <header className="top-navbar d-flex justify-content-between align-items-center shadow-sm">

        {/* Left Section */}
        <div className="d-flex align-items-center gap-2 gap-sm-3">

          <button
            className="btn btn-light border d-lg-none"
            onClick={toggleSidebar}
            aria-label="Toggle Menu"
          >
            <i className="bi bi-list fs-4 text-primary"></i>
          </button>

          {/* Live Clock */}
          <div className="d-flex align-items-center bg-light px-3 py-2 rounded-pill border">
            <i className="bi bi-clock-history text-primary me-2"></i>

            <span className="small fw-semibold text-secondary d-none d-md-inline me-2">
              {formattedDate} |
            </span>

            <span className="small fw-bold text-dark">
              {formattedTime}
            </span>
          </div>
        </div>

        {/* Right Section */}
        <div className="position-relative">

          <button
            className="btn btn-light bg-transparent border-0 d-flex align-items-center gap-2 p-1 rounded-pill"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <img
              src={profileImg}
              alt="Admin Avatar"
              className="rounded-circle border border-2 border-primary shadow-sm"
              width="40"
              height="40"
              style={{ objectFit: 'cover' }}
            />

            <div className="text-start d-none d-sm-block">
              <div className="fw-bold small text-dark lh-1">
                {adminName}
              </div>

              <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                Administrator
              </small>
            </div>

            <i className={`bi bi-chevron-${dropdownOpen ? 'up' : 'down'} small text-muted ms-1`}></i>
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div className="profile-dropdown-menu">

              <div className="px-3 py-2 bg-light border-bottom">
                <div className="fw-bold small text-dark">
                  {adminName}
                </div>

                <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                  {adminEmail}
                </div>
              </div>

              <button
                className="profile-dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  setShowProfileModal(true);
                }}
              >
                <i className="bi bi-person-circle me-2 text-primary fs-6"></i>
                Change Profile
              </button>

              <button
                className="profile-dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  setShowPasswordModal(true);
                }}
              >
                <i className="bi bi-shield-lock me-2 text-success fs-6"></i>
                Change Password
              </button>

              <div className="border-top my-1"></div>

              <button
                className="profile-dropdown-item text-danger fw-semibold"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-2 fs-6"></i>
                Logout
              </button>

            </div>
          )}
        </div>
      </header>

      {/* CHANGE PROFILE MODAL */}
      {showProfileModal && (
        <div className="admin-modal-backdrop">

          <div className="admin-modal-card">

            <div className="p-3 bg-primary text-white d-flex justify-content-between align-items-center">

              <h5 className="mb-0 fw-bold">
                <i className="bi bi-person-gear me-2"></i>
                Change Profile
              </h5>

              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setShowProfileModal(false)}
              ></button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowProfileModal(false);
              }}
            >

              <div className="p-4">

                <div className="text-center mb-3">

                  <img
                    src={profileImg}
                    alt="Profile Preview"
                    className="rounded-circle border border-3 border-primary shadow-sm mb-2"
                    width="90"
                    height="90"
                    style={{ objectFit: 'cover' }}
                  />

                  <div>
                    <label className="btn btn-sm btn-outline-primary mt-1">
                      <i className="bi bi-camera me-1"></i>
                      Upload Photo

                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Full Name / Username
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label small fw-semibold text-secondary">
                    Email Address
                  </label>

                  <input
                    type="email"
                    className="form-control"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    required
                  />
                </div>

              </div>

              <div className="px-4 py-3 bg-light d-flex justify-content-end gap-2 border-top">

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowProfileModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="btn btn-primary fw-semibold">
                  Save Changes
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {showPasswordModal && (
        <div className="admin-modal-backdrop">

          <div className="admin-modal-card">

            <div
              className="p-3 text-white d-flex justify-content-between align-items-center"
              style={{ backgroundColor: '#0a2540' }}
            >

              <h5 className="mb-0 fw-bold">
                <i className="bi bi-shield-lock me-2 text-info"></i>
                Change Password
              </h5>

              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setShowPasswordModal(false)}
              ></button>
            </div>

            <form onSubmit={handlePasswordSubmit}>

              <div className="p-4">

                {passMessage.text && (
                  <div className={`alert alert-${passMessage.type} py-2 small`}>
                    {passMessage.text}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Current Password
                  </label>

                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter current password"
                    value={passwords.current}
                    onChange={(e) =>
                      setPasswords({ ...passwords, current: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    New Password
                  </label>

                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter new password"
                    value={passwords.newPass}
                    onChange={(e) =>
                      setPasswords({ ...passwords, newPass: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Confirm New Password
                  </label>

                  <input
                    type="password"
                    className="form-control"
                    placeholder="Re-enter new password"
                    value={passwords.confirmPass}
                    onChange={(e) =>
                      setPasswords({ ...passwords, confirmPass: e.target.value })
                    }
                    required
                  />
                </div>

              </div>

              <div className="px-4 py-3 bg-light d-flex justify-content-end gap-2 border-top">

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPassMessage({ type: '', text: '' });
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="btn btn-primary fw-semibold">
                  <i className="bi bi-check-circle me-2"></i>
                  Update Password
                </button>

              </div>
            </form>

          </div>
        </div>
      )}

    </>
  );
};

export default Navbar;
