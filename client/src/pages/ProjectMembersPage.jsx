import { useOutletContext } from "react-router-dom";
import { apiRequest } from "../lib/api";

const ProjectMembersPage = () => {
  const { project, setProject, token, setError } = useOutletContext();

  const handleRoleChange = async (memberId, role) => {
    setError("");

    try {
      const updatedProject = await apiRequest(`/projects/${project._id}/members/${memberId}/role`, {
        token,
        method: "PATCH",
        body: { role }
      });
      setProject((prev) => ({ ...prev, ...updatedProject }));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Team Members</h2>
          <p className="muted">Use this page when you want to review the team or change roles.</p>
        </div>
      </div>

      <div className="member-list">
        {project.members.map((member) => (
          <article className="member-row" key={member.user._id}>
            <div>
              <strong>{member.user.name}</strong>
              <p className="muted small-text">{member.user.email}</p>
            </div>

            {project.currentUserRole === "owner" && member.role !== "owner" ? (
              <select
                className="select-field member-role-select"
                value={member.role}
                onChange={(event) => handleRoleChange(member.user._id, event.target.value)}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            ) : (
              <span className="soft-badge">{member.role}</span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
};

export default ProjectMembersPage;
