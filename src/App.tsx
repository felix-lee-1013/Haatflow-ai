/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HaatFlowProvider } from './context/HaatFlowContext';
import { LandingPage } from './pages/LandingPage';
import { SellerWorkspace } from './pages/SellerWorkspace';
import { AdminPortal } from './pages/AdminPortal';
import { DataPortal } from './pages/DataPortal';
import { SecurityPortal } from './pages/SecurityPortal';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { PresentationPage } from './pages/PresentationPage';
import { PitchDeckPage } from './pages/PitchDeckPage';
import { AuditPortal } from './pages/AuditPortal';
import { DocsPage } from './pages/DocsPage';
import { PromptPage } from './pages/PromptPage';

export default function App() {
  return (
    <HaatFlowProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<SellerWorkspace isGuidedDemo={false} />} />
          <Route path="/demo-user" element={<SellerWorkspace isGuidedDemo={true} />} />
          <Route path="/demo-admin" element={<AdminPortal isGuidedDemo={true} />} />
          <Route path="/admin" element={<AdminPortal isGuidedDemo={false} />} />
          <Route path="/data" element={<DataPortal />} />
          <Route path="/security" element={<SecurityPortal />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/presentation" element={<PresentationPage />} />
          <Route path="/pitchdeck" element={<PitchDeckPage />} />
          <Route path="/audit" element={<AuditPortal />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/prompt" element={<PromptPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </HaatFlowProvider>
  );
}
