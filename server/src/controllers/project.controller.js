import Project from '../models/Project.js';
import Task from '../models/Task.js';

const projectAccessQuery = (userId) => ({
  $or: [{ owner: userId }, { members: userId }]
});

export const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find(projectAccessQuery(req.user._id))
      .populate('members', 'name email')
      .sort('-updatedAt');
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name is required' });

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [req.user._id]
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.name = req.body.name ?? project.name;
    project.description = req.body.description ?? project.description;
    await project.save();

    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: 'Project and related tasks deleted' });
  } catch (error) {
    next(error);
  }
};
