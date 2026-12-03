
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CheckSquare,
  CircleDashed,
  Clock3,
  FolderKanban,
  Plus,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Dashboard.css";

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

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof FolderKanban;
  title: string;
  description: string;
}) {
  return (
    <div className="dashboard-empty">
      <span className="dashboard-empty-icon">
        <Icon size={21} strokeWidth={1.7} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [projectResponse, taskResponse] = await Promise.all([
          api.get("/projects"),
          api.get("/tasks"),
        ]);

        setProjects(projectResponse.data);
        setTasks(taskResponse.data);
      } catch {
        setError("Unable to load dashboard data. Please refresh.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const openTasks = tasks.filter(
    (task) => task.status !== "completed"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const completed = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const todo = tasks.filter(
    (task) => task.status === "todo"
  ).length;

  const stats = [
    {
      label: "Open tasks",
      value: loading ? "—" : String(openTasks),
      note: "Tasks yet to be completed",
      icon: CheckSquare,
    },
    {
      label: "Due this week",
      value: "—",
      note: "Due dates not available",
      icon: CalendarDays,
    },
    {
      label: "Overdue",
      value: "—",
      note: "Due dates not available",
      icon: Clock3,
    },
    {
      label: "Active projects",
      value: loading ? "—" : String(projects.length),
      note: "Projects in your workspace",
      icon: FolderKanban,
    },
  ];

  const taskStatuses = [
    { label: "In Progress", count: inProgress, color: "progress" },
    { label: "Done", count: completed, color: "done" },
    { label: "To Do", count: todo, color: "todo" },
  ];

  function getProjectName(id: number) {
    return projects.find((project) => project.id === id)?.name || "Project";
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-greeting">
        <div>
          <span className="dashboard-eyebrow">WORKSPACE OVERVIEW</span>
          <h1>Good morning, Tharun.</h1>
          <p>Here's what's happening across your workspace.</p>
        </div>

        <div className="dashboard-date">
          <CalendarDays size={16} />
          <span>{today}</span>
        </div>
      </section>

      {error && <div className="dashboard-data-note">{error}</div>}

      <section className="dashboard-stats" aria-label="Workspace statistics">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="dashboard-stat-card" key={stat.label}>
              <div className="dashboard-stat-top">
                <span>{stat.label}</span>
                <span className="dashboard-stat-icon">
                  <Icon size={18} />
                </span>
              </div>

              <strong className="dashboard-stat-value">{stat.value}</strong>
              <span className="dashboard-stat-note">{stat.note}</span>
            </article>
          );
        })}
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-primary-column">
          <section className="dashboard-card">
            <div className="dashboard-card-heading">
              <div>
                <span className="dashboard-eyebrow">YOUR WORKSPACE</span>
                <h2>Active Projects</h2>
              </div>
              <Link className="dashboard-text-link" to="/projects">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            {loading ? (
              <EmptyState icon={FolderKanban} title="Loading projects..." description="Fetching your workspace projects." />
            ) : projects.length === 0 ? (
              <EmptyState icon={FolderKanban} title="No projects yet" description="Create a project to start organizing your work." />
            ) : (
              <div className="dashboard-project-list">
                {projects.slice(0, 4).map((project) => {
                  const projectTasks = tasks.filter((task) => task.project_id === project.id);
                  const done = projectTasks.filter((task) => task.status === "completed").length;
                  const progress = projectTasks.length
                    ? Math.round((done / projectTasks.length) * 100)
                    : 0;

                  return (
                    <div key={project.id} className="dashboard-project-item">
                      <div>
                        <strong>{project.name}</strong>
                        <span>{projectTasks.length} tasks</span>
                      </div>
                      <span>{progress}%</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="project-legend">
              <span><i className="legend-dot legend-blue" /> Active</span>
              <span><i className="legend-dot legend-coral" /> Planning</span>
              <span><i className="legend-dot legend-green" /> Completed</span>
            </div>
          </section>

          <section className="dashboard-card">
            <div className="dashboard-card-heading">
              <div>
                <span className="dashboard-eyebrow">YOUR WORK</span>
                <h2>My Tasks</h2>
              </div>
              <Link className="dashboard-text-link" to="/tasks">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            {loading ? (
              <EmptyState icon={CheckSquare} title="Loading tasks..." description="Fetching your tasks." />
            ) : tasks.length === 0 ? (
              <EmptyState icon={CheckSquare} title="No tasks yet" description="Create a task to see it here." />
            ) : (
              <div className="dashboard-project-list">
                {tasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="dashboard-project-item">
                    <div>
                      <strong>{task.title}</strong>
                      <span>{getProjectName(task.project_id)}</span>
                    </div>
                    <span>{task.status.replace("_", " ")}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="dashboard-secondary-column">
          <section className="dashboard-card">
            <div className="dashboard-card-heading">
              <div>
                <span className="dashboard-eyebrow">WORK BREAKDOWN</span>
                <h2>Task Status</h2>
              </div>
            </div>

            <div className="task-status-content">
              <div
                className="task-status-donut"
                role="img"
                aria-label={`Task status chart. ${tasks.length} total tasks.`}
              >
                <div className="task-status-donut-inner">
                  <strong>{loading ? "—" : tasks.length}</strong>
                  <span>Total tasks</span>
                </div>
              </div>

              <div className="task-status-legend">
                {taskStatuses.map((status) => (
                  <div className="task-status-row" key={status.label}>
                    <span className="task-status-label">
                      <i className={`status-dot ${status.color}`} />
                      {status.label}
                    </span>
                    <strong>{loading ? "—" : status.count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <p className="dashboard-data-note">
              {loading ? "Loading task data..." : "Live task status distribution."}
            </p>
          </section>

          <section className="dashboard-card">
            <div className="dashboard-card-heading">
              <div>
                <span className="dashboard-eyebrow">LATEST UPDATES</span>
                <h2>Recent Activity</h2>
              </div>
              <Activity size={18} className="dashboard-heading-icon" />
            </div>

            {loading ? (
              <EmptyState icon={Activity} title="Loading activity..." description="Fetching recent tasks." />
            ) : tasks.length === 0 ? (
              <EmptyState icon={Activity} title="Nothing new just yet" description="Workspace updates will appear here as your team works." />
            ) : (
              <div className="dashboard-project-list">
                {tasks.slice(0, 4).map((task) => (
                  <div key={task.id} className="dashboard-project-item">
                    <div>
                      <strong>{task.title}</strong>
                      <span>{getProjectName(task.project_id)}</span>
                    </div>
                    <span>{task.status.replace("_", " ")}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <section className="dashboard-cta">
        <div className="dashboard-cta-decoration">
          <span><Sparkles size={22} /></span>
          <span><CircleDashed size={46} /></span>
        </div>

        <div className="dashboard-cta-content">
          <span className="dashboard-eyebrow">MAKE SOMETHING HAPPEN</span>
          <h2>Plan. Collaborate. Achieve.</h2>
          <p>
            Great work starts with a clear plan. Bring your team together
            and turn your next idea into progress.
          </p>
          <Link to="/projects" className="dashboard-cta-button">
            <Plus size={17} />
            Create a new project
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
