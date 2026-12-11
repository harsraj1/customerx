import { useScenarios } from '../hooks/useScenarios.js';
import { ScenarioGrid } from '../components/ScenarioCard.jsx';
import { LoadingSpinner, Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { Plus, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Scenarios() {
  const { scenarios, loading, error, refetch } = useScenarios();

  return (
    <div className="page-scenarios space-y-6">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Training Library</p>
          <h1>Scenarios</h1>
          <p className="heading-copy">Browse and select predefined customer scenarios</p>
        </div>
        <Link to="/simulate/new" className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Create Custom</span>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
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
      ) : error ? (
        <ErrorAlert message={error} onRetry={refetch} />
      ) : scenarios.length === 0 ? (
        <div className="card text-center py-12">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-dark-600" />
          <h3 className="text-lg font-medium text-white mb-2">No scenarios available</h3>
          <p className="text-dark-400">Create a custom scenario to get started</p>
        </div>
      ) : (
        <ScenarioGrid scenarios={scenarios} />
      )}
    </div>
  );
}