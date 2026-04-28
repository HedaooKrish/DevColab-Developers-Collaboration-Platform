import Message from "../models/Message.js";
import { getProjectForMember } from "../utils/projectAccess.js";

export const getProjectMessages = async (req, res, next) => {
  try {
    await getProjectForMember(req.params.projectId, req.user._id);

    const messages = await Message.find({ project: req.params.projectId })
      .populate("sender", "name email")
      .sort({ createdAt: 1 })
      .limit(100);

    res.json(messages);
  } catch (error) {
    next(error);
  }
};
