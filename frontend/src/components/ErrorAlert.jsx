import { AlertCircle, X, RefreshCw, CheckCircle, AlertTriangle, Info } from 'lucide-react';

export function ErrorAlert({ message, onRetry, onDismiss, dismissible = true }) {
  return (
    <div className="error-alert" role="alert">
      <AlertCircle className="error-alert-icon" />
      <div className="error-alert-content">
        <p className="error-alert-message">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="error-alert-retry"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try again</span>
          </button>
        )}
      </div>
      {dismissible && onDismiss && (
        <button
          onClick={onDismiss}
          className="error-alert-dismiss"
          aria-label="Dismiss error"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

export function Toast({ message, type = 'error', onClose, duration = 5000 }) {
  const icons = {
    error: AlertCircle,
    success: CheckCircle,
    warning: AlertTriangle,
    info: Info
  };

  const colors = {
    error: 'bg-danger-50 border-danger-100 text-danger-700',
    success: 'bg-success-50 border-success-100 text-success-700',
    warning: 'bg-warning-50 border-warning-100 text-warning-700',
    info: 'bg-primary-50 border-primary-100 text-primary-700'
  };

  const Icon = icons[type] || AlertCircle;

  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center space-x-3 px-4 py-3 rounded-lg border shadow-lg animate-slide-in ${colors[type]}`} role="alert">
      <Icon className="w-5 h-5 flex-shrink-0" />
      <p className="text-sm">{message}</p>
      <button onClick={onClose} className="text-current opacity-70 hover:opacity-100 p-1">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}