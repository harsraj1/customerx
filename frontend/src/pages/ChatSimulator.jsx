import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useConversations } from '../hooks/useConversations.js';
import { MessageList } from '../components/MessageBubble.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorAlert } from '../components/ErrorAlert.jsx';
import { formatRelativeTime, getPersonaLabel, getPersonaColor, getStatusLabel, getStatusColor } from '../utils/formatters.js';
import { Send, X, MessageSquare, Target, User, AlertCircle, RotateCcw, Flag, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ChatSimulator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getConversation, sendMessage, endConversation, evaluateConversation } = useConversations();

  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const fetchConversation = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getConversation(id);
      setConversation(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load conversation');
    } finally {
      setLoading(false);
    }
  }, [getConversation, id]);

  useEffect(() => {
    fetchConversation();
  }, [fetchConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() || sending || !conversation || conversation.status !== 'active') return;

    const currentMessage = message.trim();
    setMessage('');
    setSending(true);
    setError(null);

    try {
      const updated = await sendMessage(id, currentMessage);
      setConversation(updated);
    } catch (err) {
      setError(err.message || 'Failed to send message');
      setMessage(currentMessage);
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const handleMessageKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const handleEnd = async () => {
    try {
      setError(null);
      const updated = await endConversation(id);
      setConversation(updated);
      setShowEndConfirm(false);
    } catch (err) {
      setError(err.message || 'Failed to end simulation');
    }
  };

  const handleEvaluate = async () => {
    try {
      setEvaluating(true);
      setError(null);
      await evaluateConversation(id);
      navigate(`/report/${id}`);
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
        <ErrorAlert message={error} onRetry={fetchConversation} />
        <Link to="/" className="btn btn-secondary mt-4 inline-flex">Back to Dashboard</Link>
      </div>
    );
  }

  if (!conversation) {
    return null;
  }

  const statusLabel = getStatusLabel(conversation.status);
  const statusColor = getStatusColor(conversation.status);

  return (
    <div className="page-chat h-[calc(100vh-200px)] min-h-[500px] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <Link to="/" className="btn btn-ghost p-2" aria-label="Back to dashboard">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{conversation.scenario?.name || 'Simulation'}</h1>
            <p className="text-slate-500 text-sm">{conversation.scenario?.company} · {conversation.scenario?.product}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`badge ${getPersonaColor(conversation.scenario?.persona)}`}>
            {getPersonaLabel(conversation.scenario?.persona)}
          </span>
          <span className={`badge ${statusColor}`}>{statusLabel}</span>
          <span className="badge badge-primary">Turn {conversation.turn_count}</span>
        </div>
      </div>

      {/* Objective */}
      {conversation.scenario?.objective && (
        <div className="mb-4 p-3 bg-primary-50 border border-primary-100 rounded-lg">
          <div className="flex items-center space-x-2 text-sm">
            <Target className="w-4 h-4 text-primary-600" />
            <span className="text-primary-700 font-medium">Objective:</span>
            <span className="text-slate-900">{conversation.scenario.objective}</span>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <MessageList
          messages={conversation.messages}
          loading={sending}
        />
        <div ref={messagesEndRef} />
      </div>

      {/* Error Toast */}
      {error && (
        <div className="mb-4 animate-slide-in">
          <ErrorAlert message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      {/* Input Area */}
      {conversation.status === 'active' ? (
        <form onSubmit={handleSend} className="border-t border-slate-200 pt-4">
          <div className="flex items-end gap-3">
            <div className="flex-1 min-w-0">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleMessageKeyDown}
                placeholder="Type your response as the support agent..."
                className="textarea"
                rows={1}
                disabled={sending}
                aria-label="Support agent message"
              />
            </div>
            <button
              type="submit"
              disabled={!message.trim() || sending}
              className="btn btn-primary chat-send-button"
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowEndConfirm(true)}
              className="btn btn-danger chat-end-button flex-shrink-0"
              disabled={sending}
            >
              <Flag className="w-5 h-5 mr-1" />
              End
            </button>
          </div>
          <p className="text-slate-500 text-xs mt-2 text-center">Press Enter to send, Shift+Enter for new line</p>
        </form>
      ) : conversation.status === 'completed' ? (
        <div className="border-t border-slate-200 pt-4 text-center">
          <div className="flex items-center justify-center space-x-2 text-success-600 mb-3">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">Objective Achieved!</span>
          </div>
          <p className="text-slate-500 mb-4">The customer's objective has been met. You can generate an evaluation report.</p>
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
        <div className="border-t border-slate-200 pt-4 text-center">
          <p className="text-slate-500 mb-4">This simulation has ended.</p>
          <div className="flex justify-center gap-3">
            <button
              onClick={handleEvaluate}
              disabled={evaluating}
              className="btn btn-primary flex items-center space-x-2"
            >
              {evaluating ? <LoadingSpinner size="sm" /> : <RotateCcw className="w-5 h-5" />}
              <span>{evaluating ? 'Generating...' : 'Generate Evaluation Report'}</span>
            </button>
            <Link to="/history" className="btn btn-secondary">View History</Link>
          </div>
        </div>
      )}

      {/* End Confirmation Modal */}
      {showEndConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="end-confirm-title">
          <div className="card max-w-md w-full">
            <h3 id="end-confirm-title" className="text-lg font-semibold text-slate-900 mb-2">End Simulation?</h3>
            <p className="text-slate-500 mb-6">This will end the conversation. You can still generate an evaluation report afterwards.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowEndConfirm(false)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleEnd} className="btn btn-danger">End Simulation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}