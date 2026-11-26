
import React, { useMemo, useState } from 'react';
import './StockIn.css';
import './StockMovement.css';

const STOCK_IN_KEY = 'rahanStockInHistory';
const STOCK_OUT_KEY = 'rahanStockOutHistory';

const readStorage = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || [];
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const formatQuantity = (value) => {
  return (Number(value) || 0).toLocaleString();
};

const StockMovements = () => {
  const [stockInHistory] = useState(() =>
    readStorage(STOCK_IN_KEY)
  );

  const [stockOutHistory] = useState(() =>
    readStorage(STOCK_OUT_KEY)
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [movementFilter, setMovementFilter] = useState('ALL');

  // Convert Stock In and Stock Out records into one movement list.
  const movements = useMemo(() => {
    const stockInMovements = stockInHistory.map((record) => ({
      id: `IN-${record.id}`,
      transactionId: record.id,
      movementDate: record.receivedDate || '',
      productName: record.productName || 'Unknown Product',
      movementType: 'IN',
      batchNumber: record.batchNumber || 'N/A',
      quantity: Number(record.quantity) || 0
    }));

    // One Stock Out transaction may use more than one batch.
    // Show each batch allocation as a separate movement row.
    const stockOutMovements = stockOutHistory.flatMap((record) => {
      const allocations = Array.isArray(record.batchAllocations)
        ? record.batchAllocations
        : [];

      if (allocations.length > 0) {
        return allocations.map((batch, index) => ({
          id: `OUT-${record.id}-${index}`,
          transactionId: record.id,
          movementDate: record.stockOutDate || '',
          productName: record.productName || 'Unknown Product',
          movementType: 'OUT',
          batchNumber: batch.batchNumber || 'N/A',
          quantity: Number(batch.quantityIssued) || 0
        }));
      }

      // Fallback for older Stock Out records without batch allocations.
      return [{
        id: `OUT-${record.id}`,
        transactionId: record.id,
        movementDate: record.stockOutDate || '',
        productName: record.productName || 'Unknown Product',
        movementType: 'OUT',
        batchNumber: 'N/A',
        quantity: Number(record.quantity) || 0
      }];
    });

    return [...stockInMovements, ...stockOutMovements].sort(
      (a, b) =>
        String(b.movementDate).localeCompare(String(a.movementDate)) ||
        String(b.transactionId).localeCompare(String(a.transactionId))
    );
  }, [stockInHistory, stockOutHistory]);

  // Summary counts are transaction records, not individual batch rows.
  const totalStockIn = stockInHistory.length;
  const totalStockOut = stockOutHistory.length;
  const totalMovements = totalStockIn + totalStockOut;

  // Search and movement type filter.
  const filteredMovements = movements.filter((movement) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      movement.productName.toLowerCase().includes(search) ||
      movement.batchNumber.toLowerCase().includes(search) ||
      movement.movementDate.toLowerCase().includes(search);

    const matchesType =
      movementFilter === 'ALL' ||
      movement.movementType === movementFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="stock-in-page stock-movements-page">

      {/* PAGE HEADER */}
      <div className="stock-in-header">
        <div>
          <h2>Stock Movement History</h2>
          <p>
            View all incoming and outgoing stock transactions.
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="stock-summary-card">
            <div className="summary-icon green">
              <i className="bi bi-box-arrow-in-down"></i>
            </div>

            <div>
              <p>Total Stock In Movements</p>
              <h4>{totalStockIn}</h4>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stock-summary-card">
            <div className="summary-icon orange">
              <i className="bi bi-box-arrow-up"></i>
            </div>

            <div>
              <p>Total Stock Out Movements</p>
              <h4>{totalStockOut}</h4>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stock-summary-card">
            <div className="summary-icon blue">
              <i className="bi bi-arrow-left-right"></i>
            </div>

            <div>
              <p>Total Movements</p>
              <h4>{totalMovements}</h4>
            </div>
          </div>
        </div>

      </div>

      {/* MOVEMENT HISTORY TABLE */}
      <div className="stock-in-card">

        <div className="stock-in-card-header movement-card-header">
          <div>
            <h5>Movement Records</h5>
            <p>
              Complete history of stock received and stock issued.
            </p>
          </div>

          <span className="history-count">
            {filteredMovements.length} Records
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="movement-toolbar">

          <div className="movement-search">
            <div className="input-group">
              <span className="input-group-text bg-light">
                <i className="bi bi-search text-muted"></i>
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Search product, batch or date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="movement-filter">
            <select
              className="form-select"
              value={movementFilter}
              onChange={(e) => setMovementFilter(e.target.value)}
            >
              <option value="ALL">All Movements</option>
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
            </select>
          </div>

        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="table stock-in-table align-middle movement-table">

            <thead>
              <tr>
                <th>Movement Date</th>
                <th>Product Name</th>
                <th>Movement Type</th>
                <th>Batch Number</th>
                <th>Quantity (kg)</th>
              </tr>
            </thead>

            <tbody>
              {filteredMovements.length > 0 ? (
                filteredMovements.map((movement) => (
                  <tr key={movement.id}>

                    <td>
                      {movement.movementDate || 'N/A'}
                    </td>

                    <td className="fw-semibold">
                      {movement.productName}
                    </td>

                    <td>
                      <span
                        className={`movement-type-badge ${
                          movement.movementType === 'IN'
                            ? 'movement-type-in'
                            : 'movement-type-out'
                        }`}
                      >
                        {movement.movementType === 'IN' ? (
                          <i className="bi bi-arrow-down-circle me-1"></i>
                        ) : (
                          <i className="bi bi-arrow-up-circle me-1"></i>
                        )}

                        {movement.movementType}
                      </span>
                    </td>

                    <td>
                      <span className="batch-number">
                        {movement.batchNumber}
                      </span>
                    </td>

                    <td className="fw-bold">
                      {formatQuantity(movement.quantity)} kg
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-5 text-muted"
                  >
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>

                    {movements.length === 0
                      ? 'No stock movements recorded yet.'
                      : 'No movements match your search.'}
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
};

export default StockMovements;
