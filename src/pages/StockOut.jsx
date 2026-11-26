import React, { useMemo, useState } from 'react';
import './StockIn.css';
import './StockOut.css';

const STOCK_IN_KEY = 'rahanStockInHistory';
const STOCK_OUT_KEY = 'rahanStockOutHistory';

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const emptyForm = {
  productName: '',
  quantity: '',
  stockOutDate: getToday()
};

const readStorage = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const getRemaining = (batch) => {
  const remaining = batch.quantityRemaining ?? batch.quantity;
  return Math.max(0, Number(remaining) || 0);
};

const roundQuantity = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const StockOut = () => {
  const [stockHistory, setStockHistory] = useState(() =>
    readStorage(STOCK_IN_KEY)
  );

  const [stockOutHistory, setStockOutHistory] = useState(() =>
    readStorage(STOCK_OUT_KEY)
  );

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [message, setMessage] = useState('');

  // Products are obtained from Stock In batches.
  const products = useMemo(() => {
    return [...new Set(
      stockHistory
        .filter((batch) => getRemaining(batch) > 0)
        .map((batch) => batch.productName)
        .filter(Boolean)
    )].sort();
  }, [stockHistory]);

  // Calculate available stock for the selected product.
  const availableStock = useMemo(() => {
    if (!formData.productName) return 0;

    return roundQuantity(
      stockHistory
        .filter((batch) => batch.productName === formData.productName)
        .reduce((total, batch) => total + getRemaining(batch), 0)
    );
  }, [stockHistory, formData.productName]);

  const totalQuantityIssued = stockOutHistory.reduce(
    (total, record) => total + Number(record.quantity || 0),
    0
  );

  const openModal = () => {
    // Read the latest batches when opening the form.
    const latestStock = readStorage(STOCK_IN_KEY);

    setStockHistory(latestStock);
    setFormData(emptyForm);
    setMessage('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setMessage('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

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

    if (!formData.stockOutDate) {
      setMessage('Please select the stock out date.');
      return;
    }

    // Read the latest data to avoid using an old page state.
    const latestStock = readStorage(STOCK_IN_KEY);

    const productBatches = latestStock
      .filter(
        (batch) =>
          batch.productName === formData.productName &&
          getRemaining(batch) > 0
      )
      .sort((a, b) => {
        const dateComparison = String(a.receivedDate || '')
          .localeCompare(String(b.receivedDate || ''));

        if (dateComparison !== 0) return dateComparison;

        return String(a.batchNumber || '')
          .localeCompare(String(b.batchNumber || ''));
      });

    const currentAvailable = roundQuantity(
      productBatches.reduce(
        (total, batch) => total + getRemaining(batch),
        0
      )
    );

    if (quantity > currentAvailable) {
      setMessage(
        `Insufficient stock. Available quantity is ${currentAvailable} kg.`
      );
      setStockHistory(latestStock);
      return;
    }

    let quantityToIssue = quantity;
    const batchAllocations = [];

    // FIFO: consume the oldest batch first.
    const updatedStock = latestStock.map((batch) => {
      if (batch.productName !== formData.productName) {
        return batch;
      }

      const remaining = getRemaining(batch);

      if (remaining <= 0 || quantityToIssue <= 0) {
        return {
          ...batch,
          quantityRemaining: remaining
        };
      }

      const issued = Math.min(remaining, quantityToIssue);
      const newRemaining = roundQuantity(remaining - issued);

      batchAllocations.push({
        batchNumber: batch.batchNumber || 'N/A',
        quantityIssued: roundQuantity(issued)
      });

      quantityToIssue = roundQuantity(quantityToIssue - issued);

      return {
        ...batch,
        quantityRemaining: newRemaining
      };
      
    });
    const remainingStock = roundQuantity(
         currentAvailable - quantity
);

    const newRecord = {
      id: Date.now(),
      productName: formData.productName,
      quantity: roundQuantity(quantity),
      stockOutDate: formData.stockOutDate,
      remainingStock,
      batchAllocations
      
    };

    const updatedStockOutHistory = [
      newRecord,
      ...stockOutHistory
    ];

    try {
      localStorage.setItem(
        STOCK_IN_KEY,
        JSON.stringify(updatedStock)
      );

      localStorage.setItem(
        STOCK_OUT_KEY,
        JSON.stringify(updatedStockOutHistory)
      );

      setStockHistory(updatedStock);
      setStockOutHistory(updatedStockOutHistory);
      closeModal();
    } catch {
      setMessage('Unable to save Stock Out. Please try again.');
    }
  };

  return (
    <div className="stock-in-page stock-out-page">

      {/* Page Header */}
      <div className="stock-in-header">
        <div>
          <h2>Stock Out</h2>
          <p>Manage and record outgoing stock.</p>
        </div>

        <button
          className="btn btn-primary receive-stock-btn"
          onClick={openModal}
        >
          <i className="bi bi-plus-circle me-2"></i>
          New Stock Out
        </button>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">

        <div className="col-md-6">
          <div className="stock-summary-card">
            <div className="summary-icon blue">
              <i className="bi bi-box-arrow-up"></i>
            </div>

            <div>
              <p>Total Stock Out Records</p>
              <h4>{stockOutHistory.length}</h4>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="stock-summary-card">
            <div className="summary-icon orange">
              <i className="bi bi-box-seam"></i>
            </div>

            <div>
              <p>Total Quantity Issued</p>
              <h4>{roundQuantity(totalQuantityIssued).toLocaleString()} kg</h4>
            </div>
          </div>
        </div>

      </div>

      {/* Stock Out History */}
      <div className="stock-in-card">

        <div className="stock-in-card-header">
          <div>
            <h5>Stock Out History</h5>
            <p>List of recently issued stock.</p>
          </div>

          <span className="history-count">
            {stockOutHistory.length} Records
          </span>
        </div>

        <div className="table-responsive">
          <table className="table stock-in-table align-middle">

            <thead>
  <tr>
    <th>Product Name</th>
    <th>Quantity Issued</th>
    <th>Remaining Stock</th>
    <th>Stock Out Date</th>
    <th>Batch Details</th>
  </tr>
</thead>

            <tbody>
              {stockOutHistory.length > 0 ? (
                stockOutHistory.map((record) => (
                  <tr key={record.id}>
                    <td className="fw-semibold">
                      {record.productName}
                    </td>

                    <td>
                      <span className="quantity-badge">
                        {record.quantity} kg
                      </span>
                    </td>
                    <td>
            <span className="remaining-stock-badge">
                     {record.remainingStock} kg
                    </span>
                    </td>

                    <td>{record.stockOutDate}</td>

                    <td>
                      {record.batchAllocations?.map((batch, index) => (
                        <div key={`${record.id}-${index}`}>
                          <span className="batch-number">
                            {batch.batchNumber}
                          </span>
                          {' '}
                          <small>{batch.quantityIssued} kg</small>
                        </div>
                      ))}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    No stock out records yet.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Stock Out Modal */}
      {showModal && (
        <div
          className="stock-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="stock-modal-card stock-out-modal">

            <div className="stock-modal-header">
              <div className="d-flex align-items-center gap-3">
                <div className="modal-icon">
                  <i className="bi bi-box-arrow-up"></i>
                </div>

                <div>
                  <h5>New Stock Out</h5>
                  <p>Enter outgoing stock details.</p>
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

                    {products.map((product) => (
                      <option key={product} value={product}>
                        {product}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Available Stock */}
                <div className="mb-3">
                  <label className="form-label">
                    Available Stock
                  </label>

                  <input
                    type="text"
                    className="form-control available-stock-input"
                    value={`${availableStock} kg`}
                    readOnly
                  />
                </div>

                <div className="row g-3">

                  {/* Quantity */}
                  <div className="col-md-6">
                    <label className="form-label">
                      Quantity to Issue (kg) *
                    </label>

                    <input
                      type="number"
                      className="form-control"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      max={availableStock}
                      placeholder="Enter quantity"
                      required
                    />
                  </div>

                  {/* Date */}
                  <div className="col-md-6">
                    <label className="form-label">
                      Stock Out Date *
                    </label>

                    <input
                      type="date"
                      className="form-control"
                      name="stockOutDate"
                      value={formData.stockOutDate}
                      onChange={handleChange}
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
                  disabled={products.length === 0}
                >
                  <i className="bi bi-check-circle me-2"></i>
                  Submit Stock Out
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default StockOut;