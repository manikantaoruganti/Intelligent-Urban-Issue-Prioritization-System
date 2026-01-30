import { Issue } from '../services/api';
import { apiService } from '../services/api';
import { ThumbsUp, Clock, AlertCircle } from 'lucide-react';

interface IssueCardProps {
  issue: Issue;
  onUpdate: () => void;
}

const categoryColors: Record<string, string> = {
  'road-damage': 'bg-amber-100 text-amber-800',
  'cleanliness': 'bg-green-100 text-green-800',
  'water-issue': 'bg-blue-100 text-blue-800',
  'traffic': 'bg-purple-100 text-purple-800',
  'public-safety': 'bg-red-100 text-red-800'
};

const statusColors: Record<string, string> = {
  'reported': 'text-yellow-600',
  'in-progress': 'text-blue-600',
  'resolved': 'text-green-600'
};

const priorityBgColors: Record<string, string> = {
  'red': 'border-l-4 border-l-red-500 bg-red-50',
  'orange': 'border-l-4 border-l-orange-500 bg-orange-50',
  'yellow': 'border-l-4 border-l-yellow-500 bg-yellow-50',
  'green': 'border-l-4 border-l-green-500 bg-green-50'
};

export function IssueCard({ issue, onUpdate }: IssueCardProps) {
  const getFormattedDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await apiService.updateIssueStatus(issue.id, newStatus);
      onUpdate();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleVote = async () => {
    try {
      await apiService.voteIssue(issue.id, true);
      onUpdate();
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  return (
    <div className={`rounded-lg shadow-md p-5 ${priorityBgColors[issue.priorityColor]} transition-all hover:shadow-lg`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{issue.title}</h3>
          <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${categoryColors[issue.category]}`}>
            {issue.category.replace('-', ' ')}
          </span>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">{issue.priority}</div>
          <div className="text-xs font-semibold text-gray-600">{issue.priorityLabel}</div>
        </div>
      </div>

      {issue.description && (
        <p className="text-gray-700 text-sm mb-3 line-clamp-2">{issue.description}</p>
      )}

      <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          <span>{getFormattedDate(issue.createdAt)}</span>
        </div>
        <div className="flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          <span className="capitalize">{issue.severity}</span>
        </div>
        <span className={`font-medium ${statusColors[issue.status]} capitalize`}>
          {issue.status.replace('-', ' ')}
        </span>
      </div>

      <div className="flex gap-2 flex-wrap">
        {issue.status !== 'resolved' && (
          <>
            {issue.status === 'reported' && (
              <button
                onClick={() => handleStatusChange('in-progress')}
                className="px-3 py-1 bg-blue-600 text-white text-xs rounded font-medium hover:bg-blue-700"
              >
                Start Work
              </button>
            )}
            {issue.status === 'in-progress' && (
              <button
                onClick={() => handleStatusChange('resolved')}
                className="px-3 py-1 bg-green-600 text-white text-xs rounded font-medium hover:bg-green-700"
              >
                Resolve
              </button>
            )}
          </>
        )}
        <button
          onClick={handleVote}
          className="px-3 py-1 bg-gray-200 text-gray-800 text-xs rounded font-medium hover:bg-gray-300 flex items-center gap-1"
        >
          <ThumbsUp className="w-3 h-3" />
          {issue.votes}
        </button>
      </div>
    </div>
  );
}
