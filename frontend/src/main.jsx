import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';

// Some older websocket/browser packages still expect a Node-style `global`.
if (typeof globalThis.global === 'undefined') {
  globalThis.global = globalThis;
}

const root = ReactDOM.createRoot(document.getElementById('root'));

const renderBootstrapError = (error) => {
  root.render(
    <div className="min-h-screen bg-adda-gradient flex items-center justify-center p-6">
      <div className="max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xl">
        <h1 className="mb-3 text-2xl font-bold text-adda-red">Adda failed to start</h1>
        <p className="mb-4 text-sm text-gray-700">
          The frontend bootstrap hit an error before React finished loading.
        </p>
        <pre className="overflow-auto rounded-lg bg-red-50 p-4 text-left text-xs text-red-700">
          {error?.message || String(error)}
        </pre>
      </div>
    </div>
  );
};

import('./App')
  .then(({ default: App }) => {
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  })
  .catch((error) => {
    console.error('Failed to bootstrap app:', error);
    renderBootstrapError(error);
  });
