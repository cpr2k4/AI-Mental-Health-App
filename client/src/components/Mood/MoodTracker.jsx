import { useState, useEffect } from 'react';
import axios from 'axios';
import MoodChat from './MoodChat';

const MoodTracker = () => {
  const [selectedMood, setSelectedMood] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [moodEntryId, setMoodEntryId] = useState(null);
  const [message, setMessage] = useState('');

  const handleMoodSelect = async (mood) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/api/mood/update',
        { mood },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSelectedMood(mood);
      if (mood === 'sad') {
        setShowChat(true);
        setMoodEntryId(response.data.moodEntryId);
      } else {
        setShowChat(false);
      }
    } catch (err) {
      console.error('Error updating mood:', err);
    }
  };

  const renderMoodMessage = () => {
    switch (selectedMood) {
      case 'happy':
        return (
          <div className="text-center mt-8 text-2xl text-green-600 font-bold">
            Great! Keep going! 🎉
          </div>
        );
      case 'normal':
        return (
          <div className="text-center mt-8 text-2xl text-blue-600 font-bold">
            Every day is a new opportunity! 🌟
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-8">
          How are you feeling today?
        </h2>
        
        <div className="grid grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => handleMoodSelect('happy')}
            className={`p-6 text-center rounded-lg shadow hover:shadow-lg transition-shadow ${selectedMood === 'happy' ? 'bg-green-500 text-white' : 'bg-white'}`}
          >
            <span className="text-4xl">😊</span>
            <p className="mt-2 font-medium">Happy</p>
          </button>
          
          <button
            onClick={() => handleMoodSelect('normal')}
            className={`p-6 text-center rounded-lg shadow hover:shadow-lg transition-shadow ${selectedMood === 'normal' ? 'bg-blue-500 text-white' : 'bg-white'}`}
          >
            <span className="text-4xl">😐</span>
            <p className="mt-2 font-medium">Normal</p>
          </button>
          
          <button
            onClick={() => handleMoodSelect('sad')}
            className={`p-6 text-center rounded-lg shadow hover:shadow-lg transition-shadow ${selectedMood === 'sad' ? 'bg-red-500 text-white' : 'bg-white'}`}
          >
            <span className="text-4xl">😢</span>
            <p className="mt-2 font-medium">Sad</p>
          </button>
        </div>

        {renderMoodMessage()}

        {showChat && (
          <MoodChat moodEntryId={moodEntryId} />
        )}
      </div>
    </div>
  );
};

export default MoodTracker;