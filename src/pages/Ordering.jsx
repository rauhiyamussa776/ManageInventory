import React, { useState } from 'react';
import './Dashboard.css';

const Ordering = ({ currentUser = 'Admin' }) => {
  const [stockLevels, setStockLevels] = useState([
    { id: 'PRD-002', name: 'White Sugar', category: 'Dry Foods', availableKg: 45.0, minLevelKg: 100.0, targetKg: 500.0 },
    { id: 'PRD-005', name: 'Cooking Oil (Bulk)', category: 'Oils & Fats', availableKg: 35.5, minLevelKg: 80.0, targetKg: 300.0 },
    { id: 'PRD-001', name: 'Basmati Rice', category: 'Grains', availableKg: 120.5, minLevelKg: 150.0, targetKg: 600.0 },
    { id: 'PRD-003', name: 'Wheat Flour', category: 'Flour', availableKg: 280.0, minLevelKg: 150.0, targetKg: 500.0 },
    { id: 'PRD-004', name: 'Yellow Beans', category: 'Grains', availableKg: 310.0, minLevelKg: 120.0, targetKg: 400.0 },
  ]);

  const [editModal, setEditModal] = useState({ show: false, item: null });
  const [minInput, setMinInput] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [printTimestamp, setPrintTimestamp] = useState('');

  const lowStockItems = stockLevels.filter((item) => item.availableKg <= item.minLevelKg);

  const handlePrint = () => {
    const now = new Date();
    const formattedDateTime = now.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setPrintTimestamp(formattedDateTime);

    setTimeout(() => {
      window.print();
    }, 150);
  };

  const openEditModal = (item) => {
    setMinInput(item.minLevelKg);
    setTargetInput(item.targetKg);
    setEditModal({ show: true, item });
  };

  const handleUpdateLevel = (e) => {
    e.preventDefault();
    const updated = stockLevels.map((p) =>
      p.id === editModal.item.id
        ? { ...p, minLevelKg: parseFloat(minInput), targetKg: parseFloat(targetInput) }
        : p
    );
    setStockLevels(updated);
    setEditModal({ show: false, item: null });
  };

  return (
    <div className="container-fluid px-0">
      
      {/* HEADER YA KARATASI YA PRINT PEKEE */}
      <div className="print-only-header">
        <h3 className="fw-bold mb-1" style={{ color: '#0a2540', letterSpacing: '1px' }}>
          RAHAN SUPPLIES
        </h3>
        <p className="mb-1 fw-semibold text-uppercase small">Low Stock & Restock Report</p>
        <small className="text-muted">Date & Time Printed: <strong>{printTimestamp}</strong></small>
      </div>

      {/* HEADER YA SKRINI (Inajificha kwenye Print) */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 no-print">
        <div>
          <h4 className="fw-bold text-dark mb-1">Low Stock Alerts & Re-order Levels</h4>
          <p className="text-muted small mb-0">
            Monitor items running low before hotel orders arrive, and adjust minimum alert thresholds (Kg).
          </p>
        </div>

        <button 
          className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm"
          onClick={handlePrint}
        >
          <i className="bi bi-printer me-2"></i>Print Restock List
        </button>
      </div>

      {/* 1. JEDWALI LA LOW STOCK PEKEE (Linatoka kwenye Print) */}
      <div className="card dash-card p-3 mb-4 border-start border-4 border-warning">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold text-dark mb-0">
            <i className="bi bi-exclamation-triangle-fill text-warning me-2 no-print"></i>
            Items Running Low ({lowStockItems.length} Alerts)
          </h6>
          <span className="badge badge-soft-amber px-3 py-2 no-print">Action Required</span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light small text-muted">
              <tr>
                <th>Code</th>
                <th>Product Name</th>
                <th>Available Inside</th>
                <th>Minimum Alert Level</th>
                <th>Suggested Restock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody className="small">
              {lowStockItems.map((item) => {
                const neededKg = Math.max(0, item.targetKg - item.availableKg);
                const isCritical = item.availableKg <= item.minLevelKg / 2;

                return (
                  <tr key={item.id}>
                    <td className="fw-bold text-primary">{item.id}</td>
                    <td className="fw-bold text-dark">{item.name}</td>
                    <td className="fw-bold text-danger fs-6">{item.availableKg.toFixed(2)} Kg</td>
                    <td>{item.minLevelKg.toFixed(2)} Kg</td>
                    <td className="fw-bold text-success">+{neededKg.toFixed(2)} Kg</td>
                    <td>
                      <span className={`badge rounded-pill ${isCritical ? 'badge-soft-red' : 'badge-soft-amber'}`}>
                        {isCritical ? 'Critical Low' : 'Low Stock'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. JEDWALI LA CONFIGURE (Limewekwa 'no-print' ili lisitokee kwenye karatasi) */}
      <div className="card dash-card p-3 no-print">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold text-dark mb-0">
            <i className="bi bi-sliders text-primary me-2"></i>Configure Re-order Thresholds (All Products)
          </h6>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light small text-muted">
              <tr>
                <th>Code</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Current Stock (Kg)</th>
                <th>Min Alert Level (Kg)</th>
                <th>Full Target Stock (Kg)</th>
                <th className="text-end">Settings</th>
              </tr>
            </thead>
            <tbody className="small">
              {stockLevels.map((item) => {
                const isLow = item.availableKg <= item.minLevelKg;
                return (
                  <tr key={item.id}>
                    <td className="fw-semibold text-primary">{item.id}</td>
                    <td className="fw-semibold text-dark">{item.name}</td>
                    <td>{item.category}</td>
                    <td className={`fw-bold ${isLow ? 'text-danger' : 'text-success'}`}>
                      {item.availableKg.toFixed(2)} Kg
                    </td>
                    <td className="fw-semibold">{item.minLevelKg.toFixed(2)} Kg</td>
                    <td className="text-muted">{item.targetKg.toFixed(2)} Kg</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openEditModal(item)}
                      >
                        <i className="bi bi-pencil-square me-1"></i>Edit Level
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* FOOTER YA KARATASI YA PRINT PEKEE */}
      <div className="print-only-footer">
        <div className="d-flex justify-content-between">
          <span>Printed by: <strong>{currentUser}</strong></span>
          <span>Rahan Supplies Inventory System</span>
        </div>
      </div>

      {/* MODAL YA EDIT LEVEL */}
      {editModal.show && (
        <div className="admin-modal-backdrop no-print">
          <div className="admin-modal-card">
            <div className="p-3 bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">Set Alert Level: {editModal.item?.name}</h5>
              <button className="btn-close btn-close-white" onClick={() => setEditModal({ show: false, item: null })}></button>
            </div>
            <form onSubmit={handleUpdateLevel}>
              <div className="p-4">
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Minimum Alert Level (Kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={minInput}
                    onChange={(e) => setMinInput(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Full Target Stock Capacity (Kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="px-4 py-3 bg-light d-flex justify-content-end gap-2 border-top">
                <button type="button" className="btn btn-secondary" onClick={() => setEditModal({ show: false, item: null })}>Cancel</button>
                <button type="submit" className="btn btn-primary fw-semibold">Update Threshold</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Ordering;
