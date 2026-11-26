
import React, { useState } from 'react';
import './Dashboard.css';

const initialCategories = [
  'Meat',
  'Rice',
  'Sugar',
  'Flour',
  'Cooking Oil'
];

const initialProducts = [
  { id: 'PRD-001', name: 'Basmati Rice', category: 'Rice', stock: 0 },
  { id: 'PRD-002', name: 'Beef', category: 'Meat', stock: 0 },
  { id: 'PRD-003', name: 'Sugar', category: 'Sugar', stock: 0 },
  { id: 'PRD-004', name: 'Wheat Flour', category: 'Flour', stock: 0 },
  { id: 'PRD-005', name: 'Cooking Oil', category: 'Cooking Oil', stock: 0 },
  { id: 'PRD-006', name: 'Goat Meat', category: 'Meat', stock: 0 },
  { id: 'PRD-007', name: 'Chicken', category: 'Meat', stock: 0 }
];

// Read Stock In batches
const readStockInHistory = () => {
  try {
    const saved = localStorage.getItem('rahanStockInHistory');
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const Inventory = () => {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);

  const [stockInHistory] = useState(readStockInHistory);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const [newProductName, setNewProductName] = useState('');
  const [newProductCategory, setNewProductCategory] = useState('');

  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryMessage, setCategoryMessage] = useState('');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalType, setModalType] = useState('');

  // Calculate available stock from remaining batch quantities
  const getAvailableStock = (productName) => {
    return stockInHistory
      .filter((batch) => batch.productName === productName)
      .reduce((total, batch) => {
        const remaining =
          batch.quantityRemaining !== undefined
            ? Number(batch.quantityRemaining)
            : Number(batch.quantity);

        return total + Math.max(0, remaining || 0);
      }, 0);
  };

  // Search and category filter
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.id.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Generate product code
  const generateProductCode = () => {
    const nextNumber = products.reduce((max, product) => {
      const number = Number(product.id.split('-')[1]);
      return Math.max(max, number);
    }, 0) + 1;

    return `PRD-${String(nextNumber).padStart(3, '0')}`;
  };

  // Add new category
  const handleAddCategory = (e) => {
    e.preventDefault();

    const categoryName = newCategoryName.trim();

    if (!categoryName) return;

    const exists = categories.some(
      (category) =>
        category.toLowerCase() === categoryName.toLowerCase()
    );

    if (exists) {
      setCategoryMessage('This category already exists.');
      return;
    }

    setCategories((prev) => [...prev, categoryName]);
    setNewCategoryName('');
    setCategoryMessage('');
    setShowCategoryModal(false);
  };

  // Add new product
  const handleAddProduct = (e) => {
    e.preventDefault();

    const name = newProductName.trim();

    if (!name || !newProductCategory) return;

    const exists = products.some(
      (product) =>
        product.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      alert('This product already exists.');
      return;
    }

    const newProduct = {
      id: generateProductCode(),
      name,
      category: newProductCategory,
      stock: 0
    };

    setProducts((prev) => [...prev, newProduct]);

    setNewProductName('');
    setNewProductCategory('');
    setShowAddModal(false);
  };

  // Open View or Edit modal
  const openProductModal = (product, type) => {
    setSelectedProduct({
      ...product,
      stock: getAvailableStock(product.name)
    });

    setModalType(type);
  };

  // Save edited product
  const handleEditProduct = (e) => {
    e.preventDefault();

    const name = selectedProduct.name.trim();

    if (!name) return;

    const duplicate = products.some(
      (product) =>
        product.id !== selectedProduct.id &&
        product.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      alert('This product name already exists.');
      return;
    }

    setProducts((prev) =>
      prev.map((product) =>
        product.id === selectedProduct.id
          ? {
              ...product,
              name,
              category: selectedProduct.category
            }
          : product
      )
    );

    setSelectedProduct(null);
    setModalType('');
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    setModalType('');
  };

  // Calculate total stock for selected category
  const categoryProducts = products.filter(
    (product) =>
      selectedCategory !== 'All' &&
      product.category === selectedCategory
  );

  const categoryAvailableStock = categoryProducts.reduce(
    (total, product) =>
      total + getAvailableStock(product.name),
    0
  );

  return (
    <div className="inventory-page">

      {/* PAGE HEADER */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

        <div>
          <h4 className="fw-bold text-dark mb-1">
            Inventory List
          </h4>

          <p className="text-muted small mb-0">
            View and manage products available in your store.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">

          <button
            className="btn btn-outline-primary px-3 py-2 fw-semibold"
            onClick={() => {
              setCategoryMessage('');
              setShowCategoryModal(true);
            }}
          >
            <i className="bi bi-tags me-2"></i>
            Manage Categories
          </button>

          <button
            className="btn btn-primary px-3 py-2 fw-semibold"
            onClick={() => setShowAddModal(true)}
          >
            <i className="bi bi-plus-circle me-2"></i>
            Add Product
          </button>

        </div>
      </div>

      {/* INVENTORY TABLE */}
      <div className="card inventory-card p-3">

        <div className="row align-items-center g-3 mb-3">

          {/* SEARCH */}
          <div className="col-12 col-lg-5">
            <div className="input-group">

              <span className="input-group-text bg-light">
                <i className="bi bi-search text-muted"></i>
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Search product, code or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>
          </div>

          {/* CATEGORY FILTER */}
          <div className="col-12 col-lg-4">
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* PRODUCT COUNT */}
          <div className="col-12 col-lg-3 text-lg-end">
            <span className="badge bg-light text-dark border px-3 py-2">
              {filteredProducts.length} Products
            </span>
          </div>

        </div>

        {/* CATEGORY QUICK FILTER */}
        <div className="d-flex flex-wrap gap-2 mb-3">

          <button
            className={`btn btn-sm ${
              selectedCategory === 'All'
                ? 'btn-primary'
                : 'btn-outline-secondary'
            }`}
            onClick={() => setSelectedCategory('All')}
          >
            All
          </button>

          {categories.map((category) => (
            <button
              key={category}
              className={`btn btn-sm ${
                selectedCategory === category
                  ? 'btn-primary'
                  : 'btn-outline-secondary'
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}

        </div>

        {/* CATEGORY AVAILABLE STOCK SUMMARY */}
        {selectedCategory !== 'All' && (
          <div className="card border-0 bg-light p-3 mb-3">

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">

              <div>
                <h6 className="fw-bold mb-1">
                  {selectedCategory} Available Stock
                </h6>

                <p className="text-muted small mb-0">
                  Total remaining stock for products in this category.
                </p>
              </div>

              <div className="text-md-end">
                <h4 className="fw-bold text-primary mb-0">
                  {categoryAvailableStock.toLocaleString()} kg
                </h4>

                <small className="text-muted">
                  Total available stock
                </small>
              </div>

            </div>
          </div>
        )}

        {/* TABLE */}
        <div className="table-responsive">

          <table className="table table-hover align-middle mb-0">

            <thead className="table-light">
              <tr>
                <th>Product Code</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Available Stock (kg)</th>
                <th>Stock Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {

                  const availableStock = getAvailableStock(product.name);
                  const isAvailable = availableStock > 0;

                  return (
                    <tr key={product.id}>

                      <td className="fw-bold text-primary">
                        {product.id}
                      </td>

                      <td className="fw-semibold text-dark">
                        {product.name}
                      </td>

                      <td>
                        <span className="badge bg-light text-dark border">
                          {product.category}
                        </span>
                      </td>

                      <td className="fw-bold">
                        {availableStock.toLocaleString()} kg
                      </td>

                      <td>
                        <span
                          className={`badge rounded-pill ${
                            isAvailable
                              ? 'inventory-status-in'
                              : 'inventory-status-out'
                          }`}
                        >
                          {isAvailable ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>

                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-2">

                          <button
                            className="btn btn-sm btn-outline-primary"
                            title="View Product"
                            onClick={() =>
                              openProductModal(product, 'view')
                            }
                          >
                            <i className="bi bi-eye me-1"></i>
                            View
                          </button>

                          <button
                            className="btn btn-sm btn-outline-secondary"
                            title="Edit Product"
                            onClick={() =>
                              openProductModal(product, 'edit')
                            }
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Edit
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    <i className="bi bi-search fs-4 d-block mb-2"></i>
                    No products found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* ADD PRODUCT MODAL */}
      {showAddModal && (
        <div
          className="inventory-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowAddModal(false);
            }
          }}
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

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Product Name *
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Beef, Goat Meat, Chicken"
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Category *
                    </label>

                    <select
                      className="form-select"
                      value={newProductCategory}
                      onChange={(e) => setNewProductCategory(e.target.value)}
                      required
                    >
                      <option value="">Select category</option>

                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="alert alert-light border small mb-0">
                    <i className="bi bi-info-circle text-primary me-2"></i>
                    Product Code will be generated automatically.
                    Initial stock balance will be 0 kg. Use Stock In to
                    record incoming stock.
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

      {/* MANAGE CATEGORIES MODAL */}
      {showCategoryModal && (
        <div
          className="inventory-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowCategoryModal(false);
            }
          }}
        >

          <div className="modal-dialog modal-dialog-centered">

            <div className="modal-content border-0 shadow">

              <div className="modal-header bg-primary text-white">

                <h5 className="modal-title fw-bold">
                  <i className="bi bi-tags me-2"></i>
                  Manage Categories
                </h5>

                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowCategoryModal(false)}
                ></button>

              </div>

              <form onSubmit={handleAddCategory}>

                <div className="modal-body">

                  <label className="form-label fw-semibold">
                    New Category Name
                  </label>

                  <div className="input-group mb-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Dairy Products"
                      value={newCategoryName}
                      onChange={(e) => {
                        setNewCategoryName(e.target.value);
                        setCategoryMessage('');
                      }}
                      required
                    />

                    <button
                      type="submit"
                      className="btn btn-primary"
                    >
                      Add
                    </button>
                  </div>

                  {categoryMessage && (
                    <div className="alert alert-danger py-2 small">
                      {categoryMessage}
                    </div>
                  )}

                  <h6 className="fw-bold mt-4 mb-3">
                    Available Categories ({categories.length})
                  </h6>

                  <div className="category-list">
                    {categories.map((category) => (
                      <div
                        key={category}
                        className="category-list-item"
                      >
                        <span>
                          <i className="bi bi-tag me-2 text-primary"></i>
                          {category}
                        </span>

                        <span className="badge bg-light text-dark border">
                          {products.filter(
                            (product) => product.category === category
                          ).length} products
                        </span>
                      </div>
                    ))}
                  </div>

                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowCategoryModal(false)}
                  >
                    Close
                  </button>
                </div>

              </form>

            </div>
          </div>
        </div>
      )}

      {/* VIEW / EDIT PRODUCT MODAL */}
      {selectedProduct && (
        <div
          className="inventory-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeProductModal();
          }}
        >

          <div className="modal-dialog modal-dialog-centered">

            <div className="modal-content border-0 shadow">

              <div className="modal-header">

                <h5 className="modal-title fw-bold">
                  {modalType === 'view'
                    ? 'Product Details'
                    : 'Edit Product'}
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeProductModal}
                ></button>

              </div>

              {modalType === 'view' ? (

                <div className="modal-body">

                  <div className="mb-4">
                    <label className="text-muted small">
                      Product Code
                    </label>
                    <div className="fw-bold text-primary">
                      {selectedProduct.id}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="text-muted small">
                      Product Name
                    </label>
                    <div className="fw-semibold">
                      {selectedProduct.name}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="text-muted small">
                      Category
                    </label>
                    <div className="fw-semibold">
                      {selectedProduct.category}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="text-muted small">
                      Available Stock
                    </label>
                    <div className="fw-bold fs-4 text-primary">
                      {getAvailableStock(selectedProduct.name).toLocaleString()} kg
                    </div>
                  </div>

                  <div>
                    <label className="text-muted small">
                      Stock Status
                    </label>
                    <div>
                      <span
                        className={`badge ${
                          getAvailableStock(selectedProduct.name) > 0
                            ? 'inventory-status-in'
                            : 'inventory-status-out'
                        }`}
                      >
                        {getAvailableStock(selectedProduct.name) > 0
                          ? 'In Stock'
                          : 'Out of Stock'}
                      </span>
                    </div>
                  </div>

                </div>

              ) : (

                <form onSubmit={handleEditProduct}>

                  <div className="modal-body">

                    <div className="mb-4">
                      <label className="form-label text-muted small">
                        Product Code
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        value={selectedProduct.id}
                        disabled
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold">
                        Product Name
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        value={selectedProduct.name}
                        onChange={(e) =>
                          setSelectedProduct({
                            ...selectedProduct,
                            name: e.target.value
                          })
                        }
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold">
                        Category
                      </label>

                      <select
                        className="form-select"
                        value={selectedProduct.category}
                        onChange={(e) =>
                          setSelectedProduct({
                            ...selectedProduct,
                            category: e.target.value
                          })
                        }
                        required
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="alert alert-light border small mb-0">
                      Stock balance is updated through Stock In and Stock Out,
                      not by editing the product.
                    </div>

                  </div>

                  <div className="modal-footer">

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={closeProductModal}
                    >
                      Cancel
                    </button>

                    <button type="submit" className="btn btn-primary">
                      Save Changes
                    </button>

                  </div>

                </form>

              )}

              {modalType === 'view' && (
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={closeProductModal}
                  >
                    Close
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Inventory;
