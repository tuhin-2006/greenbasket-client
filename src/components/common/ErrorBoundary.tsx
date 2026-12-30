import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';
import { isChunkLoadError, reloadOnceForNewBuild } from '@/utils/chunkRecovery';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isChunkError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
    isChunkError: false,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const chunkError = isChunkLoadError(error);
    return {
      hasError: true,
      errorMessage: chunkError
        ? 'A newer version of GreenBasket was deployed. Reload this page to continue.'
        : error.message || 'An unexpected application error occurred.',
      isChunkError: chunkError,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('GreenBasket ErrorBoundary caught:', error, info);
    if (isChunkLoadError(error)) {
      reloadOnceForNewBuild();
    }
  }

  handleRetry = (): void => {
    if (this.state.isChunkError) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, errorMessage: '', isChunkError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-warm-cream px-4 py-12">
          <div className="w-full max-w-md rounded-[var(--radius-xl)] border border-border-subtle bg-white p-8 text-center shadow-[var(--shadow-card)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="mt-5 font-[var(--font-display)] text-2xl font-bold text-ink">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-ink">{this.state.errorMessage}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="outline"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={this.handleRetry}
              >
                {this.state.isChunkError ? 'Reload Page' : 'Try Again'}
              </Button>
              <Button
                leftIcon={<Home className="h-4 w-4" />}
                onClick={() => {
                  window.location.href = '/';
                }}
              >
                Go Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
