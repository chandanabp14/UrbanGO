import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import RiderPage from './pages/RiderPage';
import DriverPage from './pages/DriverPage';
import CommutePassPage from './pages/CommutePassPage';

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <nav style={{ borderBottom: '1px solid var(--border-color)', padding: '1rem 2rem', background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)', position: 'sticky', top: 0, zIndex: 10 }}>
          <div className="container" style={{ padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: '700', fontSize: '1.25rem' }}>
              UrbanGO
            </Link>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/rider" style={{ textDecoration: 'none', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Rider</Link>
              <Link to="/commute-pass" style={{ textDecoration: 'none', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Commute Pass</Link>
              <Link to="/driver" style={{ textDecoration: 'none', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Driver</Link>
            </div>
          </div>
        </nav>

        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/rider" element={<RiderPage />} />
            <Route path="/commute-pass" element={<CommutePassPage />} />
            <Route path="/driver" element={<DriverPage />} />
          </Routes>
        </main>

        <footer style={{ borderTop: '1px solid var(--border-color)', padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <p className="text-sm">© 2024 UrbanGO. A Mini-Uber Simulation.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
