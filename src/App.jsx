import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Performance from './pages/Performance';
import Framework from './pages/Framework';
import PersonnelManagement from './pages/PersonnelManagement';
import Regulations from './pages/Regulations';
import Knowledge from './pages/Knowledge';
import Manage from './pages/Manage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="container">
        <PanelGroup direction="horizontal" autoSaveId="persistence">

          <Panel
            defaultSize={20}
            minSize={20}
            maxSize={20}
            className="sidebar-panel"
          >
            <Sidebar />
          </Panel>

          <PanelResizeHandle className="resize-handle" style={{ display: 'none' }} />

          <Panel className="main-content">
            <div className="scroll-container">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/personnel-management" element={<PersonnelManagement />} />
                <Route path="/performance" element={<Performance />} />
                <Route path="/regulations" element={<Regulations />} />
                <Route path="/framework" element={<Framework />} />
                <Route path="/knowledge" element={<Knowledge />} />
                <Route path="/manage" element={<Manage />} />
              </Routes>
            </div>
          </Panel>

        </PanelGroup>
      </div>
    </BrowserRouter>
  );
}

export default App;