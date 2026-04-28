import { Router } from "express";
import { getAssignedTasks, updateTask } from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/assigned", getAssignedTasks);
router.patch("/:taskId", updateTask);

export default router;
