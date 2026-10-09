import { useState } from 'react';
import { Issue, apiService } from '../services/api';
import { PriorityExplanationModal } from './PriorityExplanationModal';
import { AddEvidenceModal } from './AddEvidenceModal';
import {
  ThumbsUp,
  Clock,
  AlertCircle,
  Sparkles,
  FilePlus,
  ShieldCheck
} from 'lucide-react';

interface IssueCardProps {
  issue: Issue;
  onUpdate: () => void;
}

export function IssueCard({ issue, onUpdate }: IssueCardProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  const [showAddEvidence, setShowAddEvidence] = useState(false);
  const [voting, setVoting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const getFormattedDate = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'Recently';
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const handleStatusChange = async (newStatus: string) => {
    setUpdatingStatus(true);
    try {
      await apiService.updateIssueStatus(issue.id, newStatus);
      onUpdate();
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleVote = async () => {
    setVoting(true);
    try {
      await apiService.voteIssue(issue.id, true);
      onUpdate();
    } catch (error) {
      console.error('Failed to vote:', error);
    } finally {
      setVoting(false);
    }
  };

  const getPriorityBadgeColor = (color: string) => {
    switch (color) {
      case 'red': return 'bg-rose-950/80 text-rose-300 border-rose-800/60';
      case 'orange': return 'bg-amber-950/80 text-amber-300 border-amber-800/60';
      case 'yellow': return 'bg-yellow-950/80 text-yellow-300 border-yellow-800/60';
      default: return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    }
  };

  const categorySlug = issue.environmentalCategory || issue.category;

  return (
    <>
      <div className="bg-slate-950/80 border border-slate-800 hover:border-emerald-800/60 rounded-xl p-5 space-y-4 transition-all hover:shadow-xl text-slate-100 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Header Row */}
          <div className="flex justify-between items-start gap-3">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-900 text-slate-300 border border-slate-700 capitalize">
                  {categorySlug.replace(/-/g, ' ')}
                </span>

                {issue.isSimulated && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-amber-950/80 text-amber-300 border border-amber-800/60">
                    SIMULATED
                  </span>
                )}

                {issue.isRecurring && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-purple-950/80 text-purple-300 border border-purple-800/60">
                    RECURRING
                  </span>
                )}
              </div>

              <h3 className="text-base font-semibold text-white leading-snug">{issue.title}</h3>
            </div>

            <div className="text-right shrink-0 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
              <div className="text-2xl font-black text-white font-mono leading-none">{issue.priority}</div>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityBadgeColor(issue.priorityColor)}`}>
                {issue.priorityLabel}
              </span>
            </div>
          </div>

          {/* Description */}
          {issue.description && (
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{issue.description}</p>
          )}

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400 pt-1">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{getFormattedDate(issue.createdAt)}</span>
            </div>

            <div className="flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
              <span className="capitalize">{issue.severity}</span>
            </div>

            <span className="capitalize px-2 py-0.5 rounded text-[11px] font-medium bg-slate-900 border border-slate-800 text-slate-300">
              {issue.status}
            </span>

            {issue.evidenceCount !== undefined && issue.evidenceCount > 0 && (
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                {issue.evidenceCount} evidence metadata
              </span>
            )}
          </div>
        </div>

        {/* Action Controls Footer */}
        <div className="pt-4 border-t border-slate-900 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowExplanation(true)}
              className="px-2.5 py-1.5 bg-emerald-950 border border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/60 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Explain Score
            </button>

            <button
              onClick={() => setShowAddEvidence(true)}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
            >
              <FilePlus className="w-3.5 h-3.5 text-slate-400" />
              Add Evidence
            </button>
          </div>

          <div className="flex items-center gap-2">
            {issue.status !== 'resolved' && (
              <>
                {issue.status === 'reported' && (
                  <button
                    onClick={() => handleStatusChange('in-progress')}
                    disabled={updatingStatus}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    Start Work
                  </button>
                )}
                {issue.status === 'in-progress' && (
                  <button
                    onClick={() => handleStatusChange('resolved')}
                    disabled={updatingStatus}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    Resolve
                  </button>
                )}
              </>
            )}

            <button
              onClick={handleVote}
              disabled={voting}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
              <span>{issue.votes}</span>
            </button>
          </div>
        </div>
      </div>

      {showExplanation && (
        <PriorityExplanationModal
          issueId={issue.id}
          onClose={() => setShowExplanation(false)}
        />
      )}

      {showAddEvidence && (
        <AddEvidenceModal
          issue={issue}
          onClose={() => setShowAddEvidence(false)}
          onSuccess={onUpdate}
        />
      )}
    </>
  );
}
