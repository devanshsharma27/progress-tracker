const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// @route   GET /api/progress
// @desc    Get all progress (with optional filters)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { subjectId, startDate, endDate } = req.query;
    
    const filter = { userId: req.userId };
    
    if (subjectId) {
      filter.subjectId = subjectId;
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const progress = await Progress.find(filter)
      .populate('subjectId', 'name color')
      .sort({ date: -1 });

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching progress', error: error.message });
  }
});

// @route   GET /api/progress/:date
// @desc    Get progress for specific date
// @access  Private
router.get('/:date', async (req, res) => {
  try {
    const date = new Date(req.params.date);
    date.setHours(0, 0, 0, 0);

    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);

    const progress = await Progress.find({
      userId: req.userId,
      date: { $gte: date, $lt: nextDay }
    }).populate('subjectId', 'name color');

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching progress', error: error.message });
  }
});

// @route   POST /api/progress
// @desc    Create progress entry
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { subjectId, date, intensity, notes } = req.body;

    // Verify subject belongs to user
    const subject = await Subject.findOne({ _id: subjectId, userId: req.userId });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Normalize date to midnight
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    const progress = new Progress({
      userId: req.userId,
      subjectId,
      date: normalizedDate,
      intensity,
      notes
    });

    await progress.save();
    await progress.populate('subjectId', 'name color');

    res.status(201).json(progress);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Progress already logged for this subject on this date' });
    }
    res.status(500).json({ message: 'Error creating progress', error: error.message });
  }
});

// @route   PUT /api/progress/:id
// @desc    Update progress entry
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { intensity, notes } = req.body;

    const progress = await Progress.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { intensity, notes },
      { new: true, runValidators: true }
    ).populate('subjectId', 'name color');

    if (!progress) {
      return res.status(404).json({ message: 'Progress entry not found' });
    }

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Error updating progress', error: error.message });
  }
});

// @route   DELETE /api/progress/:id
// @desc    Delete progress entry
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const progress = await Progress.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!progress) {
      return res.status(404).json({ message: 'Progress entry not found' });
    }

    res.json({ message: 'Progress entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting progress', error: error.message });
  }
});

module.exports = router;