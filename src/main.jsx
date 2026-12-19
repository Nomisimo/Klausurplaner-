import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { Store } from './store.js';

const store = new Store();
store.start();
createRoot(document.getElementById('root')).render(<App store={store} />);
