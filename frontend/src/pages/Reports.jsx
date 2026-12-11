import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useConversations } from '../hooks/useConversations.js';
import { LoadingSpinner, Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { formatRelativeTime, formatDate, getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor, getStatusLabel, getStatusColor } from '../utils/formatters.js';
import { FileText, Star, Target, Filter, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'ended', label: 'Ended' }
];

export default function Reports() {
  const { conversations, loading, error, pagination, fetchConversations } = useConversations();

  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const handleFetch = useCallback((pageNum = 1) => {
    fetchConversations({ page: pageNum, limit: 20, status: statusFilter || undefined });
  }, [fetchConversations, statusFilter]);

  useEffect(() => {
    handleFetch(1);
  }, [handleFetch]);

  useEffect(() => {
    if (pagination.page) {
      setPage(pagination.page);
    }
  }, [pagination.page]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      handleFetch(newPage);
    }
  };

  // Filter to only conversations with evaluations
  const reports = conversations.filter(c => c.overall_score !== null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Reports</h1>
          <p className="text-dark-400 mt-1">Evaluation reports for completed simulations</p>
        </div>
      </div>

      <div className="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Filter className="w-5 h-5 text-dark-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              handleFetch(1);
            }}
            className="input py-2 px-3 bg-dark-800 border-dark-600 text-white max-w-xs"
          >
            {STATUS_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <div className="text-sm text-dark-400">
          {reports.length} of {conversations.length} simulations have reports
        </div>
      </div>

      {loading && conversations.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="card animate-pulse">
              <Skeleton className="h-24 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => handleFetch(page)} />
      ) : reports.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-dark-600" />
          <h3 className="text-lg font-medium text-white mb-2">No reports available</h3>
          <p className="text-dark-400 mb-6">Complete simulations and generate evaluations to see reports here</p>
          <Link to="/simulate/new" className="btn-primary inline-flex items-center space-x-2">
            <MessageSquare className="w-5 h-5" />
            <span>Start Simulation</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {reports.map((conv) => (
              <ReportRow key={conv.id} conversation={conv} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="btn-secondary p-2 disabled:opacity-50"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  let pageNum;
                  if (pagination.pages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= pagination.pages - 2) {
                    pageNum = pagination.pages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                        page === pageNum
                          ? 'bg-primary-600 text-white'
                          : 'text-dark-300 hover:bg-dark-700'
                      }`}
                      aria-label={`Page ${pageNum}`}
                      aria-current={page === pageNum ? 'page' : undefined}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === pagination.pages}
                className="btn-secondary p-2 disabled:opacity-50"
                aria-label="Next page"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ReportRow({ conversation }) {
  const statusLabel = getStatusLabel(conversation.status);
  const statusColor = getStatusColor(conversation.status);
  const time = formatRelativeTime(conversation.created_at);

  return (
    <Link to={`/report/${conversation.id}`} className="card hover:border-dark-600 transition-colors block">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="md:col-span-2 min-w-0">
          <div className="flex items-center space-x-3 mb-1">
            <FileText className="w-5 h-5 text-primary-400" />
            <h3 className="font-semibold text-white truncate">{conversation.scenario_name || 'Unknown Scenario'}</h3>
            <span className={`${statusColor} whitespace-nowrap`}>{statusLabel}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-dark-400">
            <span className={getPersonaColor(conversation.persona)}>{getPersonaLabel(conversation.persona)}</span>
            <span className={getDifficultyColor(conversation.difficulty)}>{getDifficultyLabel(conversation.difficulty)}</span>
            <span>{time}</span>
          </div>
        </div>
        <div className="text-center md:text-right">
          <div className="flex items-center justify-end space-x-1 text-yellow-400 mb-1">
            <Star className="w-4 h-4" />
            <span className="text-2xl font-bold text-white">{conversation.overall_score}</span>
          </div>
          <p className="text-dark-500 text-xs">Overall Score</p>
        </div>
        <div className="text-center md:text-right text-dark-500">
          <ChevronRight className="w-5 h-5 mx-auto md:ml-auto" />
        </div>
      </div>
    </Link>
  );
}