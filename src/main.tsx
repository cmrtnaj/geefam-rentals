import '@/styles/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/App';
import { rootElement } from '@/lib/rootElement';

createRoot(rootElement()).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
