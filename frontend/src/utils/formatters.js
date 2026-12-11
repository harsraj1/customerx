function parseDate(dateString) {
  const sqliteUtcTimestamp = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/;
  const normalizedDate = sqliteUtcTimestamp.test(dateString)
    ? `${dateString.replace(' ', 'T')}Z`
    : dateString;

  return new Date(normalizedDate);
}

export function formatDate(dateString) {
  const date = parseDate(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatRelativeTime(dateString) {
  const date = parseDate(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function getPersonaLabel(persona) {
  const labels = {
    polite: 'Polite',
    frustrated: 'Frustrated',
    persistent: 'Persistent'
  };
  return labels[persona] || persona;
}

export function getPersonaColor(persona) {
  const colors = {
    polite: 'badge-success',
    frustrated: 'badge-warning',
    persistent: 'badge-danger'
  };
  return colors[persona] || 'badge-primary';
}

export function getDifficultyLabel(difficulty) {
  const labels = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard'
  };
  return labels[difficulty] || difficulty;
}

export function getDifficultyColor(difficulty) {
  const colors = {
    easy: 'badge-success',
    medium: 'badge-warning',
    hard: 'badge-danger'
  };
  return colors[difficulty] || 'badge-primary';
}

export function getStatusLabel(status) {
  const labels = {
    active: 'Active',
    ended: 'Ended',
    completed: 'Completed'
  };
  return labels[status] || status;
}

export function getStatusColor(status) {
  const colors = {
    active: 'badge-primary',
    ended: 'badge-neutral',
    completed: 'badge-success'
  };
  return colors[status] || 'badge-primary';
}

export function truncate(text, maxLength = 100) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}