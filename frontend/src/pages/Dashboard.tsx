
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
import "./Dashboard.css";

const stats = [
  {
    label: "Open tasks",
    value: "—",
    note: "Awaiting task data",
    icon: CheckSquare,
  },
  {
    label: "Due this week",
    value: "—",
    note: "Awaiting task data",
    icon: CalendarDays,
  },
  {
    label: "Overdue",
    value: "—",
    note: "Awaiting task data",
    icon: Clock3,
  },
  {
    label: "Active projects",
    value: "—",
    note: "Awaiting project data",
    icon: FolderKanban,
  },
];

const taskStatuses = [
  { label: "In Progress", color: "progress" },
  { label: "Done", color: "done" },
  { label: "In Review", color: "review" },
  { label: "To Do", color: "todo" },
];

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
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="dashboard-page">
      {/* Greeting */}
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

      {/* Statistics */}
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

      {/* Main dashboard columns */}
      <div className="dashboard-grid">
        <div className="dashboard-primary-column">
          {/* Active Projects */}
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

            <EmptyState
              icon={FolderKanban}
              title="No active projects to show"
              description="Your active projects and their progress will appear here when project data is connected."
            />

            <div className="project-legend">
              <span><i className="legend-dot legend-blue" /> Active</span>
              <span><i className="legend-dot legend-coral" /> Planning</span>
              <span><i className="legend-dot legend-green" /> Completed</span>
            </div>
          </section>

          {/* My Tasks */}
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

            <EmptyState
              icon={CheckSquare}
              title="No tasks assigned yet"
              description="Tasks assigned to you will appear here."
            />
          </section>
        </div>

        <div className="dashboard-secondary-column">
          {/* Task Status Overview */}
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
                aria-label="Task status chart. No task data available yet."
              >
                <div className="task-status-donut-inner">
                  <strong>—</strong>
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
                    <strong>—</strong>
                  </div>
                ))}
              </div>
            </div>

            <p className="dashboard-data-note">
              Status distribution will appear when task data is available.
            </p>
          </section>

          {/* Recent Activity */}
          <section className="dashboard-card">
            <div className="dashboard-card-heading">
              <div>
                <span className="dashboard-eyebrow">LATEST UPDATES</span>
                <h2>Recent Activity</h2>
              </div>
              <Activity size={18} className="dashboard-heading-icon" />
            </div>

            <EmptyState
              icon={Activity}
              title="Nothing new just yet"
              description="Workspace updates will appear here as your team works."
            />
          </section>
        </div>
      </div>

      {/* Motivational project card */}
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
