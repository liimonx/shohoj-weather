import { Component, ErrorInfo, ReactNode } from 'react';
import { Card, Button } from '@shohojdhara/atomix';
import { monitoring } from '@utils/monitoring';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  message?: string;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to monitoring service
    monitoring.logError({
      message: error.message,
      severity: 'error',
      stack: errorInfo.componentStack || undefined,
      context: { errorInfo },
    });
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="u-flex u-items-center u-justify-center u-p-8" style={{ minHeight: '60vh' }}>
          <Card glass className="u-flex u-flex-column u-items-center u-gap-4 u-p-6 u-text-center" style={{ maxWidth: '420px' }}>
            <span className="u-fs-2xl" aria-hidden="true">⚠️</span>
            <h2 className="u-fs-xl u-font-bold u-m-0">Something went wrong</h2>
            <p className="u-fs-sm u-opacity-75 u-m-0">
              {this.props.message || this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <Button variant="primary" onClick={this.handleRetry}>
              Try Again
            </Button>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
