import { useState } from 'react';
import axios from 'axios';

const MoodChat = ({ moodEntryId }) => {
  // Temporary solution - replace with your actual API key
  const GEMINI_API_KEY = "AIzaSyBzb4hNzY4-pqTHwOj98y9zfpiM-KvJ2Og";
  
  const [messages, setMessages] = useState([{
    text: "Hi there! I notice you're feeling sad. Would you like to talk about what's bothering you?",
    isAI: true
  }]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [feelingBetter, setFeelingBetter] = useState(false);

  // Gemini AI API integration - Using manual API key
  const getAIResponse = async (userMessage) => {
    try {
      // Use the manually defined API key
      const apiKey = GEMINI_API_KEY;
      
      // If no API key is provided, use fallback responses
      if (!apiKey || apiKey === "your_actual_api_key_here") {
        console.warn('Please replace "your_actual_api_key_here" with your actual Gemini API key.');
        throw new Error('No valid API key provided');
      }

      // Google Gemini API call with updated model
      const geminiResponse = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          contents: [{
            parts: [{
              text: `You are a supportive mental health assistant helping someone who is feeling sad. 
              The user said: "${userMessage}"
              
              Please respond with:
              - Give proper solution if possible then empathy
              - Empathy and understanding
              - Gentle follow-up questions to encourage them to share more
              - Supportive guidance without giving medical advice
              - Keep responses under 500 words
              - Be warm, caring, and conversational
              - Avoid being overly clinical or formal
              
              Remember: You are here to listen and provide emotional support and proper solution.`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 550,
          }
        }
      );
      
      return geminiResponse.data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error('Gemini API error:', error);
      
      // Fallback responses if API fails
      const supportiveResponses = [
        "I hear you, and I want you to know that your feelings are valid. Can you tell me more about what's been on your mind?",
        "It sounds like you're going through something difficult. Sometimes talking about it can help. What's been bothering you lately?",
        "I'm here to listen without judgment. What's making you feel this way today?",
        "Thank you for sharing with me. It takes courage to open up. Can you help me understand what's been weighing on you?",
        "I can sense you're struggling right now. Would you like to talk about what's been causing these feelings?",
        "Your feelings matter, and I'm glad you're reaching out. What would you like to share with me?",
        "I'm here for you. Sometimes it helps to talk through what we're experiencing. What's on your heart today?"
      ];
      
      return supportiveResponses[Math.floor(Math.random() * supportiveResponses.length)];
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSending) return;

    try {
      setIsSending(true);
      
      // Get token from localStorage safely
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      // Enhanced risk keywords detection
      const riskKeywords = [
        'suicide', 'kill myself', 'die', 'end it all', 'hurt myself', 
        'want to die', 'better off dead', 'take my life', 'end my life',
        'don\'t want to live', 'wish I was dead', 'self harm', 'cut myself'
      ];
      
      const containsRiskKeyword = riskKeywords.some(keyword => 
        inputMessage.toLowerCase().includes(keyword)
      );

      // Add user message to chat
      const userMessage = { text: inputMessage, isAI: false };
      setMessages(prev => [...prev, userMessage]);
      
      const currentMessage = inputMessage;
      setInputMessage('');

      // Get AI response from Gemini
      const aiResponse = await getAIResponse(currentMessage);

      // Send to backend for logging and risk detection
      try {
        await axios.post('http://localhost:3000/api/mood/chat',
          {
            message: currentMessage,
            aiResponse: aiResponse,
            moodEntryId,
            containsRiskKeyword
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (backendError) {
        console.error('Backend logging error:', backendError);
        // Continue with chat even if backend logging fails
      }

      // Add AI response to chat
      setMessages(prev => [...prev, { text: aiResponse, isAI: true }]);

      // If risk keyword detected, add immediate supportive message and alert
      if (containsRiskKeyword) {
        setTimeout(() => {
          setMessages(prev => [...prev, { 
            text: "I'm really concerned about you right now. Your life has value and meaning. Please reach out to someone who can help - a trusted adult, counselor, or crisis helpline. You don't have to go through this alone. 💙", 
            isAI: true 
          }]);
        }, 1500);

        setTimeout(() => {
          setMessages(prev => [...prev, { 
            text: "If you're in immediate danger, please call emergency services or a crisis helpline like 988 (Suicide & Crisis Lifeline). There are people who care about you and want to help.", 
            isAI: true 
          }]);
        }, 3000);
      }

    } catch (err) {
      console.error('Error sending message:', err);
      // Add fallback message on error
      setMessages(prev => [...prev, { 
        text: "I'm having trouble connecting right now, but I want you to know that I care about how you're feeling. Please don't hesitate to reach out to someone you trust if you need support.", 
        isAI: true 
      }]);
    } finally {
      setIsSending(false);
    }
  };

  const handleFeelingBetter = async () => {
    setFeelingBetter(true);
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    // Update mood entry status
    try {
      await axios.patch(`http://localhost:3000/api/mood/${moodEntryId}/resolve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error('Error updating mood entry:', err);
    }

    setMessages(prev => [...prev, {
      text: "I'm so glad you're feeling better! 🌟 Remember, it's completely normal to have ups and downs. You showed great strength by talking through your feelings. I'm here whenever you need support. Take care of yourself! 💙",
      isAI: true
    }]);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mt-8 max-w-4xl mx-auto">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Chat Support</h3>
        <p className="text-sm text-gray-600">I'm here to listen and support you.</p>
      </div>
      
      <div className="space-y-4 h-96 overflow-y-auto mb-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.isAI ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-xs md:max-w-md p-3 rounded-lg shadow-sm ${message.isAI
                ? 'bg-white text-gray-800 border border-gray-200'
                : 'bg-indigo-600 text-white'}`}
            >
              <p className="text-sm leading-relaxed">{message.text}</p>
              {message.isAI && (
                <div className="text-xs text-gray-500 mt-1">AI Assistant</div>
              )}
            </div>
          </div>
        ))}
        
        {isSending && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-800 p-3 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex space-x-1 items-center">
                <span className="text-xs text-gray-500 mr-2">AI is typing</span>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {!feelingBetter && (
        <form onSubmit={sendMessage} className="mt-4">
          <div className="flex space-x-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Share what's on your mind..."
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              disabled={isSending}
            />
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              disabled={isSending || !inputMessage.trim()}
            >
              {isSending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      )}

      {!feelingBetter && (
        <div className="mt-6 text-center">
          <button
            onClick={handleFeelingBetter}
            className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors font-medium"
          >
            I'm Feeling Better Now 😊
          </button>
        </div>
      )}

      {feelingBetter && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl mb-2">🌟</div>
              <p className="text-green-800 font-medium">
                Great to hear you're feeling better!
              </p>
              <p className="text-green-700 text-sm mt-1">
                Remember, I'm always here if you need to talk. 💚
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Crisis Resources */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs text-blue-800">
          <strong>Crisis Resources:</strong> If you're in crisis or having thoughts of self-harm, 
          please contact emergency services (911) or the 988 Suicide & Crisis Lifeline (call or text 988).
        </p>
      </div>
    </div>
  );
};

export default MoodChat;