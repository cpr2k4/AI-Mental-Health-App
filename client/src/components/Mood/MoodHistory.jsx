import { useState, useEffect } from 'react';
import axios from 'axios';

const MoodHistory = () => {
  const [moodData, setMoodData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMoodHistory();
  }, []);

  const fetchMoodHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/mood/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMoodData(response.data);
    } catch (err) {
      console.error('Error fetching mood history:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateCalendarData = () => {
    const today = new Date();
    const calendar = [];
    
    // Generate last 365 days
    for (let i = 364; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Find mood for this date
      const moodEntry = moodData.find(entry => 
        new Date(entry.date).toISOString().split('T')[0] === dateStr
      );

      calendar.push({
        date: dateStr,
        mood: moodEntry?.mood || null,
        dayOfWeek: (date.getDay() + 6) % 7 // Convert to Monday = 0, Sunday = 6
      });
    }

    return calendar;
  };

  const getMoodColor = (mood) => {
    switch (mood) {
      case 'happy':
        return 'bg-green-400';
      case 'normal':
        return 'bg-green-300';
      case 'sad':
        return 'bg-red-400';
      default:
        return 'bg-gray-700'; // Dark gray for no mood
    }
  };

  const organizeDataByWeeks = (calendarData) => {
    const weeks = [];
    const weekData = [];
    
    // First, organize all days into proper weeks
    let currentWeek = [];
    let weekStarted = false;
    
    calendarData.forEach((day, index) => {
      if (!weekStarted) {
        // Fill empty slots at the beginning of first week
        for (let i = 0; i < day.dayOfWeek; i++) {
          currentWeek.push(null);
        }
        weekStarted = true;
      }
      
      currentWeek.push(day);
      
      // When we complete a week (7 days) or reach the end
      if (currentWeek.length === 7) {
        weekData.push([...currentWeek]);
        currentWeek = [];
      }
    });
    
    // Add any remaining days
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weekData.push(currentWeek);
    }
    
    // Now add spacing between months
    let processedWeeks = [];
    let lastMonth = -1;
    
    weekData.forEach((week, weekIndex) => {
      const firstDay = week.find(day => day !== null);
      if (firstDay) {
        const currentMonth = new Date(firstDay.date).getMonth();
        
        // Add spacing before new month (except for the first month)
        if (lastMonth !== -1 && currentMonth !== lastMonth && weekIndex > 0) {
          // Add a spacer week
          processedWeeks.push('spacer');
        }
        
        lastMonth = currentMonth;
      }
      
      processedWeeks.push(week);
    });
    
    return processedWeeks;
  };

  const getMonthPositions = (weeks) => {
    const months = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    let currentMonth = -1;
    let realWeekIndex = 0;
    
    weeks.forEach((week, weekIndex) => {
      if (week === 'spacer') {
        realWeekIndex++;
        return;
      }
      
      const firstDayOfWeek = week.find(day => day !== null);
      if (firstDayOfWeek) {
        const date = new Date(firstDayOfWeek.date);
        const month = date.getMonth();
        
        if (month !== currentMonth) {
          months.push({
            name: monthNames[month],
            position: realWeekIndex,
            month: month
          });
          currentMonth = month;
        }
      }
      
      realWeekIndex++;
    });
    
    return months;
  };

  const getStatistics = () => {
    const totalDays = moodData.length;
    const happyDays = moodData.filter(entry => entry.mood === 'happy').length;
    const normalDays = moodData.filter(entry => entry.mood === 'normal').length;
    const sadDays = moodData.filter(entry => entry.mood === 'sad').length;
    
    return { totalDays, happyDays, normalDays, sadDays };
  };

  if (loading) {
    return (
      <div className="bg-gray-900 rounded-lg shadow-lg p-6 mt-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-6"></div>
          <div className="h-32 bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  const calendarData = generateCalendarData();
  const weeks = organizeDataByWeeks(calendarData);
  const monthPositions = getMonthPositions(weeks);
  const stats = getStatistics();

  return (
    <div className="bg-gray-900 rounded-lg shadow-lg p-6 mt-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Your Mood History</h2>
        <div className="text-sm text-gray-400">
          {stats.totalDays} mood entries in the last year
        </div>
      </div>

      {/* Calendar Container */}
      <div className="relative bg-gray-800 rounded-lg p-4">
        {/* Month labels */}
        <div className="relative mb-3">
          <div className="flex" style={{ paddingLeft: '28px' }}>
            {weeks.map((week, weekIndex) => {
              if (week === 'spacer') {
                return <div key={weekIndex} className="w-2"></div>; // Spacer
              }
              
              return (
                <div key={weekIndex} className="w-3 mr-1 flex justify-center">
                  {monthPositions.find(m => m.position === weekIndex) && (
                    <span className="text-xs text-gray-400 absolute -mt-1">
                      {monthPositions.find(m => m.position === weekIndex).name}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex">
          {/* Day labels */}
          <div className="flex flex-col mr-2 pt-1">
            {['Mon', 'Wed', 'Fri'].map((day, index) => (
              <div key={index} className="h-3 mb-1 text-xs text-gray-400 flex items-center w-6" 
                   style={{ height: '11px', marginBottom: '2px' }}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="flex gap-1">
            {weeks.map((week, weekIndex) => {
              if (week === 'spacer') {
                return <div key={weekIndex} className="w-2"></div>; // Month spacer
              }
              
              return (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
                    const day = week[dayIndex];
                    return (
                      <div
                        key={`${weekIndex}-${dayIndex}`}
                        className={`w-3 h-3 rounded-sm cursor-pointer transition-all hover:ring-2 hover:ring-gray-500 ${
                          day ? getMoodColor(day.mood) : 'bg-gray-800'
                        }`}
                        title={day ? `${day.date} - ${day.mood || 'No mood'}` : ''}
                        style={{ width: '11px', height: '11px' }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <span>Less</span>
            <div className="w-3 h-3 bg-gray-700 rounded-sm" style={{ width: '11px', height: '11px' }} />
            <div className="w-3 h-3 bg-red-400 rounded-sm" style={{ width: '11px', height: '11px' }} />
            <div className="w-3 h-3 bg-green-300 rounded-sm" style={{ width: '11px', height: '11px' }} />
            <div className="w-3 h-3 bg-green-400 rounded-sm" style={{ width: '11px', height: '11px' }} />
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 p-4 bg-gray-800 rounded-lg">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-white">{stats.totalDays}</div>
            <div className="text-sm text-gray-400">Total entries</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-400">
              {stats.totalDays > 0 ? Math.round((stats.happyDays / stats.totalDays) * 100) : 0}%
            </div>
            <div className="text-sm text-gray-400">Happy days</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-400">
              {stats.totalDays > 0 ? Math.round((stats.normalDays / stats.totalDays) * 100) : 0}%
            </div>
            <div className="text-sm text-gray-400">Normal days</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-400">
              {stats.totalDays > 0 ? Math.round((stats.sadDays / stats.totalDays) * 100) : 0}%
            </div>
            <div className="text-sm text-gray-400">Sad days</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoodHistory;