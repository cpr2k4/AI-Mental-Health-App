import React from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const MoodDistributionChart = ({ moodData }) => {
  return (
    <div className="mood-chart bg-white p-4 rounded shadow">
      <h2 className="text-xl font-semibold mb-2">Student Mood Distribution</h2>
      {moodData.labels.length > 0 ? (
        <Pie data={moodData} />
      ) : (
        <p>No mood data available.</p>
      )}
    </div>
  );
};

export default MoodDistributionChart;