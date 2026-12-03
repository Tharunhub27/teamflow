import { useEffect, useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, CheckSquare, X } from "lucide-react";
import api from "../services/api";
import "./Tasks.css";

interface Project {
  id: number;
  name: string;
  description: string | null;
  team_id: number;
  created_at: string;
}

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "completed";
  project_id: number;
  assigned_to: number | null;
  created_at: string;
}

const statusLabels: Record<Task["status"], string> = {
  todo: "To do",
  in_progress: "In progress",
  completed: "Completed",
};

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [status, setStatus] = useState<Task["status"]>("todo");
  const [filter, setFilter] = useState("all");
  const [saving, setSaving] = useState(false);

  async function loadData() {
    try {
      setError("");
      const [taskResponse, projectResponse] = await Promise.all([
        api.get("/tasks"),
        api.get("/projects"),
      ]);
      setTasks(taskResponse.data);
      setProjects(projectResponse.data);
    } catch {
      setError("Unable to load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreateModal() {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setProjectId(projects[0] ? String(projects[0].id) : "");
    setStatus("todo");
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || "");
    setProjectId(String(task.project_id));
    setStatus(task.status);
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (title.trim().length < 2) {
      setError("Task title must contain at least 2 characters.");
      return;
    }

    if (!editingTask && !projectId) {
      setError("Please select a project for this task.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask.id}`, {
          title: title.trim(),
          description: description.trim() || null,
          status,
        });
      } else {
        await api.post("/tasks", {
          title: title.trim(),
          description: description.trim() || null,
          project_id: Number(projectId),
        });
      }

      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to save task. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(task: Task, newStatus: Task["status"]) {
    try {
      setError("");
      await api.patch(`/tasks/${task.id}`, { status: newStatus });
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to update task status."
      );
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      setError("");
      await api.delete(`/tasks/${task.id}`);
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to delete task. Please try again."
      );
    }
  }

  const filteredTasks =
    filter === "all" ? tasks : tasks.filter((task) => task.status === filter);

  function getProjectName(id: number) {
    return projects.find((project) => project.id === id)?.name || "Project";
  }

  return (
    <div className="tasks-page">
      <div className="tasks-heading">
        <div>
          <p className="tasks-eyebrow">WORKSPACE</p>
          <h1>Tasks</h1>
          <p className="tasks-subtitle">
            Keep track of work and move tasks forward.
          </p>
        </div>

        <button
          className="tasks-primary-button"
          onClick={openCreateModal}
          disabled={projects.length === 0}
        >
          <Plus size={17} />
          Create task
        </button>
      </div>

      <div className="tasks-summary">
        <div className="tasks-summary-icon">
          <CheckSquare size={21} />
        </div>
        <div>
          <span className="tasks-summary-label">Total tasks</span>
          <strong>{tasks.length}</strong>
        </div>
        <div className="tasks-summary-divider" />
        <div>
          <span className="tasks-summary-label">Completed</span>
          <strong>{tasks.filter((task) => task.status === "completed").length}</strong>
        </div>
      </div>

      {error && <div className="tasks-error">{error}</div>}

      <div className="tasks-toolbar">
        <h2>All tasks</h2>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter tasks by status"
        >
          <option value="all">All statuses</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="tasks-empty">Loading tasks...</div>
      ) : projects.length === 0 ? (
        <div className="tasks-empty">
          <div className="tasks-empty-icon"><CheckSquare size={27} /></div>
          <h2>Create a project first</h2>
          <p>Tasks belong to projects. Create a project before adding tasks.</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="tasks-empty">
          <div className="tasks-empty-icon"><CheckSquare size={27} /></div>
          <h2>No tasks found</h2>
          <p>Create a task or choose a different status filter.</p>
          {filter === "all" && (
            <button className="tasks-primary-button" onClick={openCreateModal}>
              <Plus size={17} />
              Create your first task
            </button>
          )}
        </div>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map((task) => (
            <article className="task-card" key={task.id}>
              <div className="task-card-main">
                <div className="task-card-icon">
                  <CheckSquare size={19} />
                </div>
                <div className="task-card-content">
                  <h3>{task.title}</h3>
                  <p>{task.description || "No description provided."}</p>
                  <span className="task-project-name">
                    {getProjectName(task.project_id)}
                  </span>
                </div>
              </div>

              <div className="task-card-actions">
                <select
                  className={`task-status-select status-${task.status}`}
                  value={task.status}
                  onChange={(event) =>
                    handleStatusChange(task, event.target.value as Task["status"])
                  }
                  aria-label={`Status for ${task.title}`}
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <button
                  aria-label="Edit task"
                  onClick={() => openEditModal(task)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  aria-label="Delete task"
                  onClick={() => handleDelete(task)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="tasks-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <form className="tasks-modal" onSubmit={handleSubmit}>
            <div className="tasks-modal-heading">
              <div>
                <p className="tasks-eyebrow">TASK MANAGEMENT</p>
                <h2>{editingTask ? "Edit task" : "Create a task"}</h2>
              </div>
              <button
                type="button"
                className="tasks-close-button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <label htmlFor="task-title">Task title</label>
            <input
              id="task-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Design the dashboard"
              minLength={2}
              maxLength={200}
              required
            />

            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add details about this task"
              rows={3}
            />

            {!editingTask && (
              <>
                <label htmlFor="task-project">Project</label>
                <select
                  id="task-project"
                  value={projectId}
                  onChange={(event) => setProjectId(event.target.value)}
                  required
                >
                  <option value="">Select a project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </>
            )}

            {editingTask && (
              <>
                <label htmlFor="task-status">Status</label>
                <select
                  id="task-status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as Task["status"])
                  }
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </>
            )}

            <div className="tasks-modal-actions">
              <button
                type="button"
                className="tasks-secondary-button"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="tasks-primary-button"
                disabled={saving}
              >
                {saving ? "Saving..." : editingTask ? "Save changes" : "Create task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
