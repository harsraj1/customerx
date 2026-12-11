import { AlertCircle, X, RefreshCw } from 'lucide-react';

export function ErrorAlert({ message, onRetry, onDismiss, dismissible = true }) {
  return (
    <div className="flex items-start space-x-3 p-4 bg-red-900/30 border border-red-800 rounded-lg" role="alert">
      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-red-300 text-sm">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-2 text-sm text-red-400 hover:text-red-300 flex items-center space-x-1 underline"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try again</span>
          </button>
        )}
      </div>
      {dismissible && onDismiss && (
        <button
          onClick={onDismiss}
          className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"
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
    error: 'bg-red-900/50 border-red-800 text-red-300',
    success: 'bg-green-900/50 border-green-800 text-green-300',
    warning: 'bg-yellow-900/50 border-yellow-800 text-yellow-300',
    info: 'bg-blue-900/50 border-blue-800 text-blue-300'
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

// Need to import the missing icons
import { CheckCircle, AlertTriangle, Info } from 'lucide-react';