import Task from '../models/Task.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const listTasks = asyncHandler(async (req, res) => {
  const { status, priority, search } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (priority && priority !== 'all') {
    filter.priority = priority;
  }

  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [tasks, allTasks] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).lean(),
    Task.find().select('status priority').lean(),
  ]);

  const stats = {
    total: allTasks.length,
    todo: allTasks.filter((t) => t.status === 'todo').length,
    inProgress: allTasks.filter((t) => t.status === 'in-progress').length,
    done: allTasks.filter((t) => t.status === 'done').length,
    highPriority: allTasks.filter((t) => t.priority === 'high' && t.status !== 'done').length,
  };

  res.json({ tasks, stats });
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.create({
    title,
    description: description || '',
    status: status || 'todo',
    priority: priority || 'medium',
    dueDate: dueDate ? new Date(dueDate) : null,
  });

  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const updates = {};
  const { title, description, status, priority, dueDate } = req.body;

  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;
  if (priority !== undefined) updates.priority = priority;
  if (dueDate !== undefined) updates.dueDate = dueDate ? new Date(dueDate) : null;

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const deleted = await Task.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new AppError('Task not found', 404);
  }

  res.json({ message: 'Task deleted', id: deleted._id });
});
