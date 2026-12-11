import { formatRelativeTime } from '../utils/formatters.js';

export function MessageBubble({ message, isLast = false }) {
  const isCustomer = message.sender === 'customer';
  const time = formatRelativeTime(message.created_at);

  return (
    <div className={`flex ${isCustomer ? 'justify-start' : 'justify-end'} mb-4`}>
      <div className={`message-bubble ${isCustomer ? 'message-customer' : 'message-agent'} relative`}>
        <div className="prose prose-invert max-w-none text-sm whitespace-pre-wrap">
          {message.content}
        </div>
        <div className={`flex items-center justify-end mt-1 text-xs ${isCustomer ? 'text-slate-500' : 'text-primary-100'}`}>
          <span>{isCustomer ? 'Customer' : 'You'}</span>
          <span className="mx-2">·</span>
          <time>{time}</time>
        </div>
      </div>
    </div>
  );
}

export function MessageList({ messages, loading }) {
  if (!messages || messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <p className="text-center">No messages yet. Start a simulation to begin.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 scrollbar-thin overflow-y-auto" role="log" aria-live="polite" aria-label="Conversation messages">
      {messages.map((message, index) => (
        <MessageBubble key={message.id} message={message} isLast={index === messages.length - 1} />
      ))}
      {loading && (
        <div className="flex justify-start mb-4">
          <div className="message-bubble message-customer animate-pulse">
            <div className="h-4 w-24 bg-slate-200 rounded"></div>
            <div className="h-4 w-32 bg-slate-200 rounded mt-2"></div>
          </div>
        </div>
      )}
    </div>
  );
}