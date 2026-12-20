import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('LearnSphere ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ls-card mx-auto my-8 max-w-lg p-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            {this.props.fallbackTitle ?? 'Something went wrong'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">{this.state.message}</p>
          <button
            className="ls-btn-primary mt-4"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
