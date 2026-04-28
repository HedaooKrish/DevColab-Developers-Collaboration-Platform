import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import TaskCard from "../components/TaskCard";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

const DashboardPage = () => {
  const { token, user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [projectData, taskData] = await Promise.all([
          apiRequest("/projects", { token }),
          apiRequest("/tasks/assigned", { token })
        ]);
        setProjects(projectData);
        setTasks(taskData);
      } catch (requestError) {
        setError(requestError.message);
      }
    };

    loadDashboard();
  }, [token]);

  const completedTasks = tasks.filter((task) => task.status === "completed").length;

  const handleTaskStatusChange = async (taskId, status) => {
    setError("");

    try {
      const updatedTask = await apiRequest(`/tasks/${taskId}`, {
        token,
        method: "PATCH",
        body: { status }
      });
      setTasks((prev) => prev.map((task) => (task._id === taskId ? updatedTask : task)));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Hello, {user?.name}</h1>
          <p className="muted">
            Track your projects, assigned work, and delivery focus from one place.
          </p>
        </div>
      </section>

      {error ? <p className="error-text">{error}</p> : null}

      <section className="stats-grid">
        <StatCard label="Projects" value={projects.length} helper="Workspaces you belong to" />
        <StatCard label="Assigned tasks" value={tasks.length} helper="Tasks currently on your plate" />
        <StatCard label="Completed" value={completedTasks} helper="Tasks finished by you" />
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <h2>Your Projects</h2>
              <p className="muted">Jump back into any active workspace.</p>
            </div>
            <Link className="secondary-button" to="/projects">
              Manage projects
            </Link>
          </div>

          <div className="project-list">
            {projects.length ? (
              projects.map((project) => (
                <Link key={project._id} className="project-card" to={`/projects/${project._id}`}>
                  <div className="project-card-top">
                    <strong>{project.name}</strong>
                    <span className="project-key">{project.key}</span>
                  </div>
                  <p className="muted">{project.description || "No description yet."}</p>
                  <span className="small-text muted">{project.members.length} collaborators</span>
                </Link>
              ))
            ) : (
              <p className="muted">You have not joined any projects yet.</p>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading">
            <div>
              <h2>Your Tasks</h2>
              <p className="muted">Only you can update the status of tasks assigned to you.</p>
            </div>
          </div>

          <div className="task-list">
            {tasks.length ? (
              tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  showProject
                  canUpdateStatus={task.assignedTo?._id === user?._id}
                  onStatusChange={handleTaskStatusChange}
                />
              ))
            ) : (
              <p className="muted">No tasks assigned yet.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
