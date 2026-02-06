import { useState, useEffect } from 'react';
import { statsAPI } from '../services/api';
import { getYearDates, formatDate, getMonthName } from '../utils/dateUtils';
import ProgressModal from './ProgressModal';

const Heatmap = ({ subjects, refreshTrigger }) => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [heatmapData, setHeatmapData] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchHeatmapData();
    fetchStats();
  }, [year, refreshTrigger]);

  const fetchHeatmapData = async () => {
    setLoading(true);
    try {
      const response = await statsAPI.getHeatmap(year);
      setHeatmapData(response.data);
    } catch (error) {
      console.error('Error fetching heatmap:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await statsAPI.getOverview();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleCellClick = (date) => {
    setSelectedDate(date);
    setShowModal(true);
  };

  const getIntensityOpacity = (intensity) => {
    const opacities = { low: 0.4, medium: 0.7, high: 1 };
    return opacities[intensity] || 0;
  };

  const renderCell = (date) => {
    const dateKey = formatDate(date);
    const dayProgress = heatmapData[dateKey] || [];
    const isToday = formatDate(date) === formatDate(new Date());
    const isFuture = date > new Date();

    if (dayProgress.length === 0) {
      return (
        <div
          key={dateKey}
          onClick={() => !isFuture && handleCellClick(date)}
          className={`w-3 h-3 rounded-sm transition-all ${
            isFuture 
              ? 'bg-gray-100 cursor-not-allowed' 
              : 'bg-gray-200 hover:bg-gray-300 cursor-pointer hover:scale-125'
          } ${isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
          title={isFuture ? 'Future date' : dateKey}
        />
      );
    }

    if (dayProgress.length === 1 && !selectedSubject) {
      const progress = dayProgress[0];
      const opacity = getIntensityOpacity(progress.intensity);
      
      return (
        <div
          key={dateKey}
          onClick={() => handleCellClick(date)}
          className={`w-3 h-3 rounded-sm cursor-pointer transition-all hover:scale-125 ${
            isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''
          }`}
          style={{ 
            backgroundColor: progress.color,
            opacity: opacity
          }}
          title={`${dateKey}: ${progress.subject} (${progress.intensity})`}
        />
      );
    }

    if (selectedSubject) {
      const filtered = dayProgress.filter(p => p.subject === selectedSubject);
      if (filtered.length === 0) {
        return (
          <div
            key={dateKey}
            onClick={() => handleCellClick(date)}
            className={`w-3 h-3 rounded-sm bg-gray-200 hover:bg-gray-300 cursor-pointer transition-all hover:scale-125 ${
              isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''
            }`}
            title={dateKey}
          />
        );
      }
      
      const progress = filtered[0];
      const opacity = getIntensityOpacity(progress.intensity);
      
      return (
        <div
          key={dateKey}
          onClick={() => handleCellClick(date)}
          className={`w-3 h-3 rounded-sm cursor-pointer transition-all hover:scale-125 ${
            isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''
          }`}
          style={{ 
            backgroundColor: progress.color,
            opacity: opacity
          }}
          title={`${dateKey}: ${progress.subject} (${progress.intensity})`}
        />
      );
    }

    return (
      <div
        key={dateKey}
        onClick={() => handleCellClick(date)}
        className={`w-3 h-3 rounded-sm cursor-pointer transition-all hover:scale-125 relative overflow-hidden ${
          isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''
        }`}
        title={`${dateKey}: ${dayProgress.length} subjects`}
      >
        {dayProgress.slice(0, 2).map((progress, idx) => (
          <div
            key={idx}
            className="absolute"
            style={{
              backgroundColor: progress.color,
              opacity: getIntensityOpacity(progress.intensity),
              width: '100%',
              height: '50%',
              top: idx === 0 ? '0' : '50%',
            }}
          />
        ))}
      </div>
    );
  };

  const dates = getYearDates(year);
  const weeks = [];
  let currentWeek = [];
  
  dates.forEach((date, idx) => {
    if (idx === 0) {
      const firstDayOfWeek = date.getDay();
      for (let i = 0; i < firstDayOfWeek; i++) {
        currentWeek.push(null);
      }
    }
    
    currentWeek.push(date);
    
    if (currentWeek.length === 7 || idx === dates.length - 1) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl mb-4">
            <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <p className="text-gray-600 font-medium">Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
            <div className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
                  <p className="text-xs text-gray-600">Today</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.thisWeek}</p>
                  <p className="text-xs text-gray-600">This Week</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.thisMonth}</p>
                  <p className="text-xs text-gray-600">This Month</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalDays}</p>
                  <p className="text-xs text-gray-600">Total Days</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Heatmap Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Progress Heatmap</h2>
              <p className="text-sm text-gray-600 mt-1">Track your daily learning consistency</p>
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={selectedSubject || ''}
                onChange={(e) => setSelectedSubject(e.target.value || null)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-sm font-medium"
              >
                <option value="">All Subjects</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject.name}>
                    {subject.name}
                  </option>
                ))}
              </select>

              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-sm font-medium"
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="p-6 overflow-x-auto">
          {/* Month labels */}
          <div className="flex gap-1 mb-2 ml-7">
            {Array.from({ length: 12 }, (_, i) => {
              const monthDate = new Date(year, i, 1);
              const weeksInMonth = Math.ceil((new Date(year, i + 1, 0).getDate() + monthDate.getDay()) / 7);
              
              return (
                <div 
                  key={i} 
                  className="text-xs font-medium text-gray-600"
                  style={{ width: `${weeksInMonth * 16}px` }}
                >
                  {getMonthName(monthDate)}
                </div>
              );
            })}
          </div>

          <div className="flex gap-1">
            {/* Day labels */}
            <div className="flex flex-col gap-1 mr-1">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <div key={i} className="w-6 h-3 text-xs font-medium text-gray-600 flex items-center">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar cells */}
            <div className="flex gap-1">
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-1">
                  {week.map((date, dayIdx) => (
                    <div key={dayIdx}>
                      {date ? renderCell(date) : <div className="w-3 h-3" />}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span className="font-medium">Less</span>
              <div className="flex gap-1">
                {[0.3, 0.5, 0.7, 1].map((opacity) => (
                  <div
                    key={opacity}
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: '#3b82f6', opacity }}
                  />
                ))}
              </div>
              <span className="font-medium">More</span>
            </div>

            <div className="text-xs text-gray-500">
              Click on any day to log progress
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <ProgressModal
          date={selectedDate}
          subjects={subjects}
          onClose={() => {
            setShowModal(false);
            fetchHeatmapData();
            fetchStats();
          }}
        />
      )}
    </>
  );
};

export default Heatmap;
