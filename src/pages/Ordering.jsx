
import React, { useEffect, useMemo, useState } from 'react';
import './Dashboard.css';
import './Ordering.css';

const PRODUCTS_KEY = 'rahanProducts';
const STOCK_IN_KEY = 'rahanStockInHistory';

const readStorage = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const Ordering = ({ currentUser = 'Admin' }) => {
  const [products, setProducts] = useState(() => readStorage(PRODUCTS_KEY));
  const [stockInHistory, setStockInHistory] = useState(() => readStorage(STOCK_IN_KEY));
  const [searchTerm, setSearchTerm] = useState('');
  const [printTimestamp, setPrintTimestamp] = useState('');

  // Refresh data whenever this page is opened or focused.
  useEffect(() => {
    const refreshData = () => {
      setProducts(readStorage(PRODUCTS_KEY));
      setStockInHistory(readStorage(STOCK_IN_KEY));
    };

    window.addEventListener('focus', refreshData);
    window.addEventListener('storage', refreshData);

    return () => {
      window.removeEventListener('focus', refreshData);
      window.removeEventListener('storage', refreshData);
    };
  }, []);

  // Calculate available stock from all remaining batches.
  const getAvailableStock = (productName) => {
    return stockInHistory
      .filter((batch) => batch.productName === productName)
      .reduce((total, batch) => {
        const remaining = Number(
          batch.quantityRemaining ?? batch.quantity ?? 0
        );

        return total + Math.max(0, remaining);
      }, 0);
  };

  const productStockList = useMemo(() => {
    return products.map((product) => {
      const availableStock = getAvailableStock(product.name);
      const minimumStock = Number(product.minStockLevel ?? 20);

      let status = 'In Stock';

      if (availableStock <= 0) {
        status = 'Out of Stock';
      } else if (availableStock <= minimumStock) {
        status = 'Low Stock';
      }

      return {
        ...product,
        availableStock,
        minimumStock,
        status,
      };
    });
  }, [products, stockInHistory]);

  const lowStockItems = productStockList.filter(
    (item) => item.status === 'Low Stock'
  );

  const outOfStockItems = productStockList.filter(
    (item) => item.status === 'Out of Stock'
  );

  const filteredLowStock = lowStockItems.filter((item) => {
    const search = searchTerm.toLowerCase();

    return (
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search) ||
      item.id.toLowerCase().includes(search)
    );
  });

  const filteredOutOfStock = outOfStockItems.filter((item) => {
    const search = searchTerm.toLowerCase();

    return (
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search) ||
      item.id.toLowerCase().includes(search)
    );
  });

  const handlePrint = () => {
    setPrintTimestamp(
      new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    );

    setTimeout(() => window.print(), 200);
  };

  const renderProductTable = (items, emptyMessage) => (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0 ordering-table">
        <thead>
          <tr>
            <th>No.</th>
            <th>Product Code</th>
            <th>Product Name</th>
            <th>Category</th>
            <th>Current Stock</th>
            <th>Minimum Stock</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {items.length > 0 ? (
            items.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td className="fw-semibold text-primary">{item.id}</td>
                <td className="fw-semibold text-dark">{item.name}</td>
                <td>{item.category}</td>
                <td className="fw-bold">
                  {item.availableStock.toFixed(2)} kg
                </td>
                <td>{item.minimumStock.toFixed(2)} kg</td>
                <td>
                  <span
                    className={`badge ${
                      item.status === 'Out of Stock'
                        ? 'ordering-badge-out'
                        : 'ordering-badge-low'
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center py-4 text-muted">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="ordering-page">

      {/* SCREEN HEADER */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 no-print">
        <div>
          <h4 className="fw-bold text-dark mb-1">Order & Re-order</h4>
          <p className="text-muted small mb-0">
            Monitor products that need additional stock.
          </p>
        </div>

        <button
          className="btn btn-primary px-4 py-2 fw-semibold"
          onClick={handlePrint}
          disabled={lowStockItems.length + outOfStockItems.length === 0}
        >
          <i className="bi bi-printer me-2"></i>
          Print Re-order Report
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="row g-3 mb-4 no-print">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card ordering-summary-card h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted small mb-1">Products Requiring Attention</p>
                <h3 className="fw-bold mb-0">
                  {lowStockItems.length + outOfStockItems.length}
                </h3>
              </div>
              <div className="ordering-icon ordering-icon-blue">
                <i className="bi bi-box-seam"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card ordering-summary-card h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted small mb-1">Low Stock Products</p>
                <h3 className="fw-bold text-warning mb-0">
                  {lowStockItems.length}
                </h3>
              </div>
              <div className="ordering-icon ordering-icon-amber">
                <i className="bi bi-exclamation-triangle"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card ordering-summary-card h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <p className="text-muted small mb-1">Out of Stock Products</p>
                <h3 className="fw-bold text-danger mb-0">
                  {outOfStockItems.length}
                </h3>
              </div>
              <div className="ordering-icon ordering-icon-red">
                <i className="bi bi-x-circle"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="card ordering-search-card p-3 mb-4 no-print">
        <div className="row align-items-center g-2">
          <div className="col-12 col-md-7">
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search product name, code or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="col-12 col-md-5 text-md-end">
            <small className="text-muted">
              {lowStockItems.length + outOfStockItems.length} products need attention
            </small>
          </div>
        </div>
      </div>

      {/* PRINT REPORT AREA */}
      <div className="ordering-print-area">

        <div className="ordering-print-header">
          <h3 className="fw-bold mb-1">RAHAN SUPPLIES</h3>
          <h5 className="fw-semibold mb-2">RE-ORDER REPORT</h5>
          <p className="mb-1">
            Report Date: {printTimestamp || new Date().toLocaleDateString('en-GB')}
          </p>
          <p className="mb-0">
            Prepared by: {currentUser}
          </p>
        </div>

        {/* LOW STOCK */}
        <div className="card dash-card p-3 mb-4 ordering-report-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">
              <i className="bi bi-exclamation-triangle-fill text-warning me-2"></i>
              Low Stock Products
            </h6>
            <span className="badge ordering-badge-low">
              {lowStockItems.length} Products
            </span>
          </div>

          {renderProductTable(
            filteredLowStock,
            'No low stock products found.'
          )}
        </div>

        {/* OUT OF STOCK */}
        <div className="card dash-card p-3 mb-4 ordering-report-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">
              <i className="bi bi-x-circle-fill text-danger me-2"></i>
              Out of Stock Products
            </h6>
            <span className="badge ordering-badge-out">
              {outOfStockItems.length} Products
            </span>
          </div>

          {renderProductTable(
            filteredOutOfStock,
            'No out of stock products found.'
          )}
        </div>

        <div className="ordering-print-footer">
          <span>RAHAN SUPPLIES Inventory Management System</span>
          <span>Printed by: {currentUser}</span>
        </div>
      </div>

    </div>
  );
};

export default Ordering;
