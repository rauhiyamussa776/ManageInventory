
import React, { useState } from 'react';
import './Dashboard.css';

const Inventory = () => {
  // Initial Products
  const [products, setProducts] = useState([
    {
      id: 'PRD-001',
      name: 'Basmati Rice (50Kg)',
      category: 'Food & Grains',
      buyPrice: 95000,
      sellPrice: 115000,
      stock: 45,
      minLevel: 10
    },
    {
      id: 'PRD-002',
      name: 'Cooking Oil (20L)',
      category: 'Cooking Oils',
      buyPrice: 58000,
      sellPrice: 68000,
      stock: 4,
      minLevel: 10
    },
    {
      id: 'PRD-003',
      name: 'Sugar (25Kg Bag)',
      category: 'Food & Grains',
      buyPrice: 62000,
      sellPrice: 72000,
      stock: 2,
      minLevel: 8
    },
    {
      id: 'PRD-004',
      name: 'Washing Powder (Carton)',
      category: 'Cleaning',
      buyPrice: 28000,
      sellPrice: 34000,
      stock: 22,
      minLevel: 5
    }
  ]);

  // Stock Movement History
  const [movements, setMovements] = useState([
    {
      id: 'TRK-102',
      date: 'Today, 10:30 AM',
      product: 'Basmati Rice (50Kg)',
      type: 'Stock In',
      qty: 30,
      note: 'Supplier Delivery #44'
    },
    {
      id: 'TRK-101',
      date: 'Today, 09:45 AM',
      product: 'Cooking Oil (20L)',
      type: 'Stock Out',
      qty: 5,
      note: 'Customer Sale'
    }
  ]);

  // Search and Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);

  const [movementModal, setMovementModal] = useState({
    show: false,
    type: 'Stock In',
    product: null
  });

  // New Product Form
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Food & Grains',
    buyPrice: '',
    sellPrice: '',
    stock: '',
    minLevel: 5
  });

  const [moveQty, setMoveQty] = useState('');
  const [moveNote, setMoveNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Filter Products
  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' || item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Add New Product
  const handleAddProduct = (e) => {
    e.preventDefault();

    const nextNumber = products.length + 1;

    const created = {
      id: `PRD-${String(nextNumber).padStart(3, '0')}`,
      name: newProduct.name.trim(),
      category: newProduct.category,
      buyPrice: Number(newProduct.buyPrice),
      sellPrice: Number(newProduct.sellPrice),
      stock: Number(newProduct.stock),
      minLevel: Number(newProduct.minLevel)
    };

    if (
      !created.name ||
      created.buyPrice <= 0 ||
      created.sellPrice <= 0 ||
      created.stock < 0 ||
      created.minLevel < 0
    ) {
      return;
    }

    setProducts((prev) => [created, ...prev]);

    if (created.stock > 0) {
      setMovements((prev) => [
        {
          id: `TRK-${100 + prev.length + 1}`,
          date: 'Just now',
          product: created.name,
          type: 'Stock In',
          qty: created.stock,
          note: 'Initial Opening Stock'
        },
        ...prev
      ]);
    }

    setNewProduct({
      name: '',
      category: 'Food & Grains',
      buyPrice: '',
      sellPrice: '',
      stock: '',
      minLevel: 5
    });

    setShowAddModal(false);
  };

  // Open Stock Movement Modal
  const openMovementModal = (type, product = products[0]) => {
    if (!product) return;

    setErrorMsg('');
    setMoveQty('');
    setMoveNote('');

    setMovementModal({
      show: true,
      type,
      product
    });
  };

  // Record Stock In / Stock Out
  const handleMovementSubmit = (e) => {
    e.preventDefault();

    const qty = Number(moveQty);
    const targetProduct = movementModal.product;

    if (!targetProduct || !Number.isInteger(qty) || qty <= 0) {
      setErrorMsg('Please enter a valid whole-number quantity.');
      return;
    }

    const currentProduct = products.find(
      (item) => item.id === targetProduct.id
    );

    if (!currentProduct) {
      setErrorMsg('Product not found.');
      return;
    }

    if (
      movementModal.type === 'Stock Out' &&
      qty > currentProduct.stock
    ) {
      setErrorMsg(
        `Insufficient stock! Only ${currentProduct.stock} units available.`
      );
      return;
    }

    // Update Product Stock
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === targetProduct.id) {
          const newStock =
            movementModal.type === 'Stock In'
              ? item.stock + qty
              : item.stock - qty;

          return {
            ...item,
            stock: newStock
          };
        }

        return item;
      })
    );

    // Add Movement Record
    setMovements((prev) => [
      {
        id: `TRK-${100 + prev.length + 1}`,
        date: 'Just now',
        product: currentProduct.name,
        type: movementModal.type,
        qty,
        note:
          moveNote ||
          (movementModal.type === 'Stock In'
            ? 'Restocked'
            : 'Issued / Sold')
      },
      ...prev
    ]);

    setMovementModal({
      show: false,
      type: 'Stock In',
      product: null
    });

    setMoveQty('');
    setMoveNote('');
    setErrorMsg('');
  };

  return (
    <div className="container-fluid px-0">

      {/* HEADER AND ACTION BUTTONS */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">

        <div>
          <h4 className="fw-bold text-dark mb-1">
            Inventory & Stock Tracking
          </h4>

          <p className="text-muted small mb-0">
            Manage products, record incoming deliveries and track outgoing stock.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">

          <button
            className="btn btn-success btn-sm px-3 py-2 fw-semibold shadow-sm"
            onClick={() => openMovementModal('Stock In')}
          >
            <i className="bi bi-plus-circle me-1"></i>
            Stock In
          </button>

          <button
            className="btn btn-warning text-dark btn-sm px-3 py-2 fw-semibold shadow-sm"
            onClick={() => openMovementModal('Stock Out')}
          >
            <i className="bi bi-dash-circle me-1"></i>
            Stock Out
          </button>

          <button
            className="btn btn-primary btn-sm px-3 py-2 fw-semibold shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            <i className="bi bi-box-seam me-1"></i>
            Add Product
          </button>

        </div>
      </div>

      {/* PRODUCTS INVENTORY TABLE */}
      <div className="card dash-card p-3 mb-4">

        <div className="row g-2 align-items-center mb-3">

          <div className="col-12 col-md-5">
            <div className="input-group input-group-sm">

              <span className="input-group-text bg-light">
                <i className="bi bi-search text-muted"></i>
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Search product name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>
          </div>

          <div className="col-12 col-md-3">
            <select
              className="form-select form-select-sm"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Food & Grains">Food & Grains</option>
              <option value="Cooking Oils">Cooking Oils</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Beverages">Beverages</option>
            </select>
          </div>

          <div className="col-12 col-md-4 text-md-end">
            <span className="badge bg-light text-dark border px-3 py-2">
              Showing {filteredProducts.length} Products
            </span>
          </div>

        </div>

        <div className="table-responsive">

          <table className="table table-hover align-middle mb-0">

            <thead className="table-light small text-muted">
              <tr>
                <th>Code</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Selling Price</th>
                <th>In Stock</th>
                <th>Status</th>
                <th className="text-end">Quick Actions</th>
              </tr>
            </thead>

            <tbody className="small">

              {filteredProducts.length > 0 ? (
                filteredProducts.map((item) => {
                  const isLow = item.stock <= item.minLevel;

                  return (
                    <tr key={item.id}>

                      <td className="fw-bold text-primary">
                        {item.id}
                      </td>

                      <td className="fw-semibold text-dark">
                        {item.name}
                      </td>

                      <td>{item.category}</td>

                      <td>
                        TZS {item.sellPrice.toLocaleString()}
                      </td>

                      <td className="fw-bold fs-6">
                        {item.stock}
                      </td>

                      <td>
                        <span
                          className={`badge rounded-pill ${
                            isLow
                              ? 'badge-soft-amber'
                              : 'badge-soft-teal'
                          }`}
                        >
                          {isLow ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>

                      <td className="text-end">
                        <div className="btn-group btn-group-sm">

                          <button
                            className="btn btn-outline-success"
                            title="Stock In"
                            onClick={() =>
                              openMovementModal('Stock In', item)
                            }
                          >
                            + In
                          </button>

                          <button
                            className="btn btn-outline-danger"
                            title="Stock Out"
                            onClick={() =>
                              openMovementModal('Stock Out', item)
                            }
                          >
                            - Out
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    No products found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>
      </div>

      {/* STOCK MOVEMENT TRACKING LOG */}
      <div className="card dash-card p-3">

        <h6 className="fw-bold text-dark mb-3">
          <i className="bi bi-arrow-left-right text-primary me-2"></i>
          Stock Movement Tracking Log
        </h6>

        <div className="table-responsive">

          <table className="table table-sm table-hover align-middle mb-0">

            <thead className="table-light small text-muted">
              <tr>
                <th>Tracking ID</th>
                <th>Time / Date</th>
                <th>Product</th>
                <th>Movement</th>
                <th>Quantity</th>
                <th>Reference / Note</th>
              </tr>
            </thead>

            <tbody className="small">

              {movements.map((log) => (
                <tr key={log.id}>

                  <td className="fw-bold text-primary">
                    {log.id}
                  </td>

                  <td>{log.date}</td>

                  <td className="fw-semibold">
                    {log.product}
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        log.type === 'Stock In'
                          ? 'bg-success-subtle text-success'
                          : 'bg-danger-subtle text-danger'
                      }`}
                    >
                      {log.type}
                    </span>
                  </td>

                  <td className="fw-bold">
                    {log.type === 'Stock In' ? '+' : '-'}
                    {log.qty}
                  </td>

                  <td>{log.note}</td>

                </tr>
              ))}

              {movements.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-3">
                    No stock movements recorded yet.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* MODAL 1: ADD NEW PRODUCT */}
      {showAddModal && (

        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >

          <div className="modal-dialog modal-dialog-centered">

            <div className="modal-content border-0 shadow">

              <div className="modal-header bg-primary text-white">

                <h5 className="modal-title fw-bold">
                  <i className="bi bi-box-seam me-2"></i>
                  Add New Product
                </h5>

                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowAddModal(false)}
                ></button>

              </div>

              <form onSubmit={handleAddProduct}>

                <div className="modal-body">

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Product Name
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Wheat Flour (50Kg)"
                      value={newProduct.name}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          name: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Category
                    </label>

                    <select
                      className="form-select"
                      value={newProduct.category}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          category: e.target.value
                        })
                      }
                    >
                      <option value="Food & Grains">Food & Grains</option>
                      <option value="Cooking Oils">Cooking Oils</option>
                      <option value="Cleaning">Cleaning</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>

                  <div className="row g-3">

                    <div className="col-6">
                      <label className="form-label fw-semibold">
                        Buying Price (TZS)
                      </label>

                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={newProduct.buyPrice}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            buyPrice: e.target.value
                          })
                        }
                        required
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold">
                        Selling Price (TZS)
                      </label>

                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={newProduct.sellPrice}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            sellPrice: e.target.value
                          })
                        }
                        required
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold">
                        Initial Stock Qty
                      </label>

                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={newProduct.stock}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            stock: e.target.value
                          })
                        }
                        required
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold">
                        Re-order Alert Level
                      </label>

                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={newProduct.minLevel}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            minLevel: e.target.value
                          })
                        }
                        required
                      />
                    </div>

                  </div>
                </div>

                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary fw-semibold"
                  >
                    <i className="bi bi-check-circle me-1"></i>
                    Save Product
                  </button>

                </div>

              </form>

            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: STOCK IN / STOCK OUT */}
      {movementModal.show && (

        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >

          <div className="modal-dialog modal-dialog-centered">

            <div className="modal-content border-0 shadow">

              <div
                className={`modal-header ${
                  movementModal.type === 'Stock In'
                    ? 'bg-success text-white'
                    : 'bg-warning text-dark'
                }`}
              >

                <h5 className="modal-title fw-bold">

                  <i
                    className={`bi ${
                      movementModal.type === 'Stock In'
                        ? 'bi-plus-circle'
                        : 'bi-dash-circle'
                    } me-2`}
                  ></i>

                  Record {movementModal.type}

                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() =>
                    setMovementModal({
                      show: false,
                      type: 'Stock In',
                      product: null
                    })
                  }
                ></button>

              </div>

              <form onSubmit={handleMovementSubmit}>

                <div className="modal-body">

                  {errorMsg && (
                    <div className="alert alert-danger py-2 small">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      {errorMsg}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Select Product
                    </label>

                    <select
                      className="form-select"
                      value={movementModal.product?.id || ''}
                      onChange={(e) => {
                        const selected = products.find(
                          (p) => p.id === e.target.value
                        );

                        setMovementModal({
                          ...movementModal,
                          product: selected
                        });
                      }}
                      required
                    >

                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Available: {p.stock})
                        </option>
                      ))}

                    </select>
                  </div>

                  {movementModal.product && (
                    <div className="alert alert-light border py-2 small">
                      Available Stock:
                      <strong className="ms-2">
                        {movementModal.product.stock} units
                      </strong>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Quantity ({movementModal.type})
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      className="form-control"
                      placeholder="Enter quantity"
                      value={moveQty}
                      onChange={(e) => setMoveQty(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Note / Reference (Optional)
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder={
                        movementModal.type === 'Stock In'
                          ? 'e.g. Invoice #105'
                          : 'e.g. Sold to Shop B'
                      }
                      value={moveNote}
                      onChange={(e) => setMoveNote(e.target.value)}
                    />
                  </div>

                </div>

                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() =>
                      setMovementModal({
                        show: false,
                        type: 'Stock In',
                        product: null
                      })
                    }
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className={`btn fw-semibold ${
                      movementModal.type === 'Stock In'
                        ? 'btn-success'
                        : 'btn-warning'
                    }`}
                  >
                    Confirm {movementModal.type}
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

export default Inventory;
