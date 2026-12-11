import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConversations } from '../hooks/useConversations.js';
import { Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { formatRelativeTime, getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor, getStatusLabel, getStatusColor } from '../utils/formatters.js';
import { ChevronLeft, MessageSquare, Star, Filter, X, ChevronRight } from 'lucide-react';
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
    <div className="page-history">
      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <h1>Simulation History</h1>
          <p className="heading-copy">View and manage your past simulations</p>
        </div>
        <div className="page-heading-actions">
          <Link to="/simulate/new" className="btn btn-primary flex items-center space-x-2">
            <MessageSquare className="w-5 h-5" />
            <span>New Simulation</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Filter className="w-5 h-5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
              }}
              className="input py-2 px-3 max-w-xs"
            >
              {STATUS_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            {statusFilter && (
              <button
                onClick={() => {
                  setStatusFilter('');
                }}
                className="btn btn-ghost text-sm"
              >
                <X className="w-4 h-4 mr-1" />
                Clear
              </button>
            )}
          </div>

          <div className="text-sm text-slate-500">
            Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, pagination.total)} of {pagination.total} simulations
          </div>
        </div>
      </div>

      {/* List */}
      {loading && conversations.length === 0 ? (
        <div className="recent-list">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card animate-pulse" style={{padding: '1rem 1.25rem'}}>
              <div className="h-6 w-3/4 mb-2 skeleton" />
              <div className="h-4 w-1/2 skeleton" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => handleFetch(page)} />
      ) : conversations.length === 0 ? (
        <div className="card empty-state">
          <MessageSquare className="empty-state-icon" />
          <h3 className="empty-state-title">No simulations yet</h3>
          <p className="empty-state-text">Start your first simulation to see it here</p>
          <Link to="/simulate/new" className="btn btn-primary">
            <MessageSquare className="w-5 h-5" />
            <span>Create Simulation</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="recent-list">
            {conversations.map((conv) => (
              <HistoryRow key={conv.id} conversation={conv} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="btn btn-secondary p-2 disabled:opacity-50"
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
                          : 'text-slate-500 hover:bg-slate-100'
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
                className="btn btn-secondary p-2 disabled:opacity-50"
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
  const time = formatRelativeTime(conversation.created_at);
  const personaLabel = getPersonaLabel(conversation.persona);
  const difficultyLabel = getDifficultyLabel(conversation.difficulty);
  const isActive = conversation.status === 'active';
  const scenarioName = conversation.scenario_name || 'Unknown Scenario';

  return (
    <Link
      to={isActive ? `/simulate/${conversation.id}` : `/report/${conversation.id}`}
      className="recent-item"
      aria-label={`${isActive ? 'Continue' : 'View'} ${scenarioName}`}
    >
      <div className="recent-item-content">
        <h3 className="recent-item-title">{scenarioName}</h3>
        <div className="recent-item-meta">
          <span>{time}</span>
          <span className="recent-item-meta-separator">·</span>
          <span className={`badge ${getPersonaColor(conversation.persona)}`}>{personaLabel}</span>
          <span className="recent-item-meta-separator">·</span>
          <span className={`badge ${getDifficultyColor(conversation.difficulty)}`}>{difficultyLabel}</span>
          <span className="recent-item-meta-separator">·</span>
          <span>Turn {conversation.turn_count}</span>
          {conversation.overall_score !== null && (
            <span className="recent-item-score">
              <Star className="w-4 h-4" />
              <span>{conversation.overall_score}</span>
            </span>
          )}
        </div>
      </div>
      <div className="recent-item-actions">
        <span className={`recent-item-status ${isActive ? 'recent-item-status-active' : ''}`}>
          {isActive ? 'Continue' : statusLabel}
        </span>
        <span className="recent-item-chevron">
          <ChevronRight className="w-5 h-5" />
        </span>
      </div>
    </Link>
  );
}