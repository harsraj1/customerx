import { useScenarios } from '../hooks/useScenarios.js';
import { ScenarioGrid } from '../components/ScenarioCard.jsx';
import { Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { Plus, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Scenarios() {
  const { scenarios, loading, error, refetch } = useScenarios();

  return (
    <div className="page-scenarios">
      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">Training Library</p>
          <h1>Scenarios</h1>
          <p className="heading-copy">Browse and select predefined customer scenarios</p>
        </div>
        <div className="page-heading-actions">
          <Link to="/simulate/new" className="btn btn-primary flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Create Custom</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="scenario-grid">
          {[1, 2, 3, 4, 5, 6].map(i => (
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
      ) : error ? (
        <ErrorAlert message={error} onRetry={refetch} />
      ) : scenarios.length === 0 ? (
        <div className="card empty-state">
          <MessageSquare className="empty-state-icon" />
          <h3 className="empty-state-title">No scenarios available</h3>
          <p className="empty-state-text">Create a custom scenario to get started</p>
        </div>
      ) : (
        <ScenarioGrid scenarios={scenarios} />
      )}
    </div>
  );
}