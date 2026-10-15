import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '../../styles.css';
import './preview.css';

const root = document.getElementById('root');
if (!root) throw new Error('Elemen root tidak ditemukan.');
createRoot(root).render(<StrictMode><App /></StrictMode>);
