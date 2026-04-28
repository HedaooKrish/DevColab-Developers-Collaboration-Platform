import { Router } from "express";
import { getProjectMessages } from "../controllers/messageController.js";
import {
  createProject,
  getProjectDetails,
  getProjects,
  joinProject,
  updateMemberRole,
  updateProject
} from "../controllers/projectController.js";
import { createTask } from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.route("/").get(getProjects).post(createProject);
router.post("/join", joinProject);
router.route("/:projectId").get(getProjectDetails).patch(updateProject);
router.patch("/:projectId/members/:memberId/role", updateMemberRole);
router.post("/:projectId/tasks", createTask);
router.get("/:projectId/messages", getProjectMessages);

export default router;
