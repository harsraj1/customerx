import { Link } from 'react-router-dom';
import { MessageSquare, Target, TrendingUp, ChevronRight } from 'lucide-react';
import { getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor, truncate } from '../utils/formatters.js';

export function ScenarioCard({ scenario, onStart }) {
  return (
    <div className="card scenario-card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-1">{scenario.name}</h3>
          <p className="text-dark-400 text-sm">{scenario.company} · {scenario.product}</p>
        </div>
        <MessageSquare className="w-10 h-10 text-primary-500 bg-primary-900/30 rounded-lg flex items-center justify-center" />
      </div>

      <p className="text-dark-300 text-sm mb-4 line-clamp-2">{truncate(scenario.complaint, 150)}</p>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className={`${getPersonaColor(scenario.persona)}`}>
          {getPersonaLabel(scenario.persona)}
        </span>
        <span className={`${getDifficultyColor(scenario.difficulty)}`}>
          {getDifficultyLabel(scenario.difficulty)}
        </span>
      </div>

      <div className="border-t border-dark-700 pt-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-1 text-dark-400">
            <Target className="w-4 h-4" />
            <span className="truncate max-w-[200px]">{truncate(scenario.objective, 80)}</span>
          </div>
          {onStart ? (
            <button
              onClick={() => onStart(scenario.id)}
              className="btn-primary text-sm px-3 py-1.5 flex items-center space-x-1"
            >
              <span>Start</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <Link
              to={`/simulate/new?scenario=${scenario.id}`}
              className="btn-secondary text-sm px-3 py-1.5 flex items-center space-x-1"
            >
              <span>Configure</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function ScenarioGrid({ scenarios, onStart }) {
  if (!scenarios || scenarios.length === 0) {
    return (
      <div className="text-center py-12 text-dark-500">
        <MessageSquare className="w-12 h-12 mx-auto mb-4 text-dark-600" />
        <p>No scenarios available.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {scenarios.map((scenario) => (
        <ScenarioCard key={scenario.id} scenario={scenario} onStart={onStart} />
      ))}
    </div>
  );
}