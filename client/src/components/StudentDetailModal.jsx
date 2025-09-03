import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StudentDetailModal = ({ studentId, onClose }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudentDetails = async () => {
      try {
        const response = await axios.get(`/api/students/${studentId}`);
        setStudent(response.data);
      } catch (err) {
        setError('Failed to fetch student details.');
        console.error('Error fetching student details:', err);
      }
      setLoading(false);
    };

    if (studentId) {
      fetchStudentDetails();
    }
  }, [studentId]);

  if (!studentId) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full" onClick={onClose}>
      <div className="relative top-20 mx-auto p-5 border w-3/4 md:w-1/2 shadow-lg rounded-md bg-white" onClick={e => e.stopPropagation()}>
        <div className="mt-3 text-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Student Details</h3>
          <div className="mt-2 px-7 py-3">
            {loading ? (
              <p>Loading...</p>
            ) : error ? (
              <p className="text-red-500">{error}</p>
            ) : student ? (
              <div className="text-left">
                <p className="font-semibold">Email: {student.email}</p>
                <p>Parent Email: {student.parentEmail || 'N/A'}</p>
                <h4 className="font-semibold mt-4">Mood History:</h4>
                {student.historyTracker && student.historyTracker.length > 0 ? (
                  <ul className="list-disc list-inside">
                    {student.historyTracker.map((entry, index) => (
                      <li key={index}>Mood: {entry.mood}, Date: {new Date(entry.date).toLocaleDateString()}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No mood history available.</p>
                )}
                <h4 className="font-semibold mt-4">Chat History:</h4>
                {/* Assuming chatHistory is an array of messages directly on the student object for now */}
                {/* This will need to be updated to fetch from the Chat model if chatHistory is a ref */}
                {student.chatHistory && student.chatHistory.length > 0 ? (
                  <ul className="list-disc list-inside">
                    {student.chatHistory.map((chat, index) => (
                      <li key={index}>[{new Date(chat.timestamp).toLocaleTimeString()}] {chat.sender}: {chat.message}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No chat history available.</p>
                )}
              </div>
            ) : (
              <p>No student data found.</p>
            )}
          </div>
          <div className="items-center px-4 py-3">
            <button
              id="ok-btn"
              className="px-4 py-2 bg-blue-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailModal;