import {Component, ErrorInfo, ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
    errorStack: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unknown application error',
      errorStack: error.stack || '',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('DEATH 100 Runtime Error:', error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#060608] text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-full max-w-md rounded-2xl border border-red-900/60 bg-zinc-950 p-6 space-y-4">
            <p className="text-xs font-mono-tabular tracking-widest text-red-500">
              RUNTIME ERROR
            </p>
            <h1 className="text-xl font-bold text-white">
              アプリケーションエラーが発生しました
            </h1>
            <div className="rounded-xl bg-black/80 border border-zinc-800 p-3 text-left overflow-auto max-h-48">
              <p className="text-xs font-mono-tabular text-red-400 break-words">
                {this.state.errorMessage}
              </p>
              {this.state.errorStack && (
                <pre className="mt-2 text-[11px] font-mono-tabular text-zinc-500 whitespace-pre-wrap break-all">
                  {this.state.errorStack}
                </pre>
              )}
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[44px] rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition-colors"
            >
              再読み込み
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
