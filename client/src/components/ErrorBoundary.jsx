import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('UI crash:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-navy-950 px-4 text-center text-ink-primary">
        <div className="glass-card max-w-md space-y-4 !p-8">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-sm text-ink-secondary">
            Your CVs are autosaved in this browser. Reload the page or go back to the dashboard.
          </p>
          <div className="flex justify-center gap-3">
            <button className="btn-primary" onClick={() => window.location.reload()}>Reload</button>
            <button className="btn-ghost" onClick={() => { window.location.href = '/dashboard'; }}>Go to dashboard</button>
          </div>
        </div>
      </div>
    );
  }
}
