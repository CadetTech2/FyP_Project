import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import { Layout } from './components/common/Layout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { PublicTraceabilityPage } from './pages/PublicTraceabilityPage';

// Admin
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { UserManagement } from './pages/admin/UserManagement';
import { ParticipantVerification } from './pages/admin/ParticipantVerification';
import { SupplyChainConfigPage } from './pages/admin/SupplyChainConfigPage';
import { TransferMonitoring } from './pages/admin/TransferMonitoring';

// Manufacturer
import { ManufacturerDashboard } from './pages/manufacturer/ManufacturerDashboard';
import { ProductManagement } from './pages/manufacturer/ProductManagement';
import { BatchManagement } from './pages/manufacturer/BatchManagement';
import { QCManagement } from './pages/manufacturer/QCManagement';
import { QRLabelGenerator } from './pages/manufacturer/QRLabelGenerator';

// Intermediary
import { IntermediaryDashboard } from './pages/intermediary/IntermediaryDashboard';

// Farmer
import { FarmerDashboard } from './pages/farmer/FarmerDashboard';
import { FarmerScanReceivePage } from './pages/farmer/FarmerScanReceivePage';
import { FarmerPurchasesPage } from './pages/farmer/FarmerPurchasesPage';

// Shared
import { DispatchStockPage } from './pages/shared/DispatchStockPage';
import { ReceiveStockPage } from './pages/shared/ReceiveStockPage';
import { InventoryPage } from './pages/shared/InventoryPage';
import { TraceabilityTimelinePage } from './pages/shared/TraceabilityTimelinePage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <Routes>
            {/* Public Standalone Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/trace/:batchId" element={<PublicTraceabilityPage />} />
            <Route path="/trace" element={<PublicTraceabilityPage />} />

            {/* Authenticated Application Layout */}
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Admin Portal */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/verification" element={<ParticipantVerification />} />
              <Route path="/admin/products" element={<ProductManagement />} />
              <Route path="/admin/batches" element={<BatchManagement />} />
              <Route path="/admin/supply-chain" element={<SupplyChainConfigPage />} />
              <Route path="/admin/transfers" element={<TransferMonitoring />} />

              {/* Manufacturer Portal */}
              <Route path="/manufacturer" element={<ManufacturerDashboard />} />
              <Route path="/manufacturer/products" element={<ProductManagement />} />
              <Route path="/manufacturer/batches" element={<BatchManagement />} />
              <Route path="/manufacturer/qc" element={<QCManagement />} />
              <Route path="/manufacturer/qr-labels" element={<QRLabelGenerator />} />

              {/* Intermediary Portal (Distributor, Sub-Distributor, Dealer, Custom) */}
              <Route path="/dashboard" element={<IntermediaryDashboard />} />
              <Route path="/transfers" element={<TransferMonitoring />} />

              {/* Farmer Portal */}
              <Route path="/farmer" element={<FarmerDashboard />} />
              <Route path="/farmer/scan" element={<FarmerScanReceivePage />} />
              <Route path="/farmer/purchases" element={<FarmerPurchasesPage />} />

              {/* Shared Logistics Operations */}
              <Route path="/dispatch" element={<DispatchStockPage />} />
              <Route path="/receive" element={<ReceiveStockPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/traceability" element={<TraceabilityTimelinePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
