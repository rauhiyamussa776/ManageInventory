
import React, { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  useNavigate
} from 'react-router-dom';

// Components
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Main Pages
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Ordering from './pages/Ordering';
import Storage from './pages/Storage';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import StockBatches from './pages/StockBatches';
import StockMovements from './pages/StockMovements';

import './App.css';


// Temporary Pages
// Tutabadilisha hizi kuwa pages halisi baadaye.
function ComingSoon({ title }) {
  return (
    <div className="p-4">
      <h4 className="fw-bold">{title}</h4>
      <p className="text-muted">
        This page will be developed in the next step.
      </p>
    </div>
  );
}

// Dashboard Layout
function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar-container ${
          sidebarOpen ? 'sidebar-open' : ''
        }`}
      >
        <Sidebar
          closeSidebar={() => setSidebarOpen(false)}
        />
      </aside>

      {/* Main Section */}
      <div className="main-section">

        {/* Navbar */}
        <Navbar
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Page Content */}
        <main className="p-4">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="footer text-center py-3 text-muted small">
          © 2026 MyInventory. All rights reserved.
        </footer>

      </div>
    </div>
  );
}

// Login Page
function LoginPage() {
  const navigate = useNavigate();

  const handleLoginSuccess = (username) => {
    console.log('Welcome:', username);
    navigate('/dashboard');
  };

  return (
    <Login
      show={true}
      onLoginSuccess={handleLoginSuccess}
    />
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Login Route */}
        <Route path="/" element={<LoginPage />} />

        {/* Dashboard Layout Routes */}
        <Route element={<AppLayout />}>

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Inventory & Tracking */}
          <Route
            path="/inventory"
            element={<Inventory />}
          />

          <Route
            path="/stock-in"
            element={<StockIn />}

          />

          <Route
            path="/stock-out"
            element={<StockOut  />}
          />

          <Route
            path="/stock-batches"
            element={<StockBatches />}
          />

          <Route
            path="/stock-movements"
            element={<StockMovements />}
          />

          {/* Other Modules */}
          <Route
            path="/ordering"
            element={<Ordering />}
          />

          <Route
            path="/storage"
            element={<Storage />}
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
