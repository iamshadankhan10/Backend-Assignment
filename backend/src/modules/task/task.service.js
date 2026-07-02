const Task = require('./task.model');

const createTask = async (taskData, userId) => {
  const task = await Task.create({
    ...taskData,
    createdBy: userId,
  });
  return task;
};

const getTasks = async (filters = {}, options = {}, user) => {
  const { status, priority, search } = filters;
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const skip = (page - 1) * limit;

  // Build query
  const query = {};

  // Enforce RBAC: Standard user can only access their own tasks. Admin can view all.
  if (user.role !== 'admin') {
    query.createdBy = user._id;
  } else if (filters.createdBy) {
    // Admin can filter by user
    query.createdBy = filters.createdBy;
  }

  // Apply filters
  if (status) {
    query.status = status;
  }
  if (priority) {
    query.priority = priority;
  }
  if (search) {
    // Case-insensitive search on title or description
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Execute queries
  const tasks = await Task.find(query)
    .populate('createdBy', 'username email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Task.countDocuments(query);

  return {
    tasks,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const getTaskById = async (taskId, user) => {
  const task = await Task.findById(taskId).populate('createdBy', 'username email');

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  // Enforce RBAC: Non-admin can only access their own tasks
  if (user.role !== 'admin' && task.createdBy._id.toString() !== user._id.toString()) {
    const error = new Error('Not authorized to access this task');
    error.statusCode = 403;
    throw error;
  }

  return task;
};

const updateTask = async (taskId, updateData, user) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  // Enforce RBAC: Non-admin can only update their own tasks
  if (user.role !== 'admin' && task.createdBy.toString() !== user._id.toString()) {
    const error = new Error('Not authorized to update this task');
    error.statusCode = 403;
    throw error;
  }

  // Update fields
  const allowedUpdates = ['title', 'description', 'status', 'priority', 'dueDate'];
  allowedUpdates.forEach((field) => {
    if (updateData[field] !== undefined) {
      task[field] = updateData[field];
    }
  });

  const updatedTask = await task.save();
  return updatedTask.populate('createdBy', 'username email');
};

const deleteTask = async (taskId, user) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  // Enforce RBAC: Non-admin can only delete their own tasks
  if (user.role !== 'admin' && task.createdBy.toString() !== user._id.toString()) {
    const error = new Error('Not authorized to delete this task');
    error.statusCode = 403;
    throw error;
  }

  await task.deleteOne();
  return task;
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
