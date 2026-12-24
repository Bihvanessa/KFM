import React from 'react';
import { TriangleAlert } from 'lucide-react';

/** Shows a calm message instead of a blank page when one part of the dashboard fails. */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role="alert" className="min-h-[50vh] m-4 rounded-[22px] bg-kfm-ice/70 p-8 flex flex-col items-center justify-center text-center">
        <span className="w-14 h-14 rounded-full bg-white text-kfm-rose flex items-center justify-center">
          <TriangleAlert className="w-6 h-6" />
        </span>
        <h2 className="mt-5 text-2xl font-semibold text-kfm-navy-ink">Something went wrong</h2>
        <p className="mt-2 text-slate-600 max-w-md">This part of the page could not load. Try again, or reload the page.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="btn-sweep btn-main h-11 px-6 rounded-full text-sm font-semibold"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 px-6 rounded-full border border-slate-300 text-kfm-navy-ink text-sm font-semibold hover:bg-white transition-colors"
          >
            Reload the page
          </button>
        </div>
      </div>
    );
  }
}
