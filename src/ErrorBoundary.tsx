import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  private handleGlobalError = (event: ErrorEvent) => {
    this.setState({ hasError: true, error: event.error || new Error(event.message) });
  };

  private handleUnhandledRejection = (event: PromiseRejectionEvent) => {
    this.setState({ hasError: true, error: new Error(String(event.reason)) });
  };

  componentDidMount() {
    window.addEventListener('error', this.handleGlobalError);
    window.addEventListener('unhandledrejection', this.handleUnhandledRejection);
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.handleGlobalError);
    window.removeEventListener('unhandledrejection', this.handleUnhandledRejection);
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', backgroundColor: '#004F8F', color: '#ffffff', minHeight: '100vh', fontFamily: 'monospace' }}>
          <h2 style={{ borderBottom: '2px solid white', paddingBottom: '10px' }}>⚠️ AETHERIA SYSTEM CRASH (DEBUG WINDOW)</h2>
          <p>Please copy the error below and send it to the developer:</p>
          <div style={{ backgroundColor: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '8px', marginTop: '20px', overflowX: 'auto' }}>
            <h3 style={{ color: '#ffaaaa' }}>{this.state.error && this.state.error.toString()}</h3>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '14px', marginTop: '10px' }}>
              {this.state.errorInfo ? this.state.errorInfo.componentStack : 'No component stack available (Global/Promise Error)'}
              {'\n\n'}
              {this.state.error?.stack}
            </pre>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            style={{ marginTop: '30px', padding: '10px 20px', backgroundColor: 'white', color: '#004F8F', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
