const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// @route   GET /api/stats/heatmap
// @desc    Get heatmap data for current year
// @access  Private
router.get('/heatmap', async (req, res) => {
  try {
    const { year } = req.query;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(targetYear, 0, 1);
    const endDate = new Date(targetYear, 11, 31, 23, 59, 59);

    const progress = await Progress.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate }
    }).populate('subjectId', 'name color');

    // Group by date
    const heatmapData = {};
    
    progress.forEach(entry => {
      const dateKey = entry.date.toISOString().split('T')[0];
      
      if (!heatmapData[dateKey]) {
        heatmapData[dateKey] = [];
      }
      
      heatmapData[dateKey].push({
        subject: entry.subjectId.name,
        color: entry.subjectId.color,
        intensity: entry.intensity,
        notes: entry.notes
      });
    });

    res.json(heatmapData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching heatmap data', error: error.message });
  }
});

// @route   GET /api/stats/subject/:id
// @desc    Get statistics for specific subject
// @access  Private
router.get('/subject/:id', async (req, res) => {
  try {
    const progress = await Progress.find({
      userId: req.userId,
      subjectId: req.params.id
    }).sort({ date: 1 });

    const stats = {
      totalDays: progress.length,
      currentStreak: 0,
      longestStreak: 0,
      intensityBreakdown: {
        low: 0,
        medium: 0,
        high: 0
      }
    };

    // Calculate intensity breakdown
    progress.forEach(entry => {
      stats.intensityBreakdown[entry.intensity]++;
    });

    // Calculate streaks
    if (progress.length > 0) {
      let currentStreak = 1;
      let longestStreak = 1;
      let lastDate = new Date(progress[0].date);

      for (let i = 1; i < progress.length; i++) {
        const currentDate = new Date(progress[i].date);
        const dayDiff = Math.floor((currentDate - lastDate) / (1000 * 60 * 60 * 24));

        if (dayDiff === 1) {
          currentStreak++;
          longestStreak = Math.max(longestStreak, currentStreak);
        } else {
          currentStreak = 1;
        }

        lastDate = currentDate;
      }

      // Check if streak is still active
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const lastEntry = new Date(progress[progress.length - 1].date);
      lastEntry.setHours(0, 0, 0, 0);
      const daysSinceLastEntry = Math.floor((today - lastEntry) / (1000 * 60 * 60 * 24));

      if (daysSinceLastEntry <= 1) {
        stats.currentStreak = currentStreak;
      }

      stats.longestStreak = longestStreak;
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subject stats', error: error.message });
  }
});

// @route   GET /api/stats/overview
// @desc    Get overall statistics
// @access  Private
router.get('/overview', async (req, res) => {
  try {
    const totalProgress = await Progress.countDocuments({ userId: req.userId });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayProgress = await Progress.countDocuments({
      userId: req.userId,
      date: { $gte: today }
    });

    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    
    const weekProgress = await Progress.countDocuments({
      userId: req.userId,
      date: { $gte: thisWeekStart }
    });

    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    
    const monthProgress = await Progress.countDocuments({
      userId: req.userId,
      date: { $gte: thisMonthStart }
    });

    res.json({
      totalDays: totalProgress,
      today: todayProgress,
      thisWeek: weekProgress,
      thisMonth: monthProgress
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching overview stats', error: error.message });
  }
});

module.exports = router;