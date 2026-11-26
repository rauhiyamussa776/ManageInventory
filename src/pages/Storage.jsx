
import React, { useState } from 'react';
import './Dashboard.css';

const Storage = () => {
  const [availableProducts] = useState([
    { id: 'PRD-001', name: 'Basmati Rice' },
    { id: 'PRD-002', name: 'White Sugar' },
    { id: 'PRD-003', name: 'Wheat Flour' },
    { id: 'PRD-004', name: 'Fresh Chicken Breast' },
    { id: 'PRD-005', name: 'Fresh Whole Milk' },
    { id: 'PRD-006', name: 'Cooking Oil (Bulk)' },
  ]);

  const [batches, setBatches] = useState([
    {
      batchId: 'B-402',
      productId: 'PRD-004',
      product: 'Fresh Chicken Breast',
      zone: 'Cold Room #1 (-18°C)',
      weightKg: 85.5,
      dateIn: '2026-11-18',
      expiryDate: '2026-11-29',
    },
    {
      batchId: 'B-109',
      productId: 'PRD-005',
      product: 'Fresh Whole Milk',
      zone: 'Chiller Zone A (4°C)',
      weightKg: 42.0,
      dateIn: '2026-11-20',
      expiryDate: '2026-12-03',
    },
    {
      batchId: 'B-101',
      productId: 'PRD-001',
      product: 'Basmati Rice',
      zone: 'Dry Store - Rack A1',
      weightKg: 120.5,
      dateIn: '2026-11-10',
      expiryDate: '2027-05-15',
    },
    {
      batchId: 'B-301',
      productId: 'PRD-003',
      product: 'Wheat Flour',
      zone: 'Dry Store - Rack B2',
      weightKg: 80.0,
      dateIn: '2026-11-05',
      expiryDate: '2027-02-20',
    },
  ]);

  const [zoneFilter, setZoneFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);

  const [newBatch, setNewBatch] = useState({
    productId: availableProducts[0]?.id || '',
    zone: 'Dry Store - Rack A1',
    weightKg: '',
    expiryDate: '',
  });

  // Date ya leo kwa format YYYY-MM-DD
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Hesabu siku zilizobaki hadi expiry
  const getDaysLeft = (expiryDateStr) => {
    const todayDate = new Date(`${todayStr}T00:00:00`);
    const expDate = new Date(`${expiryDateStr}T00:00:00`);

    return Math.ceil((expDate - todayDate) / (1000 * 60 * 60 * 24));
  };

  // Panga batches kwa tarehe ya expiry (FEFO)
  const sortedBatches = [...batches]
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
    .filter(
      (item) =>
        zoneFilter === 'All' || item.zone.includes(zoneFilter)
    );

  // Jumla ya stock kwa kila storage zone
  const getZoneTotal = (zoneName) => {
    return batches
      .filter((batch) => batch.zone.includes(zoneName))
      .reduce((total, batch) => total + batch.weightKg, 0)
      .toFixed(2);
  };

  // Ongeza batch mpya
  const handleAddBatch = (e) => {
    e.preventDefault();

    const selectedProd = availableProducts.find(
      (p) => p.id === newBatch.productId
    );

    const weight = parseFloat(newBatch.weightKg);

    if (!selectedProd || !weight || weight <= 0 || !newBatch.expiryDate) {
      alert('Please enter valid batch details.');
      return;
    }

    if (newBatch.expiryDate < todayStr) {
      alert('Expiry date cannot be in the past.');
      return;
    }

    const created = {
      batchId: `B-${Date.now().toString().slice(-6)}`,
      productId: selectedProd.id,
      product: selectedProd.name,
      zone: newBatch.zone,
      weightKg: weight,
      dateIn: todayStr,
      expiryDate: newBatch.expiryDate,
    };

    setBatches((prev) => [...prev, created]);

    setNewBatch({
      productId: availableProducts[0]?.id || '',
      zone: 'Dry Store - Rack A1',
      weightKg: '',
      expiryDate: '',
    });

    setShowModal(false);
  };

  // Hali ya batch kulingana na expiry date
  const getBatchStatus = (expiryDate) => {
    const daysLeft = getDaysLeft(expiryDate);

    if (daysLeft < 0) {
      return {
        badge: 'badge-soft-red',
        text: 'EXPIRED! (Do Not Dispatch)',
      };
    }

    if (daysLeft === 0) {
      return {
        badge: 'badge-soft-red',
        text: 'Expires Today!',
      };
    }

    if (daysLeft <= 5) {
      return {
        badge: 'badge-soft-red',
        text: `Urgent: ${daysLeft} Days Left`,
      };
    }

    if (daysLeft <= 14) {
      return {
        badge: 'badge-soft-amber',
        text: `Soon: ${daysLeft} Days Left`,
      };
    }

    return {
      badge: 'badge-soft-teal',
      text: `${daysLeft} Days Left (Safe)`,
    };
  };

  return (
    <div className="container-fluid px-0">

      {/* HEADER */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h4 className="fw-bold text-dark mb-1">
            Storage Zones & Expiry Control
          </h4>

          <p className="text-muted small mb-0">
            Track storage locations and prioritize batches expiring soonest.
          </p>
        </div>

        <button
          className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm"
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Assign Batch to Storage
        </button>
      </div>

      {/* STORAGE SUMMARY CARDS */}
      <div className="row g-3 mb-4">

        {/* DRY STORE */}
        <div className="col-12 col-md-4">
          <div className="card dash-card p-3 h-100 border-start border-4 border-primary">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted small fw-semibold">
                  DRY STORE (RACKS A & B)
                </span>

                <h5 className="fw-bold text-dark my-1">
                  {getZoneTotal('Dry Store')} Kg
                </h5>

                <small className="text-muted">
                  Grains, Sugar & Flour
                </small>
              </div>

              <div className="dash-icon-box bg-blue-soft">
                <i className="bi bi-building"></i>
              </div>
            </div>
          </div>
        </div>

        {/* COLD ROOM */}
        <div className="col-12 col-md-4">
          <div className="card dash-card p-3 h-100 border-start border-4 border-info">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted small fw-semibold">
                  COLD ROOM (-18°C)
                </span>

                <h5 className="fw-bold text-dark my-1">
                  {getZoneTotal('Cold Room')} Kg
                </h5>

                <small className="text-muted">
                  Frozen Meats & Poultry
                </small>
              </div>

              <div className="dash-icon-box bg-teal-soft">
                <i className="bi bi-snow"></i>
              </div>
            </div>
          </div>
        </div>

        {/* CHILLER */}
        <div className="col-12 col-md-4">
          <div className="card dash-card p-3 h-100 border-start border-4 border-warning">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted small fw-semibold">
                  CHILLER ZONE (4°C)
                </span>

                <h5 className="fw-bold text-dark my-1">
                  {getZoneTotal('Chiller')} Kg
                </h5>

                <small className="text-muted">
                  Dairy & Fresh Produce
                </small>
              </div>

              <div className="dash-icon-box bg-amber-soft">
                <i className="bi bi-thermometer-snow"></i>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* BATCH TABLE */}
      <div className="card dash-card p-3">

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-3 gap-2">

          <h6 className="fw-bold text-dark mb-0">
            <i className="bi bi-hourglass-split text-primary me-2"></i>
            Batch Storage & Expiry Priority
          </h6>

          <select
            className="form-select form-select-sm w-auto"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
          >
            <option value="All">All Storage Zones</option>
            <option value="Dry Store">Dry Store</option>
            <option value="Cold Room">Cold Room</option>
            <option value="Chiller">Chiller Zone</option>
          </select>

        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">

            <thead className="table-light small text-muted">
              <tr>
                <th>Priority</th>
                <th>Batch ID</th>
                <th>Product Name</th>
                <th>Storage Location</th>
                <th>Weight (Kg)</th>
                <th>Expiry Date</th>
                <th>Condition / Status</th>
              </tr>
            </thead>

            <tbody className="small">

              {sortedBatches.length > 0 ? (
                sortedBatches.map((batch, index) => {
                  const status = getBatchStatus(batch.expiryDate);

                  return (
                    <tr key={batch.batchId}>
                      <td>
                        <span className="badge bg-dark rounded-pill">
                          #{index + 1}
                        </span>
                      </td>

                      <td className="fw-bold text-primary">
                        {batch.batchId}
                      </td>

                      <td>
                        <div className="fw-semibold text-dark">
                          {batch.product}
                        </div>

                        <small
                          className="text-muted"
                          style={{ fontSize: '0.72rem' }}
                        >
                          {batch.productId}
                        </small>
                      </td>

                      <td>
                        <span className="badge bg-light text-dark border">
                          <i className="bi bi-geo-alt-fill text-primary me-1"></i>
                          {batch.zone}
                        </span>
                      </td>

                      <td className="fw-bold">
                        {batch.weightKg.toFixed(2)} Kg
                      </td>

                      <td className="fw-semibold">
                        {batch.expiryDate}
                      </td>

                      <td>
                        <span className={`badge rounded-pill ${status.badge}`}>
                          {status.text}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    No batches found in this storage zone.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* ASSIGN BATCH MODAL */}
      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">

              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title fw-bold">
                  Assign Stock Batch to Storage
                </h5>

                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <form onSubmit={handleAddBatch}>

                <div className="modal-body">

                  {/* PRODUCT */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Select Product
                    </label>

                    <select
                      className="form-select"
                      value={newBatch.productId}
                      onChange={(e) =>
                        setNewBatch({
                          ...newBatch,
                          productId: e.target.value,
                        })
                      }
                      required
                    >
                      {availableProducts.map((prod) => (
                        <option key={prod.id} value={prod.id}>
                          {prod.id} - {prod.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* STORAGE ZONE */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Storage Zone / Rack
                    </label>

                    <select
                      className="form-select"
                      value={newBatch.zone}
                      onChange={(e) =>
                        setNewBatch({
                          ...newBatch,
                          zone: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="Dry Store - Rack A1">
                        Dry Store - Rack A1
                      </option>

                      <option value="Dry Store - Rack B2">
                        Dry Store - Rack B2
                      </option>

                      <option value="Cold Room #1 (-18°C)">
                        Cold Room #1 (-18°C)
                      </option>

                      <option value="Chiller Zone A (4°C)">
                        Chiller Zone A (4°C)
                      </option>
                    </select>
                  </div>

                  {/* WEIGHT */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Weight (Kg)
                    </label>

                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      className="form-control"
                      placeholder="e.g. 50.0"
                      value={newBatch.weightKg}
                      onChange={(e) =>
                        setNewBatch({
                          ...newBatch,
                          weightKg: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  {/* EXPIRY DATE */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Expiry Date
                    </label>

                    <input
                      type="date"
                      min={todayStr}
                      className="form-control"
                      value={newBatch.expiryDate}
                      onChange={(e) =>
                        setNewBatch({
                          ...newBatch,
                          expiryDate: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-check-circle me-2"></i>
                    Save to Storage
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Storage;
