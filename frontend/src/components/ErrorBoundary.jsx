import React from 'react';

/**
 * ErrorBoundary — catches uncaught JavaScript errors in the component tree.
 *
 * This is a class component because React's error boundary API (componentDidCatch,
 * getDerivedStateFromError) is only available in class components as of React 18.
 *
 * Wrap the root <App /> with this to prevent the entire UI from going blank
 * on unexpected runtime errors.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the fallback UI renders on the next render
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // In production, send this to an error tracking service (e.g. Sentry)
    console.error('❌ ErrorBoundary caught an error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex flex-col items-center justify-center min-h-screen bg-[#050505] p-6"
          role="alert"
        >
          <div className="glass-card rounded-2xl p-8 max-w-md w-full text-center shadow-2xl border border-red-500/20">
            {/* Error icon */}
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 mx-auto mb-5">
              <svg
                className="w-8 h-8 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                />
              </svg>
            </div>

            <h2 className="text-xl font-bold text-red-400 mb-2">
              Something went wrong
            </h2>
            <p className="text-slate-400 text-sm mb-2 leading-relaxed">
              An unexpected error occurred in the application.
            </p>

            {/* Show error message in development only */}
            {process.env.NODE_ENV !== 'production' && this.state.error && (
              <pre className="text-left text-xs text-slate-500 bg-surface-card rounded-lg p-3 mb-4 overflow-auto max-h-32 border border-surface-border">
                {this.state.error.toString()}
              </pre>
            )}

            <div className="flex gap-3 justify-center">
              <button
                onClick={this.handleReset}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-black rounded-lg font-medium text-sm transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/25 active:scale-95"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-surface-border hover:bg-surface-elevated text-slate-300 hover:text-white rounded-lg font-medium text-sm transition-all duration-200 active:scale-95"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
