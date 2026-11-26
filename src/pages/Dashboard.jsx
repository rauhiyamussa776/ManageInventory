
import React from 'react';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {

  // Sample data: Stock and Expiry Alerts
  const urgentAlerts = [
    {
      id: 'PRD-001',
      name: 'Basmati Rice',
      issue: 'Low Stock - 10 kg remaining',
      type: 'Low Stock',
      actionLink: '/inventory'
    },
    {
      id: 'PRD-002',
      name: 'Fresh Meat',
      issue: 'Expires in 3 days - Batch B002',
      type: 'Expiring Soon',
      actionLink: '/storage'
    },
    {
      id: 'PRD-003',
      name: 'Sugar',
      issue: 'Expired - Batch B003',
      type: 'Expired',
      actionLink: '/storage'
    },
    {
      id: 'PRD-004',
      name: 'Wheat Flour',
      issue: 'Low Stock - 5 kg remaining',
      type: 'Low Stock',
      actionLink: '/inventory'
    }
  ];

  // Sample data: Recent Stock Movements
  const recentActivities = [
    {
      time: '10:30 AM',
      item: 'Basmati Rice',
      action: 'Stock In',
      qty: '+100 kg',
      badge: 'badge-soft-teal'
    },
    {
      time: '09:45 AM',
      item: 'Fresh Meat',
      action: 'Stock Out',
      qty: '-20 kg',
      badge: 'badge-soft-red'
    },
    {
      time: 'Yesterday',
      item: 'Sugar',
      action: 'Stock In',
      qty: '+50 kg',
      badge: 'badge-soft-teal'
    },
    {
      time: 'Yesterday',
      item: 'Wheat Flour',
      action: 'Stock Out',
      qty: '-15 kg',
      badge: 'badge-soft-red'
    }
  ];

  return (
    <div className="dashboard-page container-fluid px-0">

      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">

        <div>
          <h4 className="fw-bold text-dark mb-1">
            Inventory Overview
          </h4>

          <p className="text-muted small mb-0">
            Monitor your stock levels, stock movements and expiry dates.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">

          <Link
            to="/inventory"
            className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm"
          >
            <i className="bi bi-plus-circle me-2"></i>
            Stock In / Out
          </Link>

          <Link
            to="/inventory"
            className="btn btn-outline-primary btn-sm px-3 py-2 fw-semibold"
          >
            <i className="bi bi-box-seam me-2"></i>
            View Inventory
          </Link>

        </div>
      </div>

      {/* ================= KPI SUMMARY CARDS ================= */}

      <div className="row g-3 mb-4">

        {/* Total Products */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">

              <div>
                <span className="text-muted small fw-semibold text-uppercase">
                  Total Products
                </span>

                <h4 className="fw-bold text-dark my-2">
                  25
                </h4>

                <small className="text-muted">
                  Registered products
                </small>
              </div>

              <div className="dash-icon-box bg-blue-soft">
                <i className="bi bi-box-seam"></i>
              </div>

            </div>
          </div>
        </div>

        {/* Total Stock */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">

              <div>
                <span className="text-muted small fw-semibold text-uppercase">
                  Total Stock Available
                </span>

                <h4 className="fw-bold text-dark my-2">
                  1,240 kg
                </h4>

                <small className="text-success fw-semibold">
                  <i className="bi bi-check-circle me-1"></i>
                  Current stock balance
                </small>
              </div>

              <div className="dash-icon-box bg-teal-soft">
                <i className="bi bi-warehouse"></i>
              </div>

            </div>
          </div>
        </div>

        {/* Today's Stock In */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">

              <div>
                <span className="text-muted small fw-semibold text-uppercase">
                  Today's Stock In
                </span>

                <h4 className="fw-bold text-success my-2">
                  +150 kg
                </h4>

                <small className="text-muted">
                  Products received today
                </small>
              </div>

              <div className="dash-icon-box bg-teal-soft">
                <i className="bi bi-box-arrow-in-down"></i>
              </div>

            </div>
          </div>
        </div>

        {/* Today's Stock Out */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">

              <div>
                <span className="text-muted small fw-semibold text-uppercase">
                  Today's Stock Out
                </span>

                <h4 className="fw-bold text-danger my-2">
                  -50 kg
                </h4>

                <small className="text-muted">
                  Products issued today
                </small>
              </div>

              <div className="dash-icon-box bg-red-soft">
                <i className="bi bi-box-arrow-up"></i>
              </div>

            </div>
          </div>
        </div>

        {/* Low Stock */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">

              <div>
                <span className="text-muted small fw-semibold text-uppercase">
                  Low Stock Items
                </span>

                <h4 className="fw-bold text-warning my-2">
                  3 Items
                </h4>

                <small className="text-muted">
                  Below minimum stock level
                </small>
              </div>

              <div className="dash-icon-box bg-amber-soft">
                <i className="bi bi-exclamation-triangle"></i>
              </div>

            </div>
          </div>
        </div>

        {/* Expiry Alerts */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card dash-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center">

              <div>
                <span className="text-muted small fw-semibold text-uppercase">
                  Expiry Alerts
                </span>

                <h4 className="fw-bold text-danger my-2">
                  4 Alerts
                </h4>

                <small className="text-danger fw-semibold">
                  2 Expiring Soon • 2 Expired
                </small>
              </div>

              <div className="dash-icon-box bg-red-soft">
                <i className="bi bi-hourglass-split"></i>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* ================= TABLES SECTION ================= */}

      <div className="row g-4">

        {/* Stock and Expiry Alerts */}
        <div className="col-12 col-lg-7">

          <div className="card dash-card p-3 h-100">

            <div className="d-flex justify-content-between align-items-center mb-3">

              <h6 className="fw-bold text-dark mb-0">
                <i className="bi bi-bell-fill text-warning me-2"></i>
                Stock & Expiry Alerts
              </h6>

              <span className="badge bg-light text-dark border">
                Priority Attention
              </span>

            </div>

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light small text-muted">
                  <tr>
                    <th>Product</th>
                    <th>Alert Details</th>
                    <th>Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>

                <tbody className="small">

                  {urgentAlerts.map((alert) => (

                    <tr key={alert.id}>

                      <td>
                        <div className="fw-bold text-dark">
                          {alert.name}
                        </div>

                        <span className="text-muted">
                          {alert.id}
                        </span>
                      </td>

                      <td>{alert.issue}</td>

                      <td>
                        <span className={`badge rounded-pill ${
                          alert.type === 'Low Stock'
                            ? 'badge-soft-amber'
                            : alert.type === 'Expired'
                            ? 'badge-soft-red'
                            : 'badge-soft-blue'
                        }`}>
                          {alert.type}
                        </span>
                      </td>

                      <td className="text-end">
                        <Link
                          to={alert.actionLink}
                          className="btn btn-sm btn-outline-primary py-1 px-2"
                        >
                          View
                        </Link>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        </div>

        {/* Recent Stock Movements */}
        <div className="col-12 col-lg-5">

          <div className="card dash-card p-3 h-100">

            <div className="d-flex justify-content-between align-items-center mb-3">

              <h6 className="fw-bold text-dark mb-0">
                <i className="bi bi-clock-history text-primary me-2"></i>
                Recent Stock Movements
              </h6>

              <Link
                to="/inventory"
                className="small text-decoration-none fw-semibold"
              >
                View All
              </Link>

            </div>

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light small text-muted">
                  <tr>
                    <th>Product</th>
                    <th>Type</th>
                    <th className="text-end">Quantity</th>
                  </tr>
                </thead>

                <tbody className="small">

                  {recentActivities.map((activity, index) => (

                    <tr key={index}>

                      <td>
                        <div className="fw-semibold text-dark">
                          {activity.item}
                        </div>

                        <span className="text-muted">
                          {activity.time}
                        </span>
                      </td>

                      <td>
                        <span className={`badge rounded-pill ${activity.badge}`}>
                          {activity.action}
                        </span>
                      </td>

                      <td className="text-end fw-bold text-dark">
                        {activity.qty}
                      </td>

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
