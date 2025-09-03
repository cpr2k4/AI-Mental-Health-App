import express from 'express';
import Student from '../models/Student.js';

const router = express.Router();

// Create a new student
router.post('/', async (req, res) => {
  try {
    const { email, parentEmail } = req.body;
    const newStudent = new Student({ email, parentEmail });
    await newStudent.save();
    res.status(201).json(newStudent);
  } catch (err) {
    console.error('Error creating student:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find({});
    res.json(students);
  } catch (err) {
    console.error('Error fetching students:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get student by ID
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    console.error('Error fetching student by ID:', err);
    res.status(500).json({ message: 'Internal server error: ' + err.message });
  }
});

// Update student by ID
router.put('/:id', async (req, res) => {
  try {
    const { email, parentEmail } = req.body;
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { email, parentEmail },
      { new: true }
    );
    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(updatedStudent);
  } catch (err) {
    console.error('Error updating student:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete student by ID
router.delete('/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    console.error('Error deleting student:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Add mood to student's history tracker
router.post('/:id/mood', async (req, res) => {
  try {
    const { mood } = req.body;
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.historyTracker.push({ mood, date: new Date() });
    await student.save();
    res.status(200).json({ message: 'Mood added to student history' });
  } catch (err) {
    console.error('Error adding mood to student:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get student by email
router.get('/email/:email', async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.params.email });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    console.error('Error fetching student by email:', err);
    res.status(500).json({ message: 'Internal server error: ' + err.message });
  }
});

// Add a chat message to a student's chat history
router.post('/:id/chat', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).send();
    }
    student.chatHistory.push(req.body);
    await student.save();
    res.status(200).send(student);
  } catch (error) {
    res.status(400).send(error);
  }
});

export default router;
