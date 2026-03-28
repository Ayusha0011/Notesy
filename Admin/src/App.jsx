import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminApp from './AdminApp';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/*" element={<AdminApp />} />
      </Routes>
    </Router>
  );
}
