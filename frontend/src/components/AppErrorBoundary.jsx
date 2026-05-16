import React from 'react';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App render failed:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-adda-gradient flex items-center justify-center p-6">
          <div className="max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xl">
            <h1 className="mb-3 text-2xl font-bold text-adda-red">Adda could not load</h1>
            <p className="mb-4 text-sm text-gray-700">
              The frontend hit a render error. Refresh once, and if it still happens the error
              details are shown below.
            </p>
            <pre className="overflow-auto rounded-lg bg-red-50 p-4 text-left text-xs text-red-700">
              {this.state.error?.message || 'Unknown frontend error'}
            </pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
