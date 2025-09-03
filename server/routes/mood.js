import { Router } from 'express';
import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import Chat from '../models/Chat.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Initialize Google AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_KEY);

// Configure nodemailer - FIXED: createTransport (not createTransporter)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Update mood
router.post('/update', verifyToken, async (req, res) => {
  try {
    const { mood } = req.body;
    
    if (!mood) {
      return res.status(400).json({ message: 'Mood is required' });
    }

    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Initialize moodHistory if it doesn't exist
    if (!user.moodHistory) {
      user.moodHistory = [];
    }

    const moodEntry = {
      mood,
      date: new Date(),
      resolved: false
    };

    user.moodHistory.push(moodEntry);
    await user.save();

    // Get the created mood entry ID
    const savedMoodEntry = user.moodHistory[user.moodHistory.length - 1];

    // Check for sad mood frequency (only if mood is sad)
    if (mood === 'sad') {
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const sadMoodsThisWeek = user.moodHistory.filter(
        entry => entry.mood === 'sad' && entry.date > oneWeekAgo
      ).length;

      if (sadMoodsThisWeek >= 3) {
        // Send email to parent
        try {
          await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.parentEmail,
            subject: 'Mental Health Alert - Weekly Check-in',
            html: `
              <h3>Mental Health Alert</h3>
              <p>Dear Parent/Guardian,</p>
              <p>Your child <strong>${user.username}</strong> has reported feeling sad <strong>${sadMoodsThisWeek} times</strong> this week.</p>
              <p>We recommend having a gentle conversation with them and considering professional support if needed.</p>
              <p>Please check on their wellbeing.</p>
              <br>
              <p>Best regards,<br>Mental Health Tracker App</p>
            `
          });
          console.log('Weekly mood alert email sent successfully');
        } catch (emailError) {
          console.error('Failed to send weekly alert email:', emailError);
        }
      }
    }

    res.json({ 
      message: 'Mood updated successfully', 
      moodEntryId: savedMoodEntry._id,
      mood: mood,
      sadMoodsThisWeek: mood === 'sad' ? user.moodHistory.filter(
        entry => entry.mood === 'sad' && entry.date > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      ).length : 0
    });

  } catch (err) {
    console.error('Mood update error:', err);
    res.status(500).json({ message: 'Internal server error: ' + err.message });
  }
});

// AI Chat
router.post('/chat', verifyToken, async (req, res) => {
  try {
    const { message, moodEntryId, containsRiskKeyword } = req.body;
    
    if (!message || !moodEntryId) {
      return res.status(400).json({ message: 'Message and moodEntryId are required' });
    }

    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const moodEntry = user.moodHistory.id(moodEntryId);

    if (!moodEntry) {
      return res.status(404).json({ message: 'Mood entry not found' });
    }

    // Enhanced risk keywords detection
    const riskKeywords = [
      'suicide', 'kill myself', 'die', 'end it all', 'hurt myself', 
      'want to die', 'better off dead', 'take my life', 'end my life',
      'don\'t want to live', 'wish I was dead', 'self harm', 'cut myself'
    ];

    const messageContainsRisk = riskKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    ) || containsRiskKeyword;

    // Send urgent email if risk keywords detected
    if (messageContainsRisk) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: user.parentEmail,
          subject: '🚨 URGENT: Mental Health Alert',
          html: `
            <h2 style="color: #dc2626;">🚨 URGENT MENTAL HEALTH ALERT</h2>
            <p>Dear Parent/Guardian,</p>
            <p><strong>IMMEDIATE ATTENTION REQUIRED:</strong></p>
            <p>Your child <strong>${user.username}</strong> has expressed concerning thoughts during their mental health chat session.</p>
            <p><strong>Please check on them IMMEDIATELY.</strong></p>
            <p>Consider:</p>
            <ul>
              <li>Having an immediate conversation with them</li>
              <li>Contacting a mental health professional</li>
              <li>Calling a crisis helpline if needed: 988 (Suicide & Crisis Lifeline)</li>
            </ul>
            <p>Time of alert: ${new Date().toLocaleString()}</p>
            <br>
            <p><em>This is an automated alert from Mental Health Tracker App</em></p>
          `
        });
        console.log('Urgent risk alert email sent successfully');
      } catch (emailError) {
        console.error('Failed to send urgent alert email:', emailError);
      }
    }

    // Get AI response
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `You are a supportive mental health assistant helping someone who is feeling sad. 
      The user said: "${message}"
      
      Please respond with:
      - Empathy and understanding
      - Gentle follow-up questions to encourage them to share more
      - Supportive guidance without giving medical advice
      - Keep responses under 80 words
      - Be warm, caring, and conversational
      - Avoid being overly clinical or formal
      
      Remember: You are here to listen and provide emotional support.`;

      const result = await model.generateContent(prompt);
      const aiResponse = result.response.text();

      // Save chat history to the Chat model
      const chat = await Chat.findById(user.chatHistory);
      if (!chat) {
        return res.status(404).json({ message: 'Chat history not found' });
      }

      chat.messages.push({ 
        message,
        sender: user.username, 
        timestamp: new Date() 
      });
      chat.messages.push({ 
        message: aiResponse,
        sender: 'AI', 
        timestamp: new Date() 
      });
      await chat.save();

      // Mark if contains risk keywords
      if (messageContainsRisk) {
        moodEntry.containsRiskKeywords = true;
      }

      await user.save();

      res.json({ 
        response: aiResponse,
        riskDetected: messageContainsRisk
      });

    } catch (aiError) {
      console.error('AI response error:', aiError);
      
      // Fallback response if AI fails
      const fallbackResponses = [
        "I hear you, and I want you to know that your feelings are valid. Can you tell me more about what's been on your mind?",
        "It sounds like you're going through something difficult. Sometimes talking about it can help. What's been bothering you lately?",
        "I'm here to listen without judgment. What's making you feel this way today?"
      ];
      
      const fallbackResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];

      // Save fallback chat history to the Chat model
      const chat = await Chat.findById(user.chatHistory);
      if (!chat) {
        return res.status(404).json({ message: 'Chat history not found' });
      }

      chat.messages.push({ 
        message,
        sender: user.username, 
        timestamp: new Date() 
      });
      chat.messages.push({ 
        message: fallbackResponse,
        sender: 'AI', 
        timestamp: new Date() 
      });
      await chat.save();

      if (messageContainsRisk) {
        moodEntry.containsRiskKeywords = true;
      }

      await user.save();

      res.json({ 
        response: fallbackResponse,
        riskDetected: messageContainsRisk,
        aiError: true
      });
    }

  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ message: 'Internal server error: ' + err.message });
  }
});

// Resolve mood entry (when user feels better)
router.patch('/:moodEntryId/resolve', verifyToken, async (req, res) => {
  try {
    const { moodEntryId } = req.params;
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const moodEntry = user.moodHistory.id(moodEntryId);

    if (!moodEntry) {
      return res.status(404).json({ message: 'Mood entry not found' });
    }

    moodEntry.resolved = true;
    moodEntry.resolvedAt = new Date();
    await user.save();

    res.json({ message: 'Mood entry resolved successfully' });

  } catch (err) {
    console.error('Resolve mood error:', err);
    res.status(500).json({ message: 'Internal server error: ' + err.message });
  }
});

// Get mood history
router.get('/history', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Sort mood history by date (newest first)
    const sortedHistory = user.moodHistory.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(sortedHistory);
  } catch (err) {
    console.error('Get history error:', err);
    res.status(500).json({ message: 'Internal server error: ' + err.message });
  }
});

// Get mood statistics
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const weeklyStats = {
      happy: user.moodHistory.filter(entry => entry.mood === 'happy' && entry.date > oneWeekAgo).length,
      normal: user.moodHistory.filter(entry => entry.mood === 'normal' && entry.date > oneWeekAgo).length,
      sad: user.moodHistory.filter(entry => entry.mood === 'sad' && entry.date > oneWeekAgo).length
    };

    const monthlyStats = {
      happy: user.moodHistory.filter(entry => entry.mood === 'happy' && entry.date > oneMonthAgo).length,
      normal: user.moodHistory.filter(entry => entry.mood === 'normal' && entry.date > oneMonthAgo).length,
      sad: user.moodHistory.filter(entry => entry.mood === 'sad' && entry.date > oneMonthAgo).length
    };

    res.json({
      weekly: weeklyStats,
      monthly: monthlyStats,
      total: user.moodHistory.length
    });

  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ message: 'Internal server error: ' + err.message });
  }
});

export default router;