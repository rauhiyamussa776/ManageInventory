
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
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';

import './App.css';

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
      <aside className={`sidebar-container ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <Sidebar closeSidebar={() => setSidebarOpen(false)} />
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
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />

          {/* Pages za baadaye zitaongezwa hapa */}

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
