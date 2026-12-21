import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center space-y-4 bg-slate-50 rounded-3xl m-4 border border-slate-200">
          <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">warning</span>
          </div>
          <h2 className="text-xl font-black text-slate-900">Something went wrong</h2>
          <p className="text-xs text-slate-600 max-w-md font-medium">
            An unexpected error occurred while loading this section.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-5 py-2.5 rounded-full bg-blue-700 text-white font-bold text-xs hover:bg-blue-800 transition-colors shadow"
            >
              Try Again
            </button>
            <a
              href="/"
              className="px-5 py-2.5 rounded-full bg-slate-200 text-slate-800 font-bold text-xs hover:bg-slate-300 transition-colors"
            >
              Back to Home
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
