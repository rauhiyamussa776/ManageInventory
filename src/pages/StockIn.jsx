
import React, { useState } from 'react';
import './StockIn.css';

const initialProducts = [
  'Basmati Rice',
  'Fresh Meat',
  'Sugar',
  'Wheat Flour',
  'Cooking Oil'
];

const today = new Date().toISOString().split('T')[0];

const emptyForm = {
  productName: '',
  quantity: '',
  receivedDate: today,
  expiryDate: ''
};

const StockIn = () => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [message, setMessage] = useState('');

  const [stockHistory, setStockHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('rahanStockInHistory')
      ) || [];
    } catch {
      return [];
    }
  });

  // Automatically generate the next batch number
  const generateBatchNumber = () => {
    const highestNumber = stockHistory.reduce((max, record) => {
      const match = record.batchNumber?.match(/^BATCH-(\d+)$/);

      return match
        ? Math.max(max, Number(match[1]))
        : max;
    }, 0);

    return `BATCH-${String(highestNumber + 1).padStart(3, '0')}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const openModal = () => {
    setFormData(emptyForm);
    setMessage('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const quantity = Number(formData.quantity);

    if (!formData.productName) {
      setMessage('Please select a product.');
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setMessage('Quantity must be greater than zero.');
      return;
    }

    if (!formData.receivedDate || !formData.expiryDate) {
      setMessage('Please enter both dates.');
      return;
    }

    if (formData.expiryDate <= formData.receivedDate) {
      setMessage('Expiry date must be after received date.');
      return;
    }

    // Generate batch number when saving
    const batchNumber = generateBatchNumber();

    const newRecord = {
      id: Date.now(),
      productName: formData.productName,
      quantity,
      quantityRemaining: quantity,
      batchNumber,
      receivedDate: formData.receivedDate,
      expiryDate: formData.expiryDate
    };

    const updatedHistory = [newRecord, ...stockHistory];

    try {
      localStorage.setItem(
        'rahanStockInHistory',
        JSON.stringify(updatedHistory)
      );

      setStockHistory(updatedHistory);
      closeModal();
    } catch {
      setMessage('Unable to save stock. Please try again.');
    }
  };

  return (
    <div className="stock-in-page">

      {/* Page Header */}
      <div className="stock-in-header">
        <div>
          <h2>Stock In</h2>
          <p>Manage and record incoming stock.</p>
        </div>

        <button
          className="btn btn-primary receive-stock-btn"
          onClick={openModal}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Receive New Stock
        </button>
      </div>

      {/* Stock Summary */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="stock-summary-card">
            <div className="summary-icon blue">
              <i className="bi bi-box-seam"></i>
            </div>
            <div>
              <p>Total Stock Receipts</p>
              <h4>{stockHistory.length}</h4>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stock-summary-card">
            <div className="summary-icon green">
              <i className="bi bi-box-arrow-in-down"></i>
            </div>
            <div>
              <p>Total Quantity Received</p>
              <h4>
                {stockHistory.reduce(
                  (total, record) => total + Number(record.quantity),
                  0
                ).toLocaleString()} kg
              </h4>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stock-summary-card">
            <div className="summary-icon orange">
              <i className="bi bi-layers"></i>
            </div>
            <div>
              <p>Total Batches</p>
              <h4>{stockHistory.length}</h4>
            </div>
          </div>
        </div>

      </div>

      {/* Stock History */}
      <div className="stock-in-card">

        <div className="stock-in-card-header">
          <div>
            <h5>Stock In History</h5>
            <p>List of recently received stock.</p>
          </div>

          <span className="history-count">
            {stockHistory.length} Records
          </span>
        </div>

        <div className="table-responsive">
          <table className="table stock-in-table align-middle">

            <thead>
              <tr>
                <th>Product Name</th>
                <th>Batch Number</th>
                <th>Quantity</th>
                <th>Received Date</th>
                <th>Expiry Date</th>
              </tr>
            </thead>

            <tbody>
              {stockHistory.length > 0 ? (
                stockHistory.map((record) => (
                  <tr key={record.id}>
                    <td className="fw-semibold">
                      {record.productName}
                    </td>

                    <td>
                      <span className="batch-number">
                        {record.batchNumber}
                      </span>
                    </td>

                    <td>
                      <span className="quantity-badge">
                        {record.quantity} kg
                      </span>
                    </td>

                    <td>{record.receivedDate}</td>
                    <td>{record.expiryDate}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    No stock received yet.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Receive Stock Modal */}
      {showModal && (
        <div
          className="stock-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="stock-modal-card">

            {/* Modal Header */}
            <div className="stock-modal-header">

              <div className="d-flex align-items-center gap-3">
                <div className="modal-icon">
                  <i className="bi bi-box-arrow-in-down"></i>
                </div>

                <div>
                  <h5>Receive New Stock</h5>
                  <p>Enter incoming stock details.</p>
                </div>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={closeModal}
                aria-label="Close"
              >
                <i className="bi bi-x-lg"></i>
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="stock-modal-body">

                {/* Product */}
                <div className="mb-3">
                  <label className="form-label">
                    Product Name *
                  </label>

                  <select
                    className="form-select"
                    name="productName"
                    value={formData.productName}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select product</option>

                    {initialProducts.map((product) => (
                      <option key={product} value={product}>
                        {product}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="row g-3">

                  {/* Quantity */}
                  <div className="col-md-6">
                    <label className="form-label">
                      Quantity (kg) *
                    </label>

                    <input
                      type="number"
                      className="form-control"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      placeholder="Enter quantity"
                      required
                    />
                  </div>

                  {/* Automatic Batch Number */}
                  <div className="col-md-6">
                    <label className="form-label">
                      Batch Number
                    </label>

                    <input
                      type="text"
                      className="form-control batch-input"
                      value={generateBatchNumber()}
                      readOnly
                    />

                    <small className="text-muted">
                      Automatically generated by the system.
                    </small>
                  </div>

                  {/* Received Date */}
                  <div className="col-md-6">
                    <label className="form-label">
                      Received Date *
                    </label>

                    <input
                      type="date"
                      className="form-control"
                      name="receivedDate"
                      value={formData.receivedDate}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Expiry Date */}
                  <div className="col-md-6">
                    <label className="form-label">
                      Expiry Date *
                    </label>

                    <input
                      type="date"
                      className="form-control"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleChange}
                      min={formData.receivedDate}
                      required
                    />
                  </div>

                </div>

                {message && (
                  <div className="stock-modal-error">
                    <i className="bi bi-exclamation-circle me-2"></i>
                    {message}
                  </div>
                )}

              </div>

              {/* Modal Footer */}
              <div className="stock-modal-footer">

                <button
                  type="button"
                  className="btn btn-light"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  <i className="bi bi-check-circle me-2"></i>
                  Save Stock In
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default StockIn;
