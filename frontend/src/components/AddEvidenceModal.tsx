import { useState } from 'react';
import { apiService, Issue } from '../services/api';
import { X, FileText, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AddEvidenceModalProps {
  issue: Issue;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddEvidenceModal({ issue, onClose, onSuccess }: AddEvidenceModalProps) {
  const [formData, setFormData] = useState({
    type: 'observation',
    source: 'citizen',
    description: '',
    sourceAttribution: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      await apiService.addEvidence(issue.id, formData);
      setSuccessMsg('Evidence metadata attached successfully!');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to attach evidence metadata');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-emerald-900/40 rounded-xl shadow-2xl text-slate-100 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-950 border border-emerald-800/50 rounded-lg text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Attach Evidence Metadata</h3>
              <p className="text-xs text-slate-400">Add observation details to corroborating record</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg text-xs space-y-1">
            <div className="font-semibold text-slate-200">{issue.title}</div>
            <div className="text-slate-400">Target Incident ID: <span className="font-mono text-slate-300">{issue.id}</span></div>
          </div>

          {successMsg && (
            <div className="p-3.5 bg-emerald-950/60 border border-emerald-800/50 rounded-lg flex items-center gap-2.5 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-rose-950/60 border border-rose-800/50 rounded-lg flex items-center gap-2.5 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Evidence Type
            </label>
            <select
              value={formData.type}
              onChange={e => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="observation">Citizen Observation / Description</option>
              <option value="photo">Photographic Reference Metadata</option>
              <option value="sensor_reading">Sensor Log Metadata</option>
              <option value="official_report">Official Municipal Notice Reference</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Evidence Source
            </label>
            <select
              value={formData.source}
              onChange={e => setFormData({ ...formData, source: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="citizen">Citizen Reporter</option>
              <option value="simulated">Simulated / Demonstration Data</option>
            </select>
            <p className="text-[11px] text-slate-500">
              Note: Public submissions register as unverified citizen evidence.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Evidence Description
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe observed conditions, timeline, or reference metadata..."
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Source Attribution (Optional)
            </label>
            <input
              type="text"
              value={formData.sourceAttribution}
              onChange={e => setFormData({ ...formData, sourceAttribution: e.target.value })}
              placeholder="e.g. Local Residents Association / Sensor Node #4"
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-lg text-[11px] text-slate-400 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Attached evidence increases confidence weighting. No binary file upload required; metadata is stored securely.
            </span>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2"
            >
              {loading ? 'Attaching...' : 'Attach Metadata'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
