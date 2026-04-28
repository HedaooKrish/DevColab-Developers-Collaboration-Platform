import crypto from "crypto";
import Message from "../models/Message.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { assertProjectRole, getMemberRole, getProjectForMember } from "../utils/projectAccess.js";

const buildProjectKey = (name) =>
  name
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 5)
    .toUpperCase() || "PRJ";

const uniqueCode = () => crypto.randomBytes(3).toString("hex").toUpperCase();

export const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Project name is required." });
    }

    let key = buildProjectKey(name);

    while (await Project.findOne({ key })) {
      key = `${buildProjectKey(name)}${Math.floor(Math.random() * 90 + 10)}`;
    }

    let inviteCode = uniqueCode();

    while (await Project.findOne({ inviteCode })) {
      inviteCode = uniqueCode();
    }

    const project = await Project.create({
      name,
      description,
      key,
      inviteCode,
      owner: req.user._id,
      members: [{ user: req.user._id, role: "owner" }]
    });

    const populatedProject = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members.user", "name email");

    res.status(201).json(populatedProject);
  } catch (error) {
    next(error);
  }
};

export const joinProject = async (req, res, next) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode) {
      return res.status(400).json({ message: "Invite code is required." });
    }

    const project = await Project.findOne({ inviteCode: inviteCode.toUpperCase() });

    if (!project) {
      return res.status(404).json({ message: "Project not found for that invite code." });
    }

    const alreadyMember = project.members.some(
      (member) => member.user.toString() === req.user._id.toString()
    );

    if (!alreadyMember) {
      project.members.push({ user: req.user._id, role: "member" });
      await project.save();
    }

    const populatedProject = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members.user", "name email");

    res.json(populatedProject);
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ "members.user": req.user._id })
      .populate("owner", "name email")
      .populate("members.user", "name email")
      .sort({ updatedAt: -1 });

    res.json(projects);
  } catch (error) {
    next(error);
  }
};

export const getProjectDetails = async (req, res, next) => {
  try {
    const project = await getProjectForMember(req.params.projectId, req.user._id);

    const [tasks, messages] = await Promise.all([
      Task.find({ project: project._id })
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 }),
      Message.find({ project: project._id })
        .populate("sender", "name email")
        .sort({ createdAt: 1 })
        .limit(100)
    ]);

    res.json({
      project,
      currentUserRole: getMemberRole(project, req.user._id),
      tasks,
      messages
    });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await getProjectForMember(req.params.projectId, req.user._id);
    assertProjectRole(project, req.user._id, ["owner", "admin"]);

    const { name, description } = req.body;

    if (name) {
      project.name = name;
    }

    if (description !== undefined) {
      project.description = description;
    }

    await project.save();

    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const updateMemberRole = async (req, res, next) => {
  try {
    const project = await getProjectForMember(req.params.projectId, req.user._id);
    assertProjectRole(project, req.user._id, ["owner"]);

    const { role } = req.body;

    if (!["admin", "member"].includes(role)) {
      return res.status(400).json({ message: "Role must be admin or member." });
    }

    const targetMember = project.members.find(
      (member) => member.user._id.toString() === req.params.memberId
    );

    if (!targetMember) {
      return res.status(404).json({ message: "Member not found in this project." });
    }

    if (targetMember.role === "owner") {
      return res.status(400).json({ message: "The project owner role cannot be changed." });
    }

    targetMember.role = role;
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members.user", "name email");

    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};
