import React from 'react';
import { createRoot } from 'react-dom/client';
import HistoryPanel from './components/HistoryPanel.jsx';

const mount = document.getElementById('history-root');
if (mount) createRoot(mount).render(<HistoryPanel />);
