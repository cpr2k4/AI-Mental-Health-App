import mongoose from 'mongoose';


const studentSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  parentEmail: { type: String },
  historyTracker: [{
    date: { type: Date, default: Date.now },
    mood: { type: String, enum: ['happy', 'sad', 'normal', 'anxious', 'stressed'], required: true }, // Example moods
    // Add other relevant history tracking fields here
  }],

  // Add any other student-specific fields here
});

export default mongoose.model('Student', studentSchema);