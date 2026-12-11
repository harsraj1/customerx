import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useConversations } from '../hooks/useConversations.js';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { ScoreGrid, ObjectiveBadge, StrengthsImprovements, EvidenceList } from '../components/ScoreDisplay.jsx';
import { MessageList } from '../components/MessageBubble.jsx';
import { formatRelativeTime, formatDate, getPersonaLabel, getPersonaColor, getStatusLabel, getStatusColor, truncate } from '../utils/formatters.js';
import { ChevronLeft, Star, Target, MessageSquare, Shield, CheckCircle, TrendingUp, AlertTriangle, Download, RotateCcw, Flag, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EvaluationReport() {
  const { id } = useParams();
  const { getReport, evaluateConversation } = useConversations();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getReport(id);
      setReport(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load report');
    } finally {
      setLoading(false);
    }
  }, [getReport, id]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleEvaluate = async () => {
    try {
      setEvaluating(true);
      setError(null);
      await evaluateConversation(id);
      await fetchReport();
    } catch (err) {
      setError(err.message || 'Failed to generate evaluation');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="card text-center py-12">
        <ErrorAlert message={error} onRetry={fetchReport} />
        <Link to="/history" className="btn btn-secondary mt-4 inline-flex">Back to History</Link>
      </div>
    );
  }

  if (!report) return null;

  const { conversation, scenario, evaluation: evaluationResult } = report;
  const evaluation = evaluationResult?.report;
  const overallScore = evaluationResult?.overall_score || 0;
  const objectiveAchieved = evaluationResult?.objective_achieved || false;
  const scores = evaluation?.scores || {};

  return (
    <div className="page-evaluation">
      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <Link to="/history" className="btn btn-ghost p-2 mb-4" aria-label="Back to history">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1>Evaluation Report</h1>
          <p className="heading-copy">{scenario?.name || 'Simulation'}</p>
        </div>
        <div className="page-heading-actions flex items-center gap-3">
          <span className={`badge ${getPersonaColor(scenario?.persona)}`}>
            {getPersonaLabel(scenario?.persona)}
          </span>
          <span className={`badge ${getStatusColor(conversation.status)}`}>
            {getStatusLabel(conversation.status)}
          </span>
          <span className="badge badge-primary">Turn {conversation.turn_count}</span>
        </div>
      </div>

      {/* Scenario Info */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-slate-500 text-sm">Company</p>
            <p className="font-medium text-slate-900">{scenario?.company}</p>
          </div>
          <div>
            <p className="text-slate-500 text-sm">Product</p>
            <p className="font-medium text-slate-900">{scenario?.product}</p>
          </div>
          <div>
            <p className="text-slate-500 text-sm">Date</p>
            <p className="font-medium text-slate-900">{formatDate(conversation.created_at)}</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-slate-500 text-sm">Objective</p>
          <p className="font-medium text-slate-900">{scenario?.objective}</p>
        </div>
      </div>

      {/* Evaluation Results */}
      {evaluation ? (
        <>
          {/* Score Grid */}
          <ScoreGrid
            scores={scores}
            overallScore={overallScore}
            objectiveAchieved={objectiveAchieved}
          />

          {/* Objective Badge */}
          <div className="flex justify-center mb-6">
            <ObjectiveBadge achieved={objectiveAchieved} />
          </div>

          {/* Summary */}
          {evaluation.summary && (
            <div className="card mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-primary-600" />
                <span>Summary</span>
              </h3>
              <p className="text-slate-600">{evaluation.summary}</p>
            </div>
          )}

          {/* Strengths & Improvements */}
          <StrengthsImprovements
            strengths={evaluation.strengths || []}
            improvements={evaluation.improvements || []}
          />

          {/* Evidence */}
          <EvidenceList evidence={evaluation.evidence || []} />

          {/* Actions */}
          <div className="flex justify-center gap-3 pt-4 border-t border-slate-200 mt-6">
            <Link to={`/simulate/${id}`} className="btn btn-secondary flex items-center space-x-2">
              <MessageSquare className="w-5 h-5" />
              <span>View Transcript</span>
            </Link>
            <Link to="/history" className="btn btn-ghost">Back to History</Link>
          </div>
        </>
      ) : conversation.status === 'completed' ? (
        <div className="card text-center py-12">
          <RotateCcw className="w-16 h-16 mx-auto mb-4 text-primary-600" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">No evaluation yet</h3>
          <p className="text-slate-500 mb-6">Generate an AI evaluation report for this simulation</p>
          <button
            onClick={handleEvaluate}
            disabled={evaluating}
            className="btn btn-primary flex items-center space-x-2 mx-auto"
          >
            {evaluating ? <LoadingSpinner size="sm" /> : <RotateCcw className="w-5 h-5" />}
            <span>{evaluating ? 'Generating...' : 'Generate Evaluation Report'}</span>
          </button>
        </div>
      ) : (
        <div className="card text-center py-12">
          <Flag className="w-16 h-16 mx-auto mb-4 text-warning-600" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">Simulation not completed</h3>
          <p className="text-slate-500 mb-6">Evaluation reports are only available for completed or ended simulations.</p>
          <Link to="/history" className="btn btn-secondary">Back to History</Link>
        </div>
      )}

      {/* Transcript Toggle */}
      <button
        onClick={() => setShowTranscript(!showTranscript)}
        className="btn btn-secondary w-full flex items-center justify-center space-x-2 mt-6"
      >
        <MessageSquare className="w-5 h-5" />
        <span>{showTranscript ? 'Hide' : 'Show'} Full Transcript</span>
        <X className={`w-5 h-5 transition-transform ${showTranscript ? 'rotate-180' : ''}`} />
      </button>

      {/* Full Transcript */}
      {showTranscript && conversation.messages && conversation.messages.length > 0 && (
        <div className="card mt-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Conversation Transcript</h3>
          <MessageList messages={conversation.messages} />
        </div>
      )}
    </div>
  );
}