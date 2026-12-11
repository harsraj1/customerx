import { Link } from 'react-router-dom';
import { MessageSquare, Target, ChevronRight } from 'lucide-react';
import { getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor, truncate } from '../utils/formatters.js';

export function ScenarioCard({ scenario, onStart }) {
  return (
    <div className="card scenario-card">
      <div className="scenario-card-header">
        <div className="scenario-card-title">
          <h3 className="scenario-card-name">{scenario.name}</h3>
          <p className="scenario-card-meta">{scenario.company} · {scenario.product}</p>
        </div>
        <div className="scenario-card-icon">
          <MessageSquare className="w-5 h-5" />
        </div>
      </div>

      <p className="scenario-card-description">{truncate(scenario.complaint, 150)}</p>

      <div className="scenario-card-tags">
        <span className={`badge ${getPersonaColor(scenario.persona)}`}>
          {getPersonaLabel(scenario.persona)}
        </span>
        <span className={`badge ${getDifficultyColor(scenario.difficulty)}`}>
          {getDifficultyLabel(scenario.difficulty)}
        </span>
      </div>

      <div className="scenario-card-footer">
        <div className="scenario-card-objective">
          <div className="scenario-card-objective-text">
            <Target className="w-4 h-4" />
            <span>{scenario.objective}</span>
          </div>
          {onStart ? (
            <button
              onClick={() => onStart(scenario.id)}
              className="btn btn-primary scenario-card-btn"
            >
              <span>Start</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <Link
              to={`/simulate/new?scenario=${scenario.id}`}
              className="btn btn-secondary scenario-card-btn"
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
      <div className="card empty-state">
        <MessageSquare className="empty-state-icon" />
        <h3 className="empty-state-title">No scenarios available</h3>
        <p className="empty-state-text">Create a custom scenario to get started</p>
      </div>
    );
  }

  return (
    <div className="scenario-grid">
      {scenarios.map((scenario) => (
        <ScenarioCard key={scenario.id} scenario={scenario} onStart={onStart} />
      ))}
    </div>
  );
}