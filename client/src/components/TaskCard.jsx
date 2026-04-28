const priorityClass = {
  low: "priority-low",
  medium: "priority-medium",
  high: "priority-high",
  critical: "priority-critical"
};

const statusLabel = {
  todo: "To do",
  in_progress: "In progress",
  completed: "Completed"
};

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));

const TaskCard = ({ task, canUpdateStatus, onStatusChange, showProject = false }) => (
  <article className="task-card">
    <div className="task-card-header">
      <div>
        <h3>{task.title}</h3>
        <p className="muted">{task.description || "No description provided."}</p>
      </div>
      <span className={`priority-chip ${priorityClass[task.priority]}`}>{task.priority}</span>
    </div>

    <div className="task-meta-grid">
      <span>Assignee: {task.assignedTo?.name}</span>
      <span>Deadline: {formatDate(task.deadline)}</span>
      {showProject ? <span>Project: {task.project?.name}</span> : null}
      <span>Created by: {task.createdBy?.name}</span>
    </div>

    <div className="task-status-row">
      <label className="small-text">
        Status
        <select
          className="select-field"
          value={task.status}
          onChange={(event) => onStatusChange(task._id, event.target.value)}
          disabled={!canUpdateStatus}
        >
          {Object.entries(statusLabel).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {!canUpdateStatus ? (
        <span className="muted small-text">Only the assigned user can update this task.</span>
      ) : null}
    </div>
  </article>
);

export default TaskCard;
