import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  parentEmail: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  moodHistory: [{
    mood: {
      type: String,
      enum: ['happy', 'sad', 'normal'],
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    resolved: { type: Boolean, default: false },
    resolvedAt: { type: Date }
  }],
   chatHistory: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' }

}, { timestamps: true });

export default mongoose.model('User', userSchema);