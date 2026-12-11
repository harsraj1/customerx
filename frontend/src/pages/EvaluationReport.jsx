import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
  const { getConversation, evaluateConversation } = useConversations();

  const [report, setReport] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const conv = await getConversation(id);
      setConversation(conv);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load report');
    } finally {
      setLoading(false);
    }
  }, [getConversation, id]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleEvaluate = async () => {
    try {
      setEvaluating(true);
      setError(null);
      await evaluateConversation(id);
      fetchReport();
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

  if (error && !conversation) {
    return (
      <div className="card text-center py-12">
        <ErrorAlert message={error} onRetry={fetchReport} />
        <Link to="/history" className="btn-secondary mt-4 inline-flex">Back to History</Link>
      </div>
    );
  }

  if (!conversation) return null;

  const evaluation = conversation.evaluation?.report;
  const overallScore = conversation.evaluation?.overall_score || 0;
  const objectiveAchieved = conversation.evaluation?.objective_achieved || false;
  const scores = evaluation?.scores || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Link to="/history" className="btn-ghost p-2" aria-label="Back to history">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Evaluation Report</h1>
            <p className="text-dark-400 text-sm">{conversation.scenario?.name || 'Simulation'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={getPersonaColor(conversation.scenario?.persona)}>
            {getPersonaLabel(conversation.scenario?.persona)}
          </span>
          <span className={`badge ${getStatusColor(conversation.status)}`}>
            {getStatusLabel(conversation.status)}
          </span>
          <span className="badge-primary">Turn {conversation.turn_count}</span>
        </div>
      </div>

      {/* Scenario Info */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-dark-400 text-sm">Company</p>
            <p className="font-medium text-white">{conversation.scenario?.company}</p>
          </div>
          <div>
            <p className="text-dark-400 text-sm">Product</p>
            <p className="font-medium text-white">{conversation.scenario?.product}</p>
          </div>
          <div>
            <p className="text-dark-400 text-sm">Date</p>
            <p className="font-medium text-white">{formatDate(conversation.created_at)}</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-dark-700">
          <p className="text-dark-400 text-sm">Objective</p>
          <p className="font-medium text-white">{conversation.scenario?.objective}</p>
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
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-primary-400" />
                <span>Summary</span>
              </h3>
              <p className="text-dark-300">{evaluation.summary}</p>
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
          <div className="flex justify-center gap-3 pt-4 border-t border-dark-700">
            <Link to={`/simulate/${id}`} className="btn-secondary flex items-center space-x-2">
              <MessageSquare className="w-5 h-5" />
              <span>View Transcript</span>
            </Link>
            <Link to="/history" className="btn-ghost">Back to History</Link>
          </div>
        </>
      ) : conversation.status === 'completed' ? (
        <div className="card text-center py-12">
          <RotateCcw className="w-16 h-16 mx-auto mb-4 text-primary-400" />
          <h3 className="text-lg font-medium text-white mb-2">No evaluation yet</h3>
          <p className="text-dark-400 mb-6">Generate an AI evaluation report for this simulation</p>
          <button
            onClick={handleEvaluate}
            disabled={evaluating}
            className="btn-primary flex items-center space-x-2 mx-auto"
          >
            {evaluating ? <LoadingSpinner size="sm" /> : <RotateCcw className="w-5 h-5" />}
            <span>{evaluating ? 'Generating...' : 'Generate Evaluation Report'}</span>
          </button>
        </div>
      ) : (
        <div className="card text-center py-12">
          <Flag className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
          <h3 className="text-lg font-medium text-white mb-2">Simulation not completed</h3>
          <p className="text-dark-400 mb-6">Evaluation reports are only available for completed or ended simulations.</p>
          <Link to="/history" className="btn-secondary">Back to History</Link>
        </div>
      )}

      {/* Transcript Toggle */}
      <button
        onClick={() => setShowTranscript(!showTranscript)}
        className="btn-secondary w-full flex items-center justify-center space-x-2"
      >
        <MessageSquare className="w-5 h-5" />
        <span>{showTranscript ? 'Hide' : 'Show'} Full Transcript</span>
        <X className={`w-5 h-5 transition-transform ${showTranscript ? 'rotate-180' : ''}`} />
      </button>

      {/* Full Transcript */}
      {showTranscript && conversation.messages && conversation.messages.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Conversation Transcript</h3>
          <MessageList messages={conversation.messages} />
        </div>
      )}
    </div>
  );
}