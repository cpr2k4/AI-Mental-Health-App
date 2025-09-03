import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MoodDistributionChart from './MoodDistributionChart';
import StudentList from './StudentList';

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [moodData, setMoodData] = useState({
    labels: [],
    datasets: [],
  });

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get('/api/students');
        if (Array.isArray(response.data)) {
          setStudents(response.data);
          processMoodData(response.data);
        } else {
          console.error('API response for students is not an array:', response.data);
          setStudents([]);
          processMoodData([]);
        }
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    };

    fetchStudents();
  }, []);

  const processMoodData = (students) => {
    const moodCounts = {};
    students.forEach(student => {
      student.historyTracker.forEach(entry => {
        const mood = entry.mood;
        moodCounts[mood] = (moodCounts[mood] || 0) + 1;
      });
    });

    const labels = Object.keys(moodCounts);
    const data = Object.values(moodCounts);
    const backgroundColors = [
      'rgba(75, 192, 192, 0.6)', // happy
      'rgba(255, 99, 132, 0.6)', // sad
      'rgba(54, 162, 235, 0.6)', // normal
      'rgba(255, 206, 86, 0.6)', // anxious
      'rgba(153, 102, 255, 0.6)', // stressed
    ];

    setMoodData({
      labels: labels,
      datasets: [
        {
          label: '# of Students',
          data: data,
          backgroundColor: backgroundColors.slice(0, labels.length),
          borderColor: backgroundColors.slice(0, labels.length).map(color => color.replace('0.6', '1')),
          borderWidth: 1,
        },
      ],
    });
  };

  return (
    <div className="admin-dashboard p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MoodDistributionChart moodData={moodData} />
        <StudentList students={students} />
      </div>
    </div>
  );
};

export default AdminDashboard;