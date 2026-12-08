import React, { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = React.lazy(() => import('./pages/AgentPanel'));


// import AgentPanel from "./pages/AgentPanel";

export default function App() {
  return (
    <div className="app-wrapper">
      <NavBar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent"
            element={
              <ProtectedRoute requiredRole="agent">
                <Suspense fallback={<p className="loading-text">Loading agent tools...</p>}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
