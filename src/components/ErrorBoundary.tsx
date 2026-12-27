import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { getFirestoreUpgradeUrl, isQuotaExceededError, type FirestoreErrorInfo } from '../lib/firebase';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  parsedInfo: FirestoreErrorInfo | null;
  rawMessage: string;
}

function tryParseFirestoreError(error: Error): FirestoreErrorInfo | null {
  try {
    const parsed = JSON.parse(error.message) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string' && parsed.operationType) {
      return parsed as FirestoreErrorInfo;
    }
    return null;
  } catch {
    return null;
  }
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      parsedInfo: null,
      rawMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      parsedInfo: tryParseFirestoreError(error),
      rawMessage: error.message,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  private handleReload = (): void => {
    this.setState({ hasError: false, parsedInfo: null, rawMessage: '' });
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isArabic =
      typeof document !== 'undefined' && document.documentElement.lang !== 'en';
    const message = this.state.parsedInfo?.error ?? this.state.rawMessage;
    const isQuota = isQuotaExceededError(message);

    return (
      <div
        dir={isArabic ? 'rtl' : 'ltr'}
        className="flex min-h-screen w-full items-center justify-center bg-slate-50 p-6 text-slate-900"
      >
        <div className="glass-panel-strong max-w-md space-y-4 rounded-2xl border border-slate-200 p-6 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-700">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-base font-bold text-slate-900">
              {isQuota
                ? isArabic
                  ? 'تم تجاوز الحصة اليومية لقاعدة البيانات'
                  : 'Daily database quota exceeded'
                : isArabic
                  ? 'حدث خطأ غير متوقع في الاتصال'
                  : 'An unexpected connection error occurred'}
            </h1>
            <p className="text-xs leading-relaxed text-slate-600">
              {isQuota
                ? isArabic
                  ? 'يُعاد تعيين الحصة المجانية يومياً عند منتصف الليل بتوقيت المحيط الهادئ (Pacific). يمكنك أيضاً ترقية الخطة من وحدة تحكم Firebase.'
                  : 'The free daily quota resets at midnight Pacific time. You can also upgrade the database plan in the Firebase Console.'
                : isArabic
                  ? 'تعذّر إكمال العملية مع قاعدة البيانات. يرجى إعادة تحميل الصفحة والمحاولة مجدداً.'
                  : 'Could not complete the database request. Please reload the page and try again.'}
            </p>
          </div>

          {isQuota && (
            <p className="text-[11px] font-medium text-emerald-800" dir="ltr">
              <a
                href={getFirestoreUpgradeUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-emerald-950"
              >
                Open Firebase Quota & Upgrade Console
              </a>
            </p>
          )}

          {this.state.parsedInfo && (
            <p
              className="font-mono-tabular rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-[11px] text-slate-600"
              dir="ltr"
            >
              {this.state.parsedInfo.operationType.toUpperCase()} ·{' '}
              {this.state.parsedInfo.path ?? 'firestore'}
            </p>
          )}

          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{isArabic ? 'إعادة تحميل التطبيق' : 'Reload Application'}</span>
          </button>
        </div>
      </div>
    );
  }
}
