import React from 'react';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  // Sample Data for Urgent Alerts (Re-order & Expiry)
  const urgentAlerts = [
    { id: 'PRD-012', name: 'Cooking Oil (20L)', issue: 'Low Stock (4 left / Min: 10)', type: 'Re-order', actionLink: '/ordering' },
    { id: 'PRD-045', name: 'Fresh Milk Packets', issue: 'Expires in 3 Days (Batch #B09)', type: 'FIFO / Expiry', actionLink: '/storage' },
    { id: 'PRD-019', name: 'Sugar (25Kg Bag)', issue: 'Low Stock (2 left / Min: 8)', type: 'Re-order', actionLink: '/ordering' },
    { id: 'PRD-033', name: 'Wheat Flour (50Kg)', issue: 'Expires in 7 Days (Batch #B04)', type: 'FIFO / Expiry', actionLink: '/storage' },
  ];

  // Sample Data for Recent Stock Movements
  const recentActivities = [
    { time: '10:30 AM', item: 'Basmati Rice (50Kg)', action: 'Stock In', qty: '+30 Bags', user: 'Admin', badge: 'badge-soft-teal' },
    { time: '09:45 AM', item: 'Cooking Oil (20L)', action: 'Stock Out', qty: '-5 Jerrycans', user: 'Cashier 1', badge: 'badge-soft-blue' },
    { time: 'Yesterday', item: 'Mineral Water (1.5L)', action: 'Loss / Damaged', qty: '-2 Cartons', user: 'Storekeeper', badge: 'badge-soft-red' },
    { time: 'Yesterday', item: 'Monthly Audit', action: 'Stocktaking', qty: '99.2% Match', user: 'Admin', badge: 'badge-soft-amber' },
  ];

  return (
    <div className="container-fluid px-0">
      
      {/* Page Header & Quick Action Buttons */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h4 className="fw-bold text-dark mb-1">Inventory Overview</h4>
          <p className="text-muted small mb-0">
            Real-time summary of stock levels, ordering alerts, expiry tracking, and audit status.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link to="/inventory" className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm">
            <i className="bi bi-arrow-down-up me-2"></i>Stock In / Out
          </Link>
          <Link to="/stocktaking" className="btn btn-outline-primary btn-sm px-3 py-2 fw-semibold bg-white">
            <i className="bi bi-clipboard-check me-2"></i>Start Stocktaking
          </Link>
        </div>
      </div>

      {/* ==================== 4 KPI SUMMARY CARDS ==================== */}
      <div className="row g-3 mb-4">
        {/* Card 1: Total Stock Value */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted small fw-semibold text-uppercase">Total Stock Value</span>
                <h4 className="fw-bold text-dark my-1">TZS 18,450,000</h4>
                <small className="text-success fw-semibold">
                  <i className="bi bi-boxes me-1"></i>1,240 Total Units
                </small>
              </div>
              <div className="dash-icon-box bg-blue-soft">
                <i className="bi bi-wallet2"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Today's Tracking (In vs Out) */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted small fw-semibold text-uppercase">Today's Movement</span>
                <h4 className="fw-bold text-dark my-1">+45 In / -28 Out</h4>
                <small className="text-primary fw-semibold">
                  <i className="bi bi-activity me-1"></i>14 Transactions today
                </small>
              </div>
              <div className="dash-icon-box bg-teal-soft">
                <i className="bi bi-arrow-left-right"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Ordering / Re-order Alerts */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted small fw-semibold text-uppercase">Re-order Needed</span>
                <h4 className="fw-bold text-warning my-1">6 Items</h4>
                <small className="text-muted">Below minimum stock level</small>
              </div>
              <div className="dash-icon-box bg-amber-soft">
                <i className="bi bi-cart-exclamation"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Expiry & Loss Prevention */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted small fw-semibold text-uppercase">Expiry & Loss Alerts</span>
                <h4 className="fw-bold text-danger my-1">3 Alerts</h4>
                <small className="text-danger fw-semibold">2 Expiring soon • 1 Damaged</small>
              </div>
              <div className="dash-icon-box bg-red-soft">
                <i className="bi bi-hourglass-bottom"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== TWO TABLES SECTION ==================== */}
      <div className="row g-4">
        
        {/* Left Table: Actionable Alerts (Ordering & FIFO Expiry) */}
        <div className="col-12 col-lg-7">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold text-dark mb-0">
                <i className="bi bi-bell-fill text-warning me-2"></i>Priority Attention (Ordering & Expiry)
              </h6>
              <span className="badge bg-light text-dark border">FIFO Active</span>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light small text-muted">
                  <tr>
                    <th>Product</th>
                    <th>Alert Details</th>
                    <th>Category</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {urgentAlerts.map((alert) => (
                    <tr key={alert.id}>
                      <td>
                        <div className="fw-bold text-dark">{alert.name}</div>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>{alert.id}</span>
                      </td>
                      <td className="text-danger fw-medium">{alert.issue}</td>
                      <td>
                        <span className={`badge rounded-pill ${alert.type === 'Re-order' ? 'badge-soft-amber' : 'badge-soft-red'}`}>
                          {alert.type}
                        </span>
                      </td>
                      <td className="text-end">
                        <Link to={alert.actionLink} className="btn btn-sm btn-outline-primary py-1 px-2">
                          Resolve
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Table: Recent Stock Tracking & Audit Log */}
        <div className="col-12 col-lg-5">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold text-dark mb-0">
                <i className="bi bi-clock-history text-primary me-2"></i>Recent Stock Activity
              </h6>
              <Link to="/reports" className="small text-decoration-none fw-semibold">View All</Link>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light small text-muted">
                  <tr>
                    <th>Item / Audit</th>
                    <th>Type</th>
                    <th className="text-end">Change</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {recentActivities.map((act, index) => (
                    <tr key={index}>
                      <td>
                        <div className="fw-semibold text-dark">{act.item}</div>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {act.time} • by {act.user}
                        </span>
                      </td>
                      <td>
                        <span className={`badge rounded-pill ${act.badge}`}>
                          {act.action}
                        </span>
                      </td>
                      <td className="text-end fw-bold text-dark">{act.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
