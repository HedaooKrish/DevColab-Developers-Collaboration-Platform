import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import ChatPanel from "../components/ChatPanel";
import { apiRequest } from "../lib/api";

const ProjectChatPage = () => {
  const { project, socket, token, user, setError } = useOutletContext();
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        setError("");
        const data = await apiRequest(`/projects/${project._id}/messages`, { token });
        setMessages(data);
      } catch (requestError) {
        setError(requestError.message);
      }
    };

    loadMessages();
  }, [project._id, setError, token]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleMessage = (message) => {
      setMessages((prev) =>
        prev.some((entry) => entry._id === message._id) ? prev : [...prev, message]
      );
    };

    socket.on("message:new", handleMessage);

    return () => {
      socket.off("message:new", handleMessage);
    };
  }, [socket]);

  const handleSendMessage = (content) => {
    socket?.emit("message:send", { projectId: project._id, content });
  };

  return (
    <ChatPanel currentUserId={user?._id} messages={messages} onSend={handleSendMessage} />
  );
};

export default ProjectChatPage;
