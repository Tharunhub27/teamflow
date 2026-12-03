import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Users,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";
import api from "../services/api";
import "./Projects.css";

interface Project {
  id: number;
  name: string;
  description: string | null;
  team_id: number;
  created_at: string;
}

interface Team {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  created_at: string;
}

interface ProjectForm {
  name: string;
  description: string;
  team_id: string;
}

const emptyForm: ProjectForm = {
  name: "",
  description: "",
  team_id: "",
};

function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Project | null>(null);

  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [projectResponse, teamResponse] = await Promise.all([
        api.get<Project[]>("/projects"),
        api.get<Team[]>("/teams"),
      ]);

      setProjects(projectResponse.data);
      setTeams(teamResponse.data);
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "response" in err
      ) {
        const response = (
          err as { response?: { status?: number; data?: { detail?: string } } }
        ).response;

        setError(
          response?.status === 401
            ? "Your session has expired. Please sign in again."
            : response?.data?.detail || "Unable to load projects. Please try again."
        );
      } else {
        setError("Unable to connect to the server.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        const team = teams.find((item) => item.id === project.team_id);

        const query = search.toLowerCase();

        return (
          project.name.toLowerCase().includes(query) ||
          (project.description || "").toLowerCase().includes(query) ||
          (team?.name || "").toLowerCase().includes(query)
        );
      }),
    [projects, teams, search]
  );

  const openCreateModal = () => {
    setEditingProject(null);
    setForm({
      ...emptyForm,
      team_id: teams.length === 1 ? String(teams[0].id) : "",
    });
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setForm({
      name: project.name,
      description: project.description || "",
      team_id: String(project.team_id),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingProject(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      if (editingProject) {
        await api.patch(`/projects/${editingProject.id}`, {
          name: form.name.trim(),
          description: form.description.trim() || null,
        });
      } else {
        if (!form.team_id) {
          setError("Please select a team for this project.");
          setSaving(false);
          return;
        }

        await api.post("/projects", {
          name: form.name.trim(),
          description: form.description.trim() || null,
          team_id: Number(form.team_id),
        });
      }

      setModalOpen(false);
      setEditingProject(null);
      setForm(emptyForm);

      await loadData();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: { data?: { detail?: string } };
              }
            ).response?.data?.detail
          : null;

      setError(
        typeof message === "string"
          ? message
          : "Unable to save the project. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: Project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(project.id);
    setError("");

    try {
      await api.delete(`/projects/${project.id}`);
      await loadData();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: { data?: { detail?: string } };
              }
            ).response?.data?.detail
          : null;

      setError(
        typeof message === "string"
          ? message
          : "Unable to delete this project."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getTeamName = (teamId: number) =>
    teams.find((team) => team.id === teamId)?.name || "Unknown team";

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));

  return (
    <div className="projects-page">
      <section className="projects-heading">
        <div>
          <span className="projects-eyebrow">YOUR WORKSPACE</span>
          <h1>Projects</h1>
          <p>
            Organize your work, bring your team together and track
            your projects.
          </p>
        </div>

        <button
          className="projects-primary-button"
          onClick={openCreateModal}
          disabled={teams.length === 0 && !loading}
        >
          <Plus size={17} />
          New project
        </button>
      </section>

      <section className="projects-summary">
        <div className="projects-summary-card">
          <span>Total projects</span>
          <strong>{loading ? "—" : projects.length}</strong>
          <FolderKanban size={19} />
        </div>

        <div className="projects-summary-card">
          <span>Your teams</span>
          <strong>{loading ? "—" : teams.length}</strong>
          <Users size={19} />
        </div>
      </section>

      <section className="projects-content">
        <div className="projects-toolbar">
          <div>
            <h2>All Projects</h2>
            <p>Manage and organize your workspace projects.</p>
          </div>

          <label className="projects-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search projects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        {error && (
          <div className="projects-error" role="alert">
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="projects-state">
            <LoaderCircle className="projects-spinner" size={27} />
            <p>Loading your projects...</p>
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <article className="project-card" key={project.id}>
                <div className="project-card-top">
                  <span className="project-card-icon">
                    <FolderKanban size={21} />
                  </span>

                  <div className="project-card-actions">
                    <button
                      onClick={() => openEditModal(project)}
                      aria-label={`Edit ${project.name}`}
                      title="Edit project"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="project-delete-button"
                      onClick={() => void handleDelete(project)}
                      disabled={deletingId === project.id}
                      aria-label={`Delete ${project.name}`}
                      title="Delete project"
                    >
                      {deletingId === project.id ? (
                        <LoaderCircle size={16} className="projects-spinner" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <h3>{project.name}</h3>

                <p className="project-card-description">
                  {project.description || "No description provided."}
                </p>

                <div className="project-card-meta">
                  <span>
                    <Users size={14} />
                    {getTeamName(project.team_id)}
                  </span>

                  <span>
                    <CalendarDays size={14} />
                    {formatDate(project.created_at)}
                  </span>
                </div>

                <div className="project-card-footer">
                  <span>Project #{project.id}</span>
                  <ArrowUpRight size={16} />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="projects-empty">
            <span className="projects-empty-icon">
              <FolderKanban size={23} />
            </span>

            <h3>
              {search ? "No matching projects" : "No projects yet"}
            </h3>

            <p>
              {search
                ? "Try another search term."
                : teams.length === 0
                  ? "Create a team first, then you can create projects inside it."
                  : "Your projects will appear here once you create your first one."}
            </p>

            {!search && teams.length > 0 && (
              <button
                className="projects-primary-button"
                onClick={openCreateModal}
              >
                <Plus size={17} />
                Create your first project
              </button>
            )}
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="project-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="project-modal-heading">
              <div>
                <span className="projects-eyebrow">PROJECT DETAILS</span>
                <h2 id="project-modal-title">
                  {editingProject ? "Edit project" : "Create a project"}
                </h2>
              </div>

              <button
                className="project-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="project-form-field">
                Project name
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  placeholder="e.g. Website Redesign"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                />
              </label>

              <label className="project-form-field">
                Description
                <textarea
                  rows={4}
                  placeholder="What is this project about?"
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </label>

              {!editingProject && (
                <label className="project-form-field">
                  Select team
                  <select
                    required
                    value={form.team_id}
                    onChange={(event) =>
                      setForm({ ...form, team_id: event.target.value })
                    }
                  >
                    <option value="">Choose a team</option>
                    {teams.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="project-modal-footer">
                <button
                  type="button"
                  className="project-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="projects-primary-button"
                  disabled={saving || !form.name.trim()}
                >
                  {saving && <LoaderCircle size={16} className="projects-spinner" />}
                  {saving
                    ? "Saving..."
                    : editingProject
                      ? "Save changes"
                      : "Create project"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Projects;