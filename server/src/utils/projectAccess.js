import mongoose from "mongoose";
import Project from "../models/Project.js";

export const assertValidObjectId = (value, label) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    const error = new Error(`${label} is invalid.`);
    error.statusCode = 400;
    throw error;
  }
};

export const getProjectForMember = async (projectId, userId) => {
  assertValidObjectId(projectId, "Project ID");

  const project = await Project.findOne({
    _id: projectId,
    "members.user": userId
  })
    .populate("owner", "name email")
    .populate("members.user", "name email");

  if (!project) {
    const error = new Error("Project not found or access denied.");
    error.statusCode = 404;
    throw error;
  }

  return project;
};

export const getMemberRole = (project, userId) => {
  const member = project.members.find(
    ({ user }) => user._id.toString() === userId.toString()
  );

  return member?.role || null;
};

export const assertProjectRole = (project, userId, allowedRoles) => {
  const role = getMemberRole(project, userId);

  if (!allowedRoles.includes(role)) {
    const error = new Error("You do not have permission to perform this action.");
    error.statusCode = 403;
    throw error;
  }

  return role;
};
