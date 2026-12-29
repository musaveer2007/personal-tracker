import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMsg: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMsg: ''
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, errorMsg: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
          <div className="max-w-md w-full apple-glass-elevated border border-white/[0.14] p-8 rounded-3xl shadow-xl">
            <AlertTriangle className="w-16 h-16 text-rose-400 mx-auto mb-6" />
            <h1 className="text-2xl font-black text-white tracking-wide mb-2 uppercase">Something went wrong</h1>
            <p className="text-sm text-slate-400 mb-3">
              We encountered an unexpected error. Don't worry, your data is safe.
            </p>
            {this.state.errorMsg && (
              <p className="text-xs font-mono text-rose-300/90 bg-rose-500/10 border border-rose-400/20 rounded-xl p-2.5 mb-6 break-words">
                {this.state.errorMsg}
              </p>
            )}
            <a
              href="/"
              className="inline-flex items-center justify-center space-x-2 btn-primary font-bold uppercase tracking-wider px-6 py-3 rounded-2xl w-full"
            >
              <Home className="w-5 h-5" />
              <span>Return Home</span>
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
