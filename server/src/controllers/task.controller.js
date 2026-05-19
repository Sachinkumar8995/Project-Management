import Project from '../models/Project.js';
import Task from '../models/Task.js';

const canAccessProject = async (projectId, userId) => {
  return Project.findOne({ _id: projectId, $or: [{ owner: userId }, { members: userId }] });
};

export const getTasks = async (req, res, next) => {
  try {
    const projectIds = await Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] }).distinct('_id');
    const filter = req.query.project ? { project: req.query.project } : { project: { $in: projectIds } };

    if (req.query.project && !projectIds.some((id) => id.toString() === req.query.project)) {
      return res.status(403).json({ message: 'Project access denied' });
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name')
      .populate('assignee', 'name email')
      .sort('-updatedAt');
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, project, assignee } = req.body;
    if (!title || !project) return res.status(400).json({ message: 'Title and project are required' });

    const hasProjectAccess = await canAccessProject(project, req.user._id);
    if (!hasProjectAccess) return res.status(403).json({ message: 'Project access denied' });

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      project,
      assignee,
      createdBy: req.user._id
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const hasProjectAccess = await canAccessProject(task.project, req.user._id);
    if (!hasProjectAccess) return res.status(403).json({ message: 'Project access denied' });

    ['title', 'description', 'status', 'priority', 'dueDate', 'assignee'].forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    await task.save();
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const hasProjectAccess = await canAccessProject(task.project, req.user._id);
    if (!hasProjectAccess) return res.status(403).json({ message: 'Project access denied' });

    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};
