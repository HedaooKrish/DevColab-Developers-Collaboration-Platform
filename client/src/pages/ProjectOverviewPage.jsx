import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import TaskCard from "../components/TaskCard";
import { apiRequest } from "../lib/api";

const emptyTaskForm = {
  title: "",
  description: "",
  priority: "medium",
  deadline: "",
  assignedTo: ""
};

const ProjectOverviewPage = () => {
  const {
    project,
    setProject,
    tasks,
    setTasks,
    canManageProject,
    socket,
    user,
    token,
    setError
  } = useOutletContext();
  const [projectForm, setProjectForm] = useState({ name: "", description: "" });
  const [taskForm, setTaskForm] = useState(emptyTaskForm);

  useEffect(() => {
    setProjectForm({
      name: project.name,
      description: project.description || ""
    });
    setTaskForm((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo || project.members[0]?.user?._id || ""
    }));
  }, [project]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleTaskCreated = (task) => {
      setTasks((prev) => [task, ...prev.filter((entry) => entry._id !== task._id)]);
    };

    const handleTaskUpdated = (task) => {
      setTasks((prev) => prev.map((entry) => (entry._id === task._id ? task : entry)));
    };

    socket.on("task:new", handleTaskCreated);
    socket.on("task:updated", handleTaskUpdated);

    return () => {
      socket.off("task:new", handleTaskCreated);
      socket.off("task:updated", handleTaskUpdated);
    };
  }, [setTasks, socket]);

  const handleProjectUpdate = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const updatedProject = await apiRequest(`/projects/${project._id}`, {
        token,
        method: "PATCH",
        body: projectForm
      });
      setProject((prev) => ({ ...prev, ...updatedProject }));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const newTask = await apiRequest(`/projects/${project._id}/tasks`, {
        token,
        method: "POST",
        body: taskForm
      });
      setTasks((prev) => [newTask, ...prev.filter((task) => task._id !== newTask._id)]);
      setTaskForm({
        ...emptyTaskForm,
        assignedTo: project.members[0]?.user?._id || ""
      });
    } catch (requestError) {
      setError(requestError.message);
    }
  };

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
      <section className="overview-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <h2>Project Details</h2>
              <p className="muted">Keep the workspace summary up to date.</p>
            </div>
          </div>

          <form className="form-stack" onSubmit={handleProjectUpdate}>
            <label>
              Project name
              <input
                className="input-field"
                value={projectForm.name}
                onChange={(event) =>
                  setProjectForm((prev) => ({ ...prev, name: event.target.value }))
                }
                disabled={!canManageProject}
              />
            </label>

            <label>
              Description
              <textarea
                className="input-field textarea-field"
                rows={5}
                value={projectForm.description}
                onChange={(event) =>
                  setProjectForm((prev) => ({ ...prev, description: event.target.value }))
                }
                disabled={!canManageProject}
              />
            </label>

            <button className="secondary-button" type="submit" disabled={!canManageProject}>
              Save project details
            </button>
          </form>
        </div>

        <div className="panel">
          <div className="section-heading">
            <div>
              <h2>Create Task</h2>
              <p className="muted">Owners and admins can assign work from here.</p>
            </div>
          </div>

          <form className="form-stack" onSubmit={handleCreateTask}>
            <label>
              Task name
              <input
                className="input-field"
                value={taskForm.title}
                onChange={(event) =>
                  setTaskForm((prev) => ({ ...prev, title: event.target.value }))
                }
                disabled={!canManageProject}
                required
              />
            </label>

            <label>
              Task description
              <textarea
                className="input-field textarea-field"
                rows={5}
                value={taskForm.description}
                onChange={(event) =>
                  setTaskForm((prev) => ({ ...prev, description: event.target.value }))
                }
                disabled={!canManageProject}
              />
            </label>

            <div className="form-inline">
              <label>
                Priority
                <select
                  className="select-field"
                  value={taskForm.priority}
                  onChange={(event) =>
                    setTaskForm((prev) => ({ ...prev, priority: event.target.value }))
                  }
                  disabled={!canManageProject}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </label>

              <label>
                Deadline
                <input
                  className="input-field"
                  type="date"
                  value={taskForm.deadline}
                  onChange={(event) =>
                    setTaskForm((prev) => ({ ...prev, deadline: event.target.value }))
                  }
                  disabled={!canManageProject}
                  required
                />
              </label>
            </div>

            <label>
              Assign to
              <select
                className="select-field"
                value={taskForm.assignedTo}
                onChange={(event) =>
                  setTaskForm((prev) => ({ ...prev, assignedTo: event.target.value }))
                }
                disabled={!canManageProject}
                required
              >
                {project.members.map((member) => (
                  <option key={member.user._id} value={member.user._id}>
                    {member.user.name} ({member.role})
                  </option>
                ))}
              </select>
            </label>

            <button className="primary-button" type="submit" disabled={!canManageProject}>
              Create task
            </button>
          </form>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Project Tasks</h2>
            <p className="muted">The assigned user is the only one who can update task status.</p>
          </div>
        </div>

        <div className="task-list">
          {tasks.length ? (
            tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                canUpdateStatus={task.assignedTo?._id === user?._id}
                onStatusChange={handleTaskStatusChange}
              />
            ))
          ) : (
            <p className="muted">No tasks created yet.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default ProjectOverviewPage;
