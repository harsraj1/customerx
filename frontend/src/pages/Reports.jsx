import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useConversations } from '../hooks/useConversations.js';
import { Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { formatRelativeTime, getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor, getStatusLabel, getStatusColor } from '../utils/formatters.js';
import { FileText, Star, Filter, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'ended', label: 'Ended' }
];

export default function Reports() {
  const { conversations: reports, loading, error, pagination, fetchReports } = useConversations();

  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const handleFetch = useCallback((pageNum = 1) => {
    fetchReports({ page: pageNum, limit: 20, status: statusFilter || undefined });
  }, [fetchReports, statusFilter]);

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
    <div className="page-reports">
      <div className="page-heading">
        <div className="page-heading-content">
          <h1>Reports</h1>
          <p className="heading-copy">Evaluation reports for completed simulations</p>
        </div>
      </div>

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
          </div>
          <div className="text-sm text-slate-500">
            {reports.length} reports on this page · {pagination.total} total
          </div>
        </div>
      </div>

      {loading && reports.length === 0 ? (
        <div className="recent-list">
          {[1, 2, 3].map(i => (
            <div key={i} className="card animate-pulse" style={{padding: '1.5rem'}}>
              <div className="h-24 w-full rounded-lg skeleton" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => handleFetch(page)} />
      ) : reports.length === 0 ? (
        <div className="card empty-state">
          <FileText className="empty-state-icon" />
          <h3 className="empty-state-title">No reports available</h3>
          <p className="empty-state-text">Complete simulations and generate evaluations to see reports here</p>
          <Link to="/simulate/new" className="btn btn-primary">
            <MessageSquare className="w-5 h-5" />
            <span>Start Simulation</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="recent-list">
            {reports.map((conv) => (
              <ReportRow key={conv.id} conversation={conv} />
            ))}
          </div>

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

function ReportRow({ conversation }) {
  const statusLabel = getStatusLabel(conversation.status);
  const time = formatRelativeTime(conversation.created_at);
  const personaLabel = getPersonaLabel(conversation.persona);
  const difficultyLabel = getDifficultyLabel(conversation.difficulty);

  return (
    <Link to={`/report/${conversation.id}`} className="recent-item">
      <div className="recent-item-content">
        <div className="flex items-center space-x-2 mb-1">
          <FileText className="w-5 h-5 text-primary-600" />
          <h3 className="recent-item-title">{conversation.scenario_name || 'Unknown Scenario'}</h3>
        </div>
        <div className="recent-item-meta">
          <span>{time}</span>
          <span className="recent-item-meta-separator">·</span>
          <span className={`badge ${getPersonaColor(conversation.persona)}`}>{personaLabel}</span>
          <span className="recent-item-meta-separator">·</span>
          <span className={`badge ${getDifficultyColor(conversation.difficulty)}`}>{difficultyLabel}</span>
          {conversation.overall_score !== null && (
            <span className="recent-item-score">
              <Star className="w-4 h-4" />
              <span>{conversation.overall_score}</span>
            </span>
          )}
        </div>
      </div>
      <div className="recent-item-actions">
        <span className={`recent-item-status ${conversation.status === 'completed' ? '' : conversation.status === 'active' ? 'badge-primary' : 'badge-neutral'}`}>
          {statusLabel}
        </span>
        <span className="recent-item-chevron">
          <ChevronRight className="w-5 h-5" />
        </span>
      </div>
    </Link>
  );
}