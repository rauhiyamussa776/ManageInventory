
import React, { useMemo, useState } from 'react';
import './StockIn.css';
import './StockBatches.css';

const STOCK_IN_KEY = 'rahanStockInHistory';
const STOCK_OUT_KEY = 'rahanStockOutHistory';
const ARCHIVE_KEY = 'rahanArchivedBatches';

const readStorage = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const saveStorage = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const getRemaining = (batch) => {
  const value = Number(batch.quantityRemaining ?? batch.quantity ?? 0);
  return Math.max(0, value);
};

const formatQuantity = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 2
  });

const StockBatches = () => {
  const [stockInHistory, setStockInHistory] = useState(
    () => readStorage(STOCK_IN_KEY)
  );

  const [stockOutHistory] = useState(
    () => readStorage(STOCK_OUT_KEY)
  );

  const [archivedBatches, setArchivedBatches] = useState(
    () => readStorage(ARCHIVE_KEY)
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState('ACTIVE');

  // Calculate remaining quantity using Stock Out allocations.
  const batches = useMemo(() => {
    return stockInHistory.map((batch) => {
      const issuedFromBatch = stockOutHistory.reduce(
        (total, movement) => {
          const allocations = movement.batchAllocations || [];

          const issued = allocations
            .filter(
              (allocation) =>
                allocation.batchNumber === batch.batchNumber &&
                movement.productName === batch.productName
            )
            .reduce(
              (sum, allocation) =>
                sum + Number(allocation.quantityIssued || 0),
              0
            );

          return total + issued;
        },
        0
      );

      const remaining = Math.max(
        0,
        Number(batch.quantity) - issuedFromBatch
      );

      const isExpired =
        batch.expiryDate &&
        new Date(batch.expiryDate) < new Date(
          new Date().toDateString()
        );

      return {
        ...batch,
        quantityRemaining: remaining,
        status:
          remaining <= 0
            ? 'COMPLETED'
            : isExpired
              ? 'EXPIRED'
              : 'ACTIVE'
      };
    });
  }, [stockInHistory, stockOutHistory]);

  const activeBatches = batches.filter(
    (batch) => !archivedBatches.some(
      (archived) => archived.batchNumber === batch.batchNumber
    )
  );

  const completedBatches = activeBatches.filter(
    (batch) => batch.quantityRemaining <= 0
  );

  const archivedBatchNumbers = archivedBatches.map(
    (batch) => batch.batchNumber
  );

  const filteredBatches = useMemo(() => {
    const source =
      activeTab === 'ARCHIVED'
        ? archivedBatches
        : activeBatches;

    return source.filter((batch) => {
      const matchesSearch =
        batch.productName?.toLowerCase().includes(
          searchTerm.toLowerCase()
        ) ||
        batch.batchNumber?.toLowerCase().includes(
          searchTerm.toLowerCase()
        );

      const remaining = getRemaining(batch);

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && remaining > 0) ||
        (statusFilter === 'COMPLETED' && remaining <= 0);

      return matchesSearch && matchesStatus;
    });
  }, [
    activeTab,
    archivedBatches,
    activeBatches,
    searchTerm,
    statusFilter
  ]);

  const handleArchive = () => {
    if (!selectedBatch) return;

    const remaining = getRemaining(selectedBatch);

    if (remaining > 0) {
      alert(
        'This batch still has remaining stock. It cannot be archived.'
      );
      return;
    }

    const updatedArchive = [
      ...archivedBatches,
      {
        ...selectedBatch,
        archivedAt: new Date().toISOString()
      }
    ];

    setArchivedBatches(updatedArchive);
    saveStorage(ARCHIVE_KEY, updatedArchive);

    setShowConfirm(false);
    setSelectedBatch(null);
  };

  const handleRestore = (batch) => {
    const updatedArchive = archivedBatches.filter(
      (item) => item.batchNumber !== batch.batchNumber
    );

    setArchivedBatches(updatedArchive);
    saveStorage(ARCHIVE_KEY, updatedArchive);
  };

  const openArchiveConfirmation = (batch) => {
    setSelectedBatch(batch);
    setShowConfirm(true);
  };

  const getStatusBadge = (batch) => {
    if (getRemaining(batch) <= 0) {
      return 'completed';
    }

    if (
      batch.expiryDate &&
      new Date(batch.expiryDate) < new Date(new Date().toDateString())
    ) {
      return 'expired';
    }

    return 'active';
  };

  return (
    <div className="stock-batches-page">

      {/* Page Header */}
      <div className="page-header mb-4">
        <div>
          <h3 className="fw-bold mb-1">Stock Batches</h3>
          <p className="text-muted mb-0">
            Monitor product batches, remaining quantities and expiry dates.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">

        <div className="col-md-3 col-sm-6">
          <div className="card batch-summary-card">
            <div className="card-body">
              <p className="text-muted mb-2">Total Batches</p>
              <h3>{batches.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card batch-summary-card">
            <div className="card-body">
              <p className="text-muted mb-2">Active Batches</p>
              <h3 className="text-success">
                {activeBatches.filter(
                  (batch) => batch.quantityRemaining > 0
                ).length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card batch-summary-card">
            <div className="card-body">
              <p className="text-muted mb-2">Completed Batches</p>
              <h3 className="text-secondary">
                {completedBatches.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card batch-summary-card">
            <div className="card-body">
              <p className="text-muted mb-2">Archived Batches</p>
              <h3 className="text-primary">
                {archivedBatches.length}
              </h3>
            </div>
          </div>
        </div>

      </div>

      {/* Batch Table */}
      <div className="card border-0 shadow-sm">

        <div className="card-header bg-white border-0 p-3">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

            <div>
              <h5 className="fw-bold mb-0">Batch Records</h5>
              <small className="text-muted">
                View and manage inventory batches
              </small>
            </div>

            <div className="batch-tabs">
              <button
                className={`btn btn-sm ${
                  activeTab === 'ACTIVE'
                    ? 'btn-primary'
                    : 'btn-outline-secondary'
                }`}
                onClick={() => {
                  setActiveTab('ACTIVE');
                  setStatusFilter('ALL');
                }}
              >
                Active & Completed
              </button>

              <button
                className={`btn btn-sm ${
                  activeTab === 'ARCHIVED'
                    ? 'btn-primary'
                    : 'btn-outline-secondary'
                }`}
                onClick={() => {
                  setActiveTab('ARCHIVED');
                  setStatusFilter('ALL');
                }}
              >
                Archived
              </button>
            </div>

          </div>
        </div>

        {/* Search and Filter */}
        <div className="batch-toolbar">
          <div className="input-group batch-search">
            <span className="input-group-text bg-white">
              <i className="bi bi-search"></i>
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="Search product or batch number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {activeTab === 'ACTIVE' && (
            <select
              className="form-select batch-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
            </select>
          )}
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="table batch-table align-middle mb-0">

            <thead className="table-light">
              <tr>
                <th>Batch Number</th>
                <th>Product Name</th>
                <th>Quantity Received</th>
                <th>Remaining Quantity</th>
                <th>Received Date</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredBatches.length > 0 ? (
                filteredBatches.map((batch) => {
                  const status = getStatusBadge(batch);

                  return (
                    <tr key={batch.batchNumber}>
                      <td className="fw-semibold">
                        {batch.batchNumber}
                      </td>

                      <td>{batch.productName}</td>

                      <td>
                        {formatQuantity(batch.quantity)} kg
                      </td>

                      <td className="fw-semibold">
                        {formatQuantity(
                          activeTab === 'ARCHIVED'
                            ? batch.quantityRemaining
                            : batch.quantityRemaining
                        )} kg
                      </td>

                      <td>{batch.receivedDate || 'N/A'}</td>

                      <td>{batch.expiryDate || 'N/A'}</td>

                      <td>
                        <span className={`batch-status ${status}`}>
                          {status === 'ACTIVE'
                            ? 'Active'
                            : status === 'COMPLETED'
                              ? 'Completed'
                              : 'Expired'}
                        </span>
                      </td>

                      <td>
                        {activeTab === 'ARCHIVED' ? (
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleRestore(batch)}
                          >
                            <i className="bi bi-arrow-counterclockwise me-1"></i>
                            Restore
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            disabled={batch.quantityRemaining > 0}
                            onClick={() =>
                              openArchiveConfirmation(batch)
                            }
                            title={
                              batch.quantityRemaining > 0
                                ? 'Only completed batches can be archived'
                                : 'Archive batch'
                            }
                          >
                            <i className="bi bi-archive me-1"></i>
                            Archive
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-5">
                    <i className="bi bi-inbox fs-2 text-muted"></i>
                    <p className="text-muted mt-2 mb-0">
                      No batch records found.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </div>

      {/* Archive Confirmation Modal */}
      {showConfirm && selectedBatch && (
        <div className="batch-modal-backdrop">
          <div className="modal-dialog">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Archive Batch
                </h5>

                <button
                  className="btn-close"
                  onClick={() => setShowConfirm(false)}
                ></button>
              </div>

              <div className="modal-body">
                <p>
                  Are you sure you want to archive this completed batch?
                </p>

                <div className="alert alert-light border mb-0">
                  <strong>{selectedBatch.batchNumber}</strong>
                  <br />
                  {selectedBatch.productName}
                  <br />
                  Remaining: {formatQuantity(
                    selectedBatch.quantityRemaining
                  )} kg
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-light"
                  onClick={() => setShowConfirm(false)}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-primary"
                  onClick={handleArchive}
                >
                  <i className="bi bi-archive me-1"></i>
                  Confirm Archive
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default StockBatches;
