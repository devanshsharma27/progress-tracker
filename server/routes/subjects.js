const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const Progress = require('../models/Progress');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// @route   GET /api/subjects
// @desc    Get all subjects for current user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const subjects = await Subject.find({ userId: req.userId }).sort({ createdAt: 1 });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects', error: error.message });
  }
});

// @route   POST /api/subjects
// @desc    Create new subject
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { name, color, description } = req.body;

    const subject = new Subject({
      userId: req.userId,
      name,
      color,
      description
    });

    await subject.save();
    res.status(201).json(subject);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You already have a subject with this name' });
    }
    res.status(500).json({ message: 'Error creating subject', error: error.message });
  }
});

// @route   PUT /api/subjects/:id
// @desc    Update subject
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { name, color, description } = req.body;

    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { name, color, description },
      { new: true, runValidators: true }
    );

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    res.json(subject);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You already have a subject with this name' });
    }
    res.status(500).json({ message: 'Error updating subject', error: error.message });
  }
});

// @route   DELETE /api/subjects/:id
// @desc    Delete subject and all its progress
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const subject = await Subject.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Delete all progress entries for this subject
    await Progress.deleteMany({ subjectId: req.params.id });

    res.json({ message: 'Subject and related progress deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting subject', error: error.message });
  }
});

module.exports = router;