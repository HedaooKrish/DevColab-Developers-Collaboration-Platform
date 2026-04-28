import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import Message from "../models/Message.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

const roomName = (projectId) => `project:${projectId}`;

export const registerSocketHandlers = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required."));
      }

      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.userId).select("name email");

      if (!user) {
        return next(new Error("User not found."));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    socket.on("project:join", async ({ projectId }) => {
      try {
        const project = await Project.findOne({
          _id: projectId,
          "members.user": socket.user._id
        });

        if (!project) {
          socket.emit("project:error", { message: "Unable to join chat for this project." });
          return;
        }

        socket.join(roomName(projectId));
      } catch (error) {
        socket.emit("project:error", { message: "Unable to join the project room." });
      }
    });

    socket.on("message:send", async ({ projectId, content }) => {
      try {
        if (!content?.trim()) {
          return;
        }

        const project = await Project.findOne({
          _id: projectId,
          "members.user": socket.user._id
        });

        if (!project) {
          socket.emit("project:error", { message: "You are not a member of this project." });
          return;
        }

        const message = await Message.create({
          project: projectId,
          sender: socket.user._id,
          content: content.trim()
        });

        const populatedMessage = await Message.findById(message._id).populate(
          "sender",
          "name email"
        );

        io.to(roomName(projectId)).emit("message:new", populatedMessage);
      } catch (error) {
        socket.emit("project:error", { message: "Unable to send message right now." });
      }
    });
  });
};
