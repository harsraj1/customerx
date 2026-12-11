import { Target, MessageSquare, Shield, CheckCircle, TrendingUp, Star, AlertTriangle } from 'lucide-react';

const DIMENSION_CONFIG = {
  issueUnderstanding: { label: 'Issue Understanding', icon: Target, color: 'text-blue-600', bg: 'bg-blue-50' },
  communication: { label: 'Communication', icon: MessageSquare, color: 'text-green-600', bg: 'bg-green-50' },
  professionalism: { label: 'Professionalism', icon: Shield, color: 'text-purple-600', bg: 'bg-purple-50' },
  resolution: { label: 'Resolution', icon: CheckCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
  policyCompliance: { label: 'Policy Compliance', icon: TrendingUp, color: 'text-cyan-600', bg: 'bg-cyan-50' }
};

export function ScoreDisplay({ score, label, icon: Icon, color, bg, size = 'md' }) {
  const sizeClasses = {
    sm: 'w-16 h-16 text-2xl',
    md: 'w-24 h-24 text-3xl',
    lg: 'w-32 h-32 text-4xl'
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${sizeClasses[size]} rounded-full border-4 flex items-center justify-center ${bg} ${color} ${getScoreColor(score)}`}>
        <span className="font-bold">{score}</span>
      </div>
      <p className="mt-2 text-center text-sm text-slate-600 font-medium">{label}</p>
    </div>
  );
}

export function ScoreCard({ score, label, icon: Icon, description }) {
  const config = DIMENSION_CONFIG[label.toLowerCase().replace(/\s+/g, '')] || {};
  const IconComponent = config.icon || Icon || Target;

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-lg ${config.bg || 'bg-primary-50'} ${config.color || 'text-primary-600'}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <h4 className="font-medium text-slate-900">{label}</h4>
        </div>
        <div className="text-2xl font-bold text-slate-900">{score}</div>
      </div>
      {description && <p className="text-slate-500 text-sm">{description}</p>}
    </div>
  );
}

export function ScoreGrid({ scores, overallScore, objectiveAchieved }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      <div className="lg:col-span-3">
        <ScoreDisplay
          score={overallScore}
          label="Overall Score"
          icon={Star}
          color="text-yellow-600"
          bg="bg-yellow-50"
          size="lg"
        />
      </div>
      {Object.entries(scores).map(([key, score]) => {
        const config = DIMENSION_CONFIG[key] || { label: key, icon: Target, color: 'text-primary-600', bg: 'bg-primary-50' };
        const Icon = config.icon;
        return (
          <ScoreDisplay
            key={key}
            score={score}
            label={config.label}
            icon={Icon}
            color={config.color}
            bg={config.bg}
            size="md"
          />
        );
      })}
    </div>
  );
}

export function ObjectiveBadge({ achieved }) {
  return (
    <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg ${achieved ? 'bg-success-50 border border-success-100' : 'bg-warning-50 border border-warning-100'}`}>
      <div className={`w-3 h-3 rounded-full ${achieved ? 'bg-success-500' : 'bg-warning-500 animate-pulse'}`} />
      <span className={`font-medium ${achieved ? 'text-success-700' : 'text-warning-700'}`}>
        {achieved ? 'Objective Achieved' : 'Objective Not Achieved'}
      </span>
    </div>
  );
}

export function StrengthsImprovements({ strengths = [], improvements = [] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <div className="card">
        <h4 className="flex items-center space-x-2 text-slate-900 mb-4">
          <Star className="w-5 h-5 text-yellow-600" />
          <span>Strengths</span>
        </h4>
        <ul className="space-y-2">
          {strengths.length > 0 ? (
            strengths.map((strength, index) => (
              <li key={index} className="flex items-start space-x-2 text-slate-600 text-sm">
                <CheckCircle className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                <span>{strength}</span>
              </li>
            ))
          ) : (
            <li className="text-slate-500 text-sm">No strengths identified</li>
          )}
        </ul>
      </div>

      <div className="card">
        <h4 className="flex items-center space-x-2 text-slate-900 mb-4">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          <span>Areas for Improvement</span>
        </h4>
        <ul className="space-y-2">
          {improvements.length > 0 ? (
            improvements.map((improvement, index) => (
              <li key={index} className="flex items-start space-x-2 text-slate-600 text-sm">
                <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                <span>{improvement}</span>
              </li>
            ))
          ) : (
            <li className="text-slate-500 text-sm">No improvements identified</li>
          )}
        </ul>
      </div>
    </div>
  );
}

export function EvidenceList({ evidence = [] }) {
  if (evidence.length === 0) return null;

  return (
    <div className="card mb-6">
      <h4 className="flex items-center space-x-2 text-slate-900 mb-4">
        <MessageSquare className="w-5 h-5 text-primary-600" />
        <span>Transcript Evidence</span>
      </h4>
      <div className="space-y-4">
        {evidence.map((item, index) => (
          <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="badge badge-primary">{item.dimension}</span>
            </div>
            <blockquote className="text-slate-600 text-sm italic border-l-2 border-primary-500 pl-3 my-2">
              "{item.quote}"
            </blockquote>
            <p className="text-slate-500 text-sm">{item.interpretation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}