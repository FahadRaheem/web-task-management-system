const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

router.use(protect);

// Get all tasks for user
router.get('/', async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    const filter = { user: req.user._id };
    if (status && status !== 'all') filter.status = status;
    if (priority && priority !== 'all') filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: 'i' };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get stats
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user._id;
    const total = await Task.countDocuments({ user: userId });
    const completed = await Task.countDocuments({ user: userId, status: 'completed' });
    const inProgress = await Task.countDocuments({ user: userId, status: 'in-progress' });
    const todo = await Task.countDocuments({ user: userId, status: 'todo' });
    const now = new Date();
    const overdue = await Task.countDocuments({ user: userId, deadline: { $lt: now }, status: { $ne: 'completed' } });
    const upcoming = await Task.countDocuments({ user: userId, deadline: { $gte: now, $lte: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) }, status: { $ne: 'completed' } });
    res.json({ total, completed, inProgress, todo, overdue, upcoming });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create task
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, status, deadline, tags } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const task = await Task.create({ user: req.user._id, title, description, priority, status, deadline: deadline || null, tags: tags || [] });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const { title, description, priority, status, deadline, tags } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (deadline !== undefined) task.deadline = deadline || null;
    if (tags !== undefined) task.tags = tags;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
