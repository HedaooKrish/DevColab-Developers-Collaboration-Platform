import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Outlet, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { createSocket } from "../lib/socket";

const ProjectWorkspaceLayout = () => {
  const { projectId } = useParams();
  const { token, user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [socketState, setSocketState] = useState("Connecting...");
  const socketRef = useRef(null);

  const canManageProject = useMemo(
    () => ["owner", "admin"].includes(project?.currentUserRole),
    [project]
  );

  const loadProject = async () => {
    try {
      setError("");
      const data = await apiRequest(`/projects/${projectId}`, { token });
      setProject({
        ...data.project,
        currentUserRole: data.currentUserRole
      });
      setTasks(data.tasks);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    loadProject();
  }, [projectId, token]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const socket = createSocket(token);
    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketState("Live");
      socket.emit("project:join", { projectId });
    });

    socket.on("disconnect", () => setSocketState("Offline"));
    socket.on("project:error", (payload) => setError(payload.message));

    return () => {
      socketRef.current = null;
      socket.disconnect();
    };
  }, [projectId, token]);

  if (!project) {
    return <div className="screen-center">Loading project workspace...</div>;
  }

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <span className="eyebrow">Project Workspace</span>
          <h1>{project.name}</h1>
          <p className="muted">{project.description || "No project description yet."}</p>
        </div>

        <div className="hero-metadata">
          <span className="project-key">{project.key}</span>
          <span className="soft-badge">Invite code: {project.inviteCode}</span>
          <span className="soft-badge">Role: {project.currentUserRole}</span>
          <span className="soft-badge">Chat: {socketState}</span>
        </div>
      </section>

      {error ? <p className="error-text">{error}</p> : null}

      <nav className="workspace-nav">
        <NavLink end to={`/projects/${projectId}`} className="workspace-nav-link">
          Overview
        </NavLink>
        <NavLink to={`/projects/${projectId}/chat`} className="workspace-nav-link">
          Chat
        </NavLink>
        <NavLink to={`/projects/${projectId}/members`} className="workspace-nav-link">
          Members
        </NavLink>
      </nav>

      <Outlet
        context={{
          project,
          setProject,
          tasks,
          setTasks,
          canManageProject,
          loadProject,
          socket: socketRef.current,
          user,
          token,
          setError
        }}
      />
    </div>
  );
};

export default ProjectWorkspaceLayout;
