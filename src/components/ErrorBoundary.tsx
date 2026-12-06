import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering issue.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-background text-light-on-surface flex items-center justify-center p-6">
          <div className="max-w-sm w-full rounded-2xl bg-light-surface border border-light-outline-variant p-6 text-center flex flex-col items-center gap-3 shadow-md">
            <span
              className="w-12 h-12 rounded-full bg-light-tertiary-container text-light-tertiary flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-headline-md">spa</span>
            </span>
            <h1 className="font-title text-title-lg">Something went wrong</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              LUMEA hit a quick snag. Refreshing restores your saved bag and routine safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign(window.location.pathname)}
              className="mt-1 rounded-full bg-lime-accent text-on-lime-accent px-5 py-2.5 font-label text-label-md"
            >
              Reload LUMEA
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
