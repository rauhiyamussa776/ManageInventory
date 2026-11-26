
import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const Sidebar = ({ closeSidebar }) => {
  const location = useLocation();

  const inventoryPaths = [
    '/inventory',
    '/stock-in',
    '/stock-out',
    '/stock-batches',
    '/stock-movements'
  ];

  const isInventoryActive = inventoryPaths.includes(location.pathname);

  const [inventoryOpen, setInventoryOpen] = useState(isInventoryActive);

  // Fungua submenu automatically ukiingia kwenye Inventory pages
  useEffect(() => {
    if (isInventoryActive) {
      setInventoryOpen(true);
    }
  }, [location.pathname]);

  const inventoryItems = [
    { path: '/inventory', name: 'Inventory List', icon: 'bi-box-seam' },
    { path: '/stock-in', name: 'Stock In', icon: 'bi-box-arrow-in-down' },
    { path: '/stock-out', name: 'Stock Out', icon: 'bi-box-arrow-up' },
    { path: '/stock-batches', name: 'Stock Batches', icon: 'bi-layers' },
    { path: '/stock-movements', name: 'Stock Movement History', icon: 'bi-clock-history' }
  ];

  const otherMenuItems = [
    { path: '/ordering', name: 'Ordering & Re-order', icon: 'bi-cart-plus' },
    { path: '/storage', name: 'Storage & Expiry', icon: 'bi-hourglass-split' },
    { path: '/loss', name: 'Loss & Damage', icon: 'bi-exclamation-octagon' },
    { path: '/stocktaking', name: 'Stocktaking', icon: 'bi-clipboard-check' },
    { path: '/reports', name: 'Reports', icon: 'bi-bar-chart-line' }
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
            <h5 className="mb-0 fw-bold text-white tracking-wide">
              MyInventory
            </h5>
            <span className="badge bg-info text-dark" style={{ fontSize: '0.65rem' }}>
              ADMIN PANEL
            </span>
          </div>
        </div>

        <button
          className="btn btn-sm btn-outline-light d-lg-none"
          onClick={closeSidebar}
          aria-label="Close Sidebar"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      {/* Navigation */}
      <nav className="nav flex-column flex-grow-1">

        <NavLink
          to="/dashboard"
          onClick={closeSidebar}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`
          }
        >
          <i className="bi bi-speedometer2 me-3 fs-5"></i>
          <span>Dashboard</span>
        </NavLink>

        {/* Inventory Dropdown Button */}
        <button
          type="button"
          className={`sidebar-link inventory-toggle ${
            isInventoryActive ? 'active' : ''
          }`}
          onClick={() => setInventoryOpen(previous => !previous)}
          aria-expanded={inventoryOpen}
        >
          <span className="d-flex align-items-center">
            <i className="bi bi-boxes me-3 fs-5"></i>
            Inventory & Tracking
          </span>

          <i className={`bi ${
            inventoryOpen ? 'bi-chevron-up' : 'bi-chevron-down'
          }`}></i>
        </button>

        {/* Inventory Submenu */}
        {inventoryOpen && (
          <div className="inventory-submenu">
            {inventoryItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `sidebar-link inventory-submenu-link ${
                    isActive ? 'active' : ''
                  }`
                }
              >
                <i className={`bi ${item.icon} me-3`}></i>
                <span>{item.name}</span>
              </NavLink>
            ))}
          </div>
        )}

        {/* Other Menu Items */}
        {otherMenuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={closeSidebar}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <i className={`bi ${item.icon} me-3 fs-5`}></i>
            <span>{item.name}</span>
          </NavLink>
        ))}

      </nav>

      {/* Bottom Info */}
      <div className="mt-auto pt-3 border-top border-secondary border-opacity-50 text-center">
        <small className="text-white-50 d-block">
          System Status: <span className="text-success fw-bold">● Online</span>
        </small>
      </div>

    </div>
  );
};

export default Sidebar;
