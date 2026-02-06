import { useState, useEffect } from 'react';
import { progressAPI } from '../services/api';
import { formatDate } from '../utils/dateUtils';

const ProgressModal = ({ date, subjects, onClose }) => {
  const [existingProgress, setExistingProgress] = useState([]);
  const [formData, setFormData] = useState({
    subjectId: '',
    intensity: 'medium',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDayProgress();
  }, [date]);

  const fetchDayProgress = async () => {
    try {
      const response = await progressAPI.getByDate(formatDate(date));
      setExistingProgress(response.data);
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subjectId) {
      alert('Please select a subject');
      return;
    }

    setLoading(true);

    try {
      await progressAPI.create({
        ...formData,
        date: formatDate(date)
      });
      
      fetchDayProgress();
      setFormData({ subjectId: '', intensity: 'medium', notes: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding progress');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this progress entry?')) return;

    try {
      await progressAPI.delete(id);
      fetchDayProgress();
    } catch (error) {
      alert('Error deleting progress');
    }
  };

  const availableSubjects = subjects.filter(
    (subject) => !existingProgress.some((p) => p.subjectId._id === subject._id)
  );

  const intensityOptions = [
    { value: 'low', label: 'Light', icon: '🌱', color: 'blue' },
    { value: 'medium', label: 'Medium', icon: '🔥', color: 'orange' },
    { value: 'high', label: 'Intense', icon: '⚡', color: 'red' },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-1">
                {date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h2>
              <p className="text-blue-100">Track your progress for this day</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)] p-6">
          {/* Existing Progress */}
          {existingProgress.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Logged Progress ({existingProgress.length})
              </h3>
              <div className="space-y-3">
                {existingProgress.map((progress) => (
                  <div
                    key={progress._id}
                    className="group bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="w-12 h-12 rounded-xl flex-shrink-0 shadow-md"
                        style={{ 
                          backgroundColor: progress.subjectId.color,
                          boxShadow: `0 4px 12px ${progress.subjectId.color}40`
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-bold text-gray-900">
                            {progress.subjectId.name}
                          </h4>
                          <button
                            onClick={() => handleDelete(progress._id)}
                            className="opacity-0 group-hover:opacity-100 p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                            progress.intensity === 'high' 
                              ? 'bg-red-100 text-red-700' 
                              : progress.intensity === 'medium' 
                              ? 'bg-orange-100 text-orange-700' 
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {intensityOptions.find(opt => opt.value === progress.intensity)?.icon}
                            <span className="capitalize">{progress.intensity}</span>
                          </span>
                        </div>
                        {progress.notes && (
                          <p className="text-sm text-gray-600 bg-white rounded-lg p-3 border border-gray-100">
                            {progress.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add New Progress */}
          {availableSubjects.length > 0 ? (
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Progress
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Subject
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {availableSubjects.map((subject) => (
                      <button
                        key={subject._id}
                        type="button"
                        onClick={() => setFormData({ ...formData, subjectId: subject._id })}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition ${
                          formData.subjectId === subject._id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div
                          className="w-10 h-10 rounded-lg flex-shrink-0"
                          style={{ backgroundColor: subject.color }}
                        />
                        <span className="font-medium text-gray-900 text-left truncate">
                          {subject.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Intensity Level
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {intensityOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, intensity: option.value })}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition ${
                          formData.intensity === option.value
                            ? `border-${option.color}-500 bg-${option.color}-50`
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <span className="text-2xl">{option.icon}</span>
                        <span className="font-semibold text-sm text-gray-900">{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    maxLength={500}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                    placeholder="What did you learn or practice today?"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.notes.length}/500 characters
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !formData.subjectId}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl font-bold hover:from-green-600 hover:to-emerald-700 transition transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg shadow-green-500/30 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Adding...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Add Progress
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="text-center py-12 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">All subjects logged! 🎉</h3>
              <p className="text-gray-600">You've tracked progress for all your subjects today.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressModal;
