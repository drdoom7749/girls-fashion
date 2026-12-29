import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFFCFA] px-6 py-16">
          <div className="max-w-md w-full text-center space-y-4">
            <h1 className="font-display text-3xl text-[#3C1F34]">Something went wrong</h1>
            <p className="text-sm text-[#6E5666] leading-relaxed">
              We hit a temporary issue loading this view. Please refresh to continue shopping.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#3C1F34] text-white text-sm font-medium hover:bg-[#532C48] transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
