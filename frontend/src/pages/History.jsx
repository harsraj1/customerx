import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConversations } from '../hooks/useConversations.js';
import { LoadingSpinner, Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { formatRelativeTime, formatDate, getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor, getStatusLabel, getStatusColor } from '../utils/formatters.js';
import { ChevronLeft, MessageSquare, Target, User, Zap, Star, Filter, X, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const STATUS_FILTERS = [
  { value: '', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'ended', label: 'Ended' },
  { value: 'completed', label: 'Completed' }
];

export default function History() {
  const navigate = useNavigate();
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Simulation History</h1>
          <p className="text-dark-400 mt-1">View and manage your past simulations</p>
        </div>
        <Link to="/simulate/new" className="btn-primary flex items-center space-x-2">
          <MessageSquare className="w-5 h-5" />
          <span>New Simulation</span>
        </Link>
      </div>

      {/* Filters */}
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
          {statusFilter && (
            <button
              onClick={() => {
                setStatusFilter('');
                handleFetch(1);
              }}
              className="btn-ghost text-sm"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </button>
          )}
        </div>

        <div className="text-sm text-dark-400">
          Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, pagination.total)} of {pagination.total} simulations
        </div>
      </div>

      {/* List */}
      {loading && conversations.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card animate-pulse">
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3 mt-4" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => handleFetch(page)} />
      ) : conversations.length === 0 ? (
        <div className="card text-center py-12">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-dark-600" />
          <h3 className="text-lg font-medium text-white mb-2">No simulations yet</h3>
          <p className="text-dark-400 mb-6">Start your first simulation to see it here</p>
          <Link to="/simulate/new" className="btn-primary inline-flex items-center space-x-2">
            <MessageSquare className="w-5 h-5" />
            <span>Create Simulation</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {conversations.map((conv) => (
              <HistoryRow key={conv.id} conversation={conv} />
            ))}
          </div>

          {/* Pagination */}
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

function HistoryRow({ conversation }) {
  const statusLabel = getStatusLabel(conversation.status);
  const statusColor = getStatusColor(conversation.status);
  const time = formatRelativeTime(conversation.created_at);

  return (
    <Link to={`/report/${conversation.id}`} className="card hover:border-dark-600 transition-colors block">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="md:col-span-2 min-w-0">
          <div className="flex items-center space-x-3 mb-1">
            <h3 className="font-semibold text-white truncate">{conversation.scenario_name || 'Unknown Scenario'}</h3>
            <span className={`${statusColor} whitespace-nowrap`}>{statusLabel}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-dark-400">
            <span className={getPersonaColor(conversation.persona)}>{getPersonaLabel(conversation.persona)}</span>
            <span className={getDifficultyColor(conversation.difficulty)}>{getDifficultyLabel(conversation.difficulty)}</span>
            <span>{time}</span>
            <span>Turn {conversation.turn_count}</span>
          </div>
        </div>
        <div className="text-center md:text-right">
          {conversation.overall_score !== null && (
            <div className="mb-2">
              <div className="flex items-center justify-end space-x-1 text-yellow-400 mb-1">
                <Star className="w-4 h-4" />
                <span className="text-2xl font-bold text-white">{conversation.overall_score}</span>
              </div>
              <p className="text-dark-500 text-xs">Overall Score</p>
            </div>
          )}
          {conversation.eval_objective_achieved !== null && (
            <div className="text-sm">
              <span className={`font-medium ${conversation.eval_objective_achieved ? 'text-green-400' : 'text-yellow-400'}`}>
                {conversation.eval_objective_achieved ? 'Objective Achieved' : 'Objective Not Achieved'}
              </span>
            </div>
          )}
        </div>
        <div className="text-center md:text-right text-dark-500">
          <ChevronRight className="w-5 h-5 mx-auto md:ml-auto" />
        </div>
      </div>
    </Link>
  );
}