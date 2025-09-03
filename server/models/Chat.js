import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  sender: { type: String, enum: ['user', 'ai'], required: true },
});

const chatSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [chatMessageSchema],
});

export default mongoose.model('Chat', chatSchema);