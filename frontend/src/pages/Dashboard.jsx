import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useScenarios } from '../hooks/useScenarios.js';
import { useConversations } from '../hooks/useConversations.js';
import { ScenarioGrid } from '../components/ScenarioCard.jsx';
import { MessageSquare, Users, History, Plus, ChevronRight, Clock, CheckCircle, Star, Target } from 'lucide-react';
import { formatRelativeTime, getStatusLabel, getStatusColor, getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor, truncate } from '../utils/formatters.js';
import { LoadingSpinner, Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';

export default function Dashboard() {
  const { scenarios, loading: scenariosLoading, error: scenariosError } = useScenarios();
  const {
    conversations,
    loading: conversationsLoading,
    error: conversationsError,
    pagination: conversationPagination,
    stats: conversationStats,
    fetchConversations
  } = useConversations();

  useEffect(() => {
    fetchConversations({ page: 1, limit: 50 });
  }, [fetchConversations]);

  const recentConversations = conversations.slice(0, 5);
  const totalSimulations = conversationPagination.total;
  const completedSimulations = conversationStats.completed;
  const activeSimulations = conversationStats.active;

  return (
    <div className="page-dashboard">
      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="heading-copy">Welcome back. Here's what's happening with your simulations.</p>
        </div>
        <div className="page-heading-actions">
          <Link to="/simulate/new" className="btn btn-primary flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>New Simulation</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-card-content">
            <p className="stat-card-label">Total Simulations</p>
            <p className="stat-card-value">{totalSimulations}</p>
          </div>
          <div className="stat-card-icon primary">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-content">
            <p className="stat-card-label">Completed</p>
            <p className="stat-card-value">{completedSimulations}</p>
          </div>
          <div className="stat-card-icon success">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-content">
            <p className="stat-card-label">In Progress</p>
            <p className="stat-card-value">{activeSimulations}</p>
          </div>
          <div className="stat-card-icon warning">
            <Clock className="w-6 h-6" />
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-content">
            <p className="stat-card-label">Scenarios</p>
            <p className="stat-card-value">{scenarios.length}</p>
          </div>
          <div className="stat-card-icon purple">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Dashboard Content Grid */}
      <div className="dashboard-grid">
        {/* Quick Start Scenarios */}
        <div className="dashboard-main">
          <div className="section-header">
            <h2 className="section-title">Quick Start</h2>
            <Link to="/scenarios" className="section-link">
              <span>View all</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {scenariosLoading ? (
            <div className="scenario-grid">
              {[1, 2, 3].map(i => (
                <div key={i} className="card scenario-card animate-pulse">
                  <div className="h-10 w-3/4 mb-4 skeleton" />
                  <div className="h-4 w-full mb-2 skeleton" />
                  <div className="h-4 w-2/3 mb-4 skeleton" />
                  <div className="flex gap-2 mb-4">
                    <div className="h-6 w-20 rounded skeleton" />
                    <div className="h-6 w-24 rounded skeleton" />
                  </div>
                  <div className="h-8 w-full skeleton" style={{marginTop: 'auto'}} />
                </div>
              ))}
            </div>
          ) : scenariosError ? (
            <ErrorAlert message={scenariosError} onRetry={() => window.location.reload()} />
          ) : (
            <ScenarioGrid scenarios={scenarios} />
          )}
        </div>

        {/* Recent Simulations */}
        <div className="dashboard-sidebar">
          <div className="section-header">
            <h2 className="section-title">Recent Simulations</h2>
            <Link to="/history" className="section-link">
              <span>View all</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {conversationsLoading ? (
            <div className="recent-list">
              {[1, 2, 3].map(i => (
                <div key={i} className="card animate-pulse" style={{padding: '1rem 1.25rem'}}>
                  <div className="h-6 w-3/4 mb-2 skeleton" />
                  <div className="h-4 w-1/2 skeleton" />
                </div>
              ))}
            </div>
          ) : conversationsError ? (
            <ErrorAlert
              message={conversationsError}
              onRetry={() => fetchConversations({ page: 1, limit: 50 })}
            />
          ) : recentConversations.length === 0 ? (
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
            <div className="recent-list">
              {recentConversations.map((conv) => (
                <ConversationRow key={conv.id} conversation={conv} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConversationRow({ conversation }) {
  const scenarioName = conversation.scenario_name || 'Unknown Scenario';
  const time = formatRelativeTime(conversation.created_at);
  const statusLabel = getStatusLabel(conversation.status);
  const personaLabel = getPersonaLabel(conversation.persona);
  const difficultyLabel = getDifficultyLabel(conversation.difficulty);
  const isActive = conversation.status === 'active';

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