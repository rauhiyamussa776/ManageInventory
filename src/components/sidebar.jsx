import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ closeSidebar }) => {
  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: 'bi-speedometer2' },
    { path: '/inventory', name: 'Inventory & Tracking', icon: 'bi-boxes' },
    { path: '/ordering', name: 'Ordering & Re-order', icon: 'bi-cart-plus' },
    { path: '/storage', name: 'Storage & Expiry', icon: 'bi-hourglass-split' },
    { path: '/loss', name: 'Loss & Damage', icon: 'bi-exclamation-octagon' },
    { path: '/stocktaking', name: 'Stocktaking', icon: 'bi-clipboard-check' },
    { path: '/reports', name: 'Reports', icon: 'bi-bar-chart-line' },
  ];

  return (
    <div className="d-flex flex-column h-100 p-3">
      {/* Brand Logo */}
      <div className="d-flex align-items-center justify-content-between mb-4 px-2 pt-1">
        <div className="d-flex align-items-center">
          <div className="bg-primary bg-opacity-25 p-2 rounded-3 me-2">
            <i className="bi bi-box-seam fs-4 text-info"></i>
          </div>
          <div>
            <h5 className="mb-0 fw-bold text-white tracking-wide">MyInventory</h5>
            <span className="badge bg-info text-dark" style={{ fontSize: '0.65rem' }}>ADMIN PANEL</span>
          </div>
        </div>

        {/* Close Button (Mobile & Tablet only) */}
        <button 
          className="btn btn-sm btn-outline-light d-lg-none" 
          onClick={closeSidebar}
          aria-label="Close Sidebar"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      {/* Navigation Links (7 Items) */}
      <nav className="nav flex-column flex-grow-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={closeSidebar}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <i className={`bi ${item.icon} me-3 fs-5`}></i>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Info Card */}
      <div className="mt-auto pt-3 border-top border-secondary border-opacity-50 text-center">
        <small className="text-white-50 d-block">System Status: <span className="text-success fw-bold">● Online</span></small>
      </div>
    </div>
  );
};

export default Sidebar;
