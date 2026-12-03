import { Component } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';

/**
 * Last line of defence: if a component throws while rendering, show a
 * friendly screen instead of a blank page.
 */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Cine-Stream ran into an unexpected error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="crash-screen" role="alert">
        <span className="status__icon">
          <TriangleAlert aria-hidden="true" />
        </span>
        <h1 className="crash-screen__title">Something went wrong</h1>
        <p className="crash-screen__text">
          Cine-Stream hit an unexpected problem. Reloading the page usually fixes it — your
          favorites are safe.
        </p>
        <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
          <RefreshCw aria-hidden="true" />
          Reload the page
        </button>
      </div>
    );
  }
}
