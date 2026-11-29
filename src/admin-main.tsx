import '@/styles/admin.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AdminApp } from '@/AdminApp';
import { rootElement } from '@/lib/rootElement';

createRoot(rootElement()).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>,
);
