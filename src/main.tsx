import { startTransition } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Render en transición: React lo reparte en tareas cortas y no bloquea la página
startTransition(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});
