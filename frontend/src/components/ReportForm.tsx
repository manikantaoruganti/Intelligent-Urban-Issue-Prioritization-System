import { useState } from 'react';
import { apiService } from '../services/api';
import { AlertOctagon, CheckCircle2, MapPin, Send, ShieldAlert } from 'lucide-react';

interface ReportFormProps {
  onSuccess: () => void;
}

export function ReportForm({ onSuccess }: ReportFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'waste-accumulation',
    severity: 'medium',
    latitude: '17.4447',
    longitude: '78.4664'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    const latNum = parseFloat(formData.latitude);
    const lngNum = parseFloat(formData.longitude);

    if (Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
      setError('Latitude must be a valid number between -90 and 90');
      setLoading(false);
      return;
    }

    if (Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      setError('Longitude must be a valid number between -180 and 180');
      setLoading(false);
      return;
    }

    try {
      await apiService.createEnvironmentalIssue({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        severity: formData.severity,
        location: { latitude: latNum, longitude: lngNum }
      });

      setSuccess(true);
      setFormData({
        title: '',
        description: '',
        category: 'waste-accumulation',
        severity: 'medium',
        latitude: '17.4447',
        longitude: '78.4664'
      });
      onSuccess();
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to report environmental issue');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'waste-accumulation', label: 'Waste Accumulation', desc: 'Illegal dumping, garbage overflow, debris' },
    { value: 'waterlogging', label: 'Waterlogging', desc: 'Monsoon flooding, water stagnation' },
    { value: 'water-leak', label: 'Water Leak', desc: 'Pipeline rupture, clean water wastage' },
    { value: 'air-pollution', label: 'Air Pollution', desc: 'Fumes, smog, open burning smoke' },
    { value: 'drainage-blockage', label: 'Drainage Blockage', desc: 'Clogged stormwater or sewer drain' },
    { value: 'other-environmental', label: 'Other Environmental', desc: 'Noise, vegetation, general hazards' }
  ];

  const severities = [
    { value: 'low', label: 'Low', desc: 'Minor impact, localized' },
    { value: 'medium', label: 'Medium', desc: 'Moderate nuisance or inconvenience' },
    { value: 'high', label: 'High', desc: 'Significant hazard or asset risk' },
    { value: 'critical', label: 'Critical', desc: 'Immediate threat to public health or infrastructure' }
  ];

  return (
    <div className="max-w-3xl mx-auto bg-slate-950/80 border border-slate-800 rounded-xl p-6 shadow-2xl text-slate-100 space-y-6">
      <div>
        <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/50 uppercase tracking-wider">
          Citizen Reporting Interface
        </span>
        <h2 className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
          <Send className="w-6 h-6 text-emerald-400" />
          Report Environmental Incident
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Submit an environmental report. Priority scores are computed deterministically using severity, category impact, time, and spatial recurrence.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-950/60 border border-emerald-800/50 rounded-lg flex items-center gap-3 text-emerald-300 text-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <strong className="font-semibold block">Incident Submitted Successfully!</strong>
            The report has been added to the priority queue and evaluated by the priority engine.
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-950/60 border border-rose-800/50 rounded-lg flex items-center gap-3 text-rose-300 text-xs">
          <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-300">
            Incident Title <span className="text-emerald-400">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={200}
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Severe Waterlogging at Begumpet Metro Flyover"
            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-300">
            Description
          </label>
          <textarea
            rows={3}
            maxLength={2000}
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="Provide details about observed conditions, timeline, or affected landmarks..."
            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Environmental Category <span className="text-emerald-400">*</span>
            </label>
            <select
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Assessed Severity <span className="text-emerald-400">*</span>
            </label>
            <select
              value={formData.severity}
              onChange={e => setFormData({ ...formData, severity: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {severities.map(sev => (
                <option key={sev.value} value={sev.value}>
                  {sev.label} — {sev.desc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location Coordinates */}
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <MapPin className="w-4 h-4 text-emerald-400" />
            Geographic Coordinates (Optional / Demo Presets)
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">Latitude (-90 to 90)</label>
              <input
                type="text"
                value={formData.latitude}
                onChange={e => setFormData({ ...formData, latitude: e.target.value })}
                placeholder="17.4447"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">Longitude (-180 to 180)</label>
              <input
                type="text"
                value={formData.longitude}
                onChange={e => setFormData({ ...formData, longitude: e.target.value })}
                placeholder="78.4664"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex gap-2 text-[11px] text-slate-400 pt-1">
            <span>Quick Presets:</span>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, latitude: '17.4447', longitude: '78.4664' })}
              className="text-emerald-400 hover:underline"
            >
              Hyderabad (Begumpet)
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, latitude: '12.9172', longitude: '77.6228' })}
              className="text-emerald-400 hover:underline"
            >
              Bengaluru (Silk Board)
            </button>
          </div>
        </div>

        <div className="p-3 bg-slate-900/40 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2 rounded-lg">
          <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Citizen reports are logged as unverified initial observations. Official verification requires administrative workflow processing.
          </span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {loading ? 'Submitting & Evaluating...' : 'Submit Incident Report'}
        </button>
      </form>
    </div>
  );
}
