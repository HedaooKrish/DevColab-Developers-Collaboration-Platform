import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

const emptyProjectForm = { name: "", description: "" };

const ProjectsPage = () => {
  const { token } = useAuth();
  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState(emptyProjectForm);
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/projects", { token });
      setProjects(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [token]);

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await apiRequest("/projects", {
        token,
        method: "POST",
        body: projectForm
      });
      setProjectForm(emptyProjectForm);
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleJoinProject = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await apiRequest("/projects/join", {
        token,
        method: "POST",
        body: { inviteCode }
      });
      setInviteCode("");
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <span className="eyebrow">Projects</span>
          <h1>Build workspaces that teams can actually move in.</h1>
          <p className="muted">
            Create a project, share the invite code, and collaborate through tasks and chat.
          </p>
        </div>
      </section>

      {error ? <p className="error-text">{error}</p> : null}

      <section className="content-grid">
        <form className="panel form-stack" onSubmit={handleCreateProject}>
          <div className="section-heading">
            <div>
              <h2>Create Project</h2>
              <p className="muted">Owners get full control and can assign team roles.</p>
            </div>
          </div>

          <label>
            Project name
            <input
              className="input-field"
              value={projectForm.name}
              onChange={(event) =>
                setProjectForm((prev) => ({ ...prev, name: event.target.value }))
              }
              required
            />
          </label>

          <label>
            Description
            <textarea
              className="input-field textarea-field"
              value={projectForm.description}
              onChange={(event) =>
                setProjectForm((prev) => ({ ...prev, description: event.target.value }))
              }
              rows={4}
            />
          </label>

          <button className="primary-button" type="submit">
            Create project
          </button>
        </form>

        <form className="panel form-stack" onSubmit={handleJoinProject}>
          <div className="section-heading">
            <div>
              <h2>Join with Code</h2>
              <p className="muted">Any developer can join a shared workspace with an invite code.</p>
            </div>
          </div>

          <label>
            Invite code
            <input
              className="input-field"
              value={inviteCode}
              onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
              placeholder="ABC123"
              required
            />
          </label>

          <button className="secondary-button" type="submit">
            Join project
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Your Workspace List</h2>
            <p className="muted">Projects you can open right now.</p>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading projects...</p>
        ) : (
          <div className="project-list">
            {projects.length ? (
              projects.map((project) => (
                <Link key={project._id} className="project-card" to={`/projects/${project._id}`}>
                  <div className="project-card-top">
                    <strong>{project.name}</strong>
                    <span className="project-key">{project.key}</span>
                  </div>
                  <p className="muted">{project.description || "No description yet."}</p>
                  <div className="project-card-footer">
                    <span className="small-text muted">Invite code: {project.inviteCode}</span>
                    <span className="small-text muted">{project.members.length} members</span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="muted">Create a project or join one to get started.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default ProjectsPage;
