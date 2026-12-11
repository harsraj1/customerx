import { Link } from 'react-router-dom';
import { useScenarios } from '../hooks/useScenarios.js';
import { useConversations } from '../hooks/useConversations.js';
import { ScenarioGrid } from '../components/ScenarioCard.jsx';
import { MessageSquare, Users, History, TrendingUp, Plus, ChevronRight, Clock, CheckCircle, Star } from 'lucide-react';
import { formatRelativeTime, getStatusLabel, getStatusColor } from '../utils/formatters.js';
import { LoadingSpinner, Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';

export default function Dashboard() {
  const { scenarios, loading: scenariosLoading, error: scenariosError } = useScenarios();
  const { conversations, loading: conversationsLoading, error: conversationsError, fetchConversations } = useConversations();

  const recentConversations = conversations.slice(0, 5);
  const totalSimulations = conversations.length;
  const completedSimulations = conversations.filter(c => c.status === 'completed').length;
  const activeSimulations = conversations.filter(c => c.status === 'active').length;

  return (
    <div className="page-dashboard space-y-8">
      {/* Header */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Dashboard</h1>
          <p className="heading-copy">Welcome back. Here's what's happening with your simulations.</p>
        </div>
        <Link to="/simulate/new" className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>New Simulation</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Simulations"
          value={totalSimulations}
          icon={MessageSquare}
          color="text-primary-400"
          bg="bg-primary-900/30"
        />
        <StatCard
          title="Completed"
          value={completedSimulations}
          icon={CheckCircle}
          color="text-green-400"
          bg="bg-green-900/30"
        />
        <StatCard
          title="In Progress"
          value={activeSimulations}
          icon={Clock}
          color="text-yellow-400"
          bg="bg-yellow-900/30"
        />
        <StatCard
          title="Scenarios"
          value={scenarios.length}
          icon={Users}
          color="text-purple-400"
          bg="bg-purple-900/30"
        />
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Start Scenarios */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Quick Start</h2>
            <Link to="/scenarios" className="text-sm text-primary-400 hover:text-primary-300 flex items-center space-x-1">
              <span>View all</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {scenariosLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="card animate-pulse">
                  <Skeleton className="h-10 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20 rounded" />
                    <Skeleton className="h-6 w-24 rounded" />
                  </div>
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
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Recent Simulations</h2>
            <Link to="/history" className="text-sm text-primary-400 hover:text-primary-300 flex items-center space-x-1">
              <span>View all</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {conversationsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="card animate-pulse">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : conversationsError ? (
            <ErrorAlert message={conversationsError} onRetry={fetchConversations} />
          ) : recentConversations.length === 0 ? (
            <div className="card text-center py-8">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-dark-600" />
              <p className="text-dark-400">No simulations yet</p>
              <p className="text-dark-500 text-sm mt-1">Start your first simulation to see it here</p>
            </div>
          ) : (
            <div className="space-y-3">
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

function StatCard({ title, value, icon: Icon, color, bg }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-dark-400 text-sm">{title}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${bg}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </div>
  );
}

function ConversationRow({ conversation }) {
  const scenarioName = conversation.scenario_name || 'Unknown Scenario';
  const time = formatRelativeTime(conversation.created_at);
  const statusLabel = getStatusLabel(conversation.status);
  const statusColor = getStatusColor(conversation.status);

  return (
    <Link to={`/report/${conversation.id}`} className="card hover:border-dark-600 transition-colors block">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-white truncate">{scenarioName}</p>
          <div className="flex items-center space-x-2 mt-1 text-sm text-dark-400">
            <span className={`${statusColor}`}>{statusLabel}</span>
            <span>·</span>
            <span>{time}</span>
            {conversation.overall_score !== null && (
              <>
                <span>·</span>
                <span className="text-primary-400 flex items-center space-x-1">
                  <Star className="w-3 h-3" />
                  <span>{conversation.overall_score}</span>
                </span>
              </>
            )}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-dark-500 flex-shrink-0" />
      </div>
    </Link>
  );
}