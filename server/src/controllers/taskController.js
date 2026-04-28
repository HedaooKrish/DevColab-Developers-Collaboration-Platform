import Task from "../models/Task.js";
import { assertProjectRole, getProjectForMember } from "../utils/projectAccess.js";

const populateTask = (query) =>
  query.populate("assignedTo", "name email").populate("createdBy", "name email");

export const createTask = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, deadline, assignedTo } = req.body;
    const project = await getProjectForMember(projectId, req.user._id);

    assertProjectRole(project, req.user._id, ["owner", "admin"]);

    const isAssigneeMember = project.members.some(
      (member) => member.user._id.toString() === assignedTo
    );

    if (!title || !assignedTo || !deadline) {
      return res
        .status(400)
        .json({ message: "Title, assignee, and deadline are required." });
    }

    if (!isAssigneeMember) {
      return res.status(400).json({ message: "Assignee must be part of the project." });
    }

    const task = await Task.create({
      project: projectId,
      title,
      description,
      priority,
      deadline,
      assignedTo,
      createdBy: req.user._id
    });

    const populatedTask = await populateTask(Task.findById(task._id));
    req.app.get("io").to(`project:${projectId}`).emit("task:new", populatedTask);

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await populateTask(Task.findById(req.params.taskId).populate("project"));

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    const project = await getProjectForMember(task.project._id, req.user._id);
    const isAssignee = task.assignedTo._id.toString() === req.user._id.toString();
    const canManageTask = ["owner", "admin"].includes(
      project.members.find((member) => member.user._id.toString() === req.user._id.toString())?.role
    );

    const { title, description, priority, deadline, assignedTo, status } = req.body;

    if (status !== undefined && !isAssignee) {
      return res
        .status(403)
        .json({ message: "Only the assigned user can update task status." });
    }

    if ((title || description !== undefined || priority || deadline || assignedTo) && !canManageTask) {
      return res.status(403).json({ message: "Only owners or admins can edit task details." });
    }

    if (assignedTo) {
      const isAssigneeMember = project.members.some(
        (member) => member.user._id.toString() === assignedTo
      );

      if (!isAssigneeMember) {
        return res.status(400).json({ message: "Assignee must belong to the project." });
      }

      task.assignedTo = assignedTo;
    }

    if (title) {
      task.title = title;
    }

    if (description !== undefined) {
      task.description = description;
    }

    if (priority) {
      task.priority = priority;
    }

    if (deadline) {
      task.deadline = deadline;
    }

    if (status) {
      task.status = status;
      task.completedAt = status === "completed" ? new Date() : null;
    }

    await task.save();
    const updatedTask = await populateTask(Task.findById(task._id));
    req.app.get("io").to(`project:${project._id}`).emit("task:updated", updatedTask);

    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

export const getAssignedTasks = async (req, res, next) => {
  try {
    const tasks = await populateTask(
      Task.find({ assignedTo: req.user._id }).populate("project", "name key")
    ).sort({ deadline: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};
