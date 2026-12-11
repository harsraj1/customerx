import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useScenarios } from '../hooks/useScenarios.js';
import { useConversations } from '../hooks/useConversations.js';
import { LoadingSpinner, Skeleton } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { ArrowLeft, Play, ChevronRight, Target, User, Zap, AlertCircle } from 'lucide-react';
import { getPersonaLabel, getPersonaColor, getDifficultyLabel, getDifficultyColor } from '../utils/formatters.js';
import { Link } from 'react-router-dom';

const PERSONAS = [
  { value: 'polite', label: 'Polite', description: 'Calm, respectful, cooperative', icon: User },
  { value: 'frustrated', label: 'Frustrated', description: 'Dissatisfied, impatient, direct', icon: AlertCircle },
  { value: 'persistent', label: 'Persistent', description: 'Firm, determined, unyielding', icon: Target }
];

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', description: 'Cooperative, straightforward' },
  { value: 'medium', label: 'Medium', description: 'Follow-up questions, may reject first answer' },
  { value: 'hard', label: 'Hard', description: 'Persistent, more objections, complex resolution' }
];

export default function NewSimulation() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preSelectedScenarioId = searchParams.get('scenario');

  const { scenarios, loading: scenariosLoading, error: scenariosError } = useScenarios();
  const { startConversation, loading: startLoading } = useConversations();

  const [selectedScenario, setSelectedScenario] = useState(null);
  const [persona, setPersona] = useState('polite');
  const [difficulty, setDifficulty] = useState('medium');
  const [error, setError] = useState(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (preSelectedScenarioId) {
      const scenario = scenarios.find(s => s.id === parseInt(preSelectedScenarioId));
      if (scenario) {
        setSelectedScenario(scenario);
      }
    }
  }, [preSelectedScenarioId, scenarios]);

  const handleStart = async () => {
    if (!selectedScenario) {
      setError('Please select a scenario');
      return;
    }

    setStarting(true);
    setError(null);

    try {
      const conversation = await startConversation({
        scenario_id: selectedScenario.id,
        persona,
        difficulty
      });
      navigate(`/simulate/${conversation.id}`);
    } catch (err) {
      setError(err.message || 'Failed to start simulation');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="page-new-simulation max-w-3xl mx-auto">
      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <Link to="/scenarios" className="btn btn-ghost p-2 mb-4" aria-label="Back to scenarios">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1>New Simulation</h1>
          <p className="heading-copy">Configure your customer simulation</p>
        </div>
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

      {/* Step 1: Scenario Selection */}
      <section className="card mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center space-x-2">
          <Target className="w-5 h-5 text-primary-600" />
          <span>1. Select Scenario</span>
        </h2>

        {(() => {
            if (scenariosLoading) {
              return (
                <div className="scenario-grid">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="card scenario-card animate-pulse">
                      <div className="h-24 w-full rounded-lg skeleton" />
                    </div>
                  ))}
                </div>
              );
            }
            if (scenariosError) {
              return <ErrorAlert message={scenariosError} onRetry={() => window.location.reload()} />;
            }
            return (
              <div className="scenario-grid">
                {scenarios.map((scenario) => (
                  <button
                    type="button"
                    key={scenario.id}
                    onClick={() => setSelectedScenario(scenario)}
                    className={`card scenario-card scenario-option ${selectedScenario?.id === scenario.id ? 'selected' : ''}`}
                    aria-pressed={selectedScenario?.id === scenario.id}
                    style={{padding: '1.5rem'}}
                  >
                    <h3 className="scenario-card-name">{scenario.name}</h3>
                    <p className="scenario-card-meta">{scenario.company} · {scenario.product}</p>
                    <p className="scenario-card-description">{scenario.complaint}</p>
                    <div className="scenario-card-tags">
                      <span className={`badge ${getPersonaColor(scenario.persona)}`}>{getPersonaLabel(scenario.persona)}</span>
                      <span className={`badge ${getDifficultyColor(scenario.difficulty)}`}>{getDifficultyLabel(scenario.difficulty)}</span>
                    </div>
                    {selectedScenario?.id === scenario.id && (
                      <div className="absolute top-3 right-3 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                        <ChevronRight className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            );
          })()}
      </section>

      {/* Step 2: Persona Selection */}
      <section className="card mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center space-x-2">
          <User className="w-5 h-5 text-primary-600" />
          <span>2. Select Customer Persona</span>
        </h2>

        <div className="scenario-grid">
          {PERSONAS.map((p) => (
            <PersonaOption
              key={p.value}
              persona={p}
              selected={persona === p.value}
              onClick={() => setPersona(p.value)}
            />
          ))}
        </div>
      </section>

      {/* Step 3: Difficulty Selection */}
      <section className="card mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center space-x-2">
          <Zap className="w-5 h-5 text-primary-600" />
          <span>3. Select Difficulty</span>
        </h2>

        <div className="scenario-grid">
          {DIFFICULTIES.map((d) => (
            <DifficultyOption
              key={d.value}
              difficulty={d}
              selected={difficulty === d.value}
              onClick={() => setDifficulty(d.value)}
            />
          ))}
        </div>
      </section>

      {/* Summary & Start */}
      <section className="card border-primary-200 bg-primary-50">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center space-x-2">
          <Play className="w-5 h-5 text-primary-600" />
          <span>4. Start Simulation</span>
        </h2>

        {selectedScenario && (
          <div className="space-y-3 mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Scenario</span>
              <span className="font-medium text-slate-900">{selectedScenario.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Persona</span>
              <span className={`font-medium badge ${getPersonaColor(persona)}`}>{getPersonaLabel(persona)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Difficulty</span>
              <span className={`font-medium badge ${getDifficultyColor(difficulty)}`}>{getDifficultyLabel(difficulty)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Objective</span>
              <span className="font-medium text-slate-900 text-right max-w-[200px] truncate">{selectedScenario.objective}</span>
            </div>
          </div>
        )}

        <button
          onClick={handleStart}
          disabled={!selectedScenario || starting || startLoading}
          className="btn btn-primary w-full py-3 text-lg flex items-center justify-center space-x-2"
        >
          {starting ? (
            <>
              <LoadingSpinner size="sm" />
              <span>Starting...</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>Start Simulation</span>
            </>
          )}
        </button>

        {!selectedScenario && (
          <p className="text-center text-slate-500 text-sm mt-3">Select a scenario to begin</p>
        )}
      </section>
    </div>
  );
}


function PersonaOption({ persona, selected, onClick }) {
  const Icon = persona.icon;
  const personaColorClass = getPersonaColor(persona.value);
  const bgClass = personaColorClass.replace('badge', 'bg').replace('text-', 'bg-');
  return (
    <button
      type="button"
      onClick={onClick}
      className={`card scenario-card scenario-option text-center transition-all relative ${selected ? 'border-primary-500 ring-2 ring-primary-500/50' : 'hover:border-slate-300'}`}
      style={{padding: '1.5rem'}}
    >
      {selected && (
        <div className="absolute top-3 right-3 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
          <ChevronRight className="w-3 h-3 text-white" />
        </div>
      )}
      <div className={`p-3 rounded-xl mb-3 ${bgClass}`}>
        <Icon className="w-6 h-6 mx-auto" />
      </div>
      <h4 className="font-medium text-slate-900 mb-1">{persona.label}</h4>
      <p className="text-slate-500 text-sm">{persona.description}</p>
    </button>
  );
}

function DifficultyOption({ difficulty, selected, onClick }) {
  const colors = {
    easy: 'badge-success',
    medium: 'badge-warning',
    hard: 'badge-danger'
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`card scenario-card scenario-option text-center transition-all relative ${selected ? 'border-primary-500 ring-2 ring-primary-500/50' : 'hover:border-slate-300'}`}
      style={{padding: '1.5rem'}}
    >
      {selected && (
        <div className="absolute top-3 right-3 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
          <ChevronRight className="w-3 h-3 text-white" />
        </div>
      )}
      <span className={`${colors[difficulty.value]} text-base px-4 py-1 mb-3 inline-block`}>
        {difficulty.label}
      </span>
      <h4 className="font-medium text-slate-900 mb-1">{difficulty.label}</h4>
      <p className="text-slate-500 text-sm">{difficulty.description}</p>
    </button>
  );
}