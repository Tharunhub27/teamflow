import { useEffect, useState } from "react";
import { Plus, Users, Pencil, Trash2, X } from "lucide-react";
import api from "../services/api";
import "./Teams.css";

interface Team {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  created_at: string;
}

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadTeams() {
    try {
      setError("");
      const response = await api.get("/teams");
      setTeams(response.data);
    } catch {
      setError("Unable to load teams. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeams();
  }, []);

  function openCreateModal() {
    setEditingTeam(null);
    setName("");
    setDescription("");
    setModalOpen(true);
  }

  function openEditModal(team: Team) {
    setEditingTeam(team);
    setName(team.name);
    setDescription(team.description || "");
    setModalOpen(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (name.trim().length < 2) {
      setError("Team name must contain at least 2 characters.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
      };

      if (editingTeam) {
        await api.patch(`/teams/${editingTeam.id}`, payload);
      } else {
        await api.post("/teams", payload);
      }

      setModalOpen(false);
      await loadTeams();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to save team. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(team: Team) {
    if (!window.confirm(`Delete "${team.name}"? This cannot be undone.`)) {
      return;
    }

    try {
      setError("");
      await api.delete(`/teams/${team.id}`);
      await loadTeams();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete team. It may contain projects."
      );
    }
  }

  return (
    <div className="teams-page">
      <div className="teams-heading">
        <div>
          <p className="teams-eyebrow">WORKSPACE</p>
          <h1>Teams</h1>
          <p className="teams-subtitle">
            Organize your work by creating and managing teams.
          </p>
        </div>

        <button className="teams-primary-button" onClick={openCreateModal}>
          <Plus size={17} />
          Create team
        </button>
      </div>

      <div className="teams-summary">
        <div className="teams-summary-icon">
          <Users size={21} />
        </div>
        <div>
          <span className="teams-summary-label">Your teams</span>
          <strong>{teams.length}</strong>
        </div>
      </div>

      {error && <div className="teams-error">{error}</div>}

      {loading ? (
        <div className="teams-empty">Loading teams...</div>
      ) : teams.length === 0 ? (
        <div className="teams-empty">
          <div className="teams-empty-icon">
            <Users size={27} />
          </div>
          <h2>No teams yet</h2>
          <p>Create your first team to organize your projects.</p>
          <button className="teams-primary-button" onClick={openCreateModal}>
            <Plus size={17} />
            Create your first team
          </button>
        </div>
      ) : (
        <div className="teams-grid">
          {teams.map((team) => (
            <article className="team-card" key={team.id}>
              <div className="team-card-top">
                <div className="team-card-icon">
                  <Users size={21} />
                </div>
                <div className="team-card-actions">
                  <button
                    aria-label="Edit team"
                    onClick={() => openEditModal(team)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    aria-label="Delete team"
                    onClick={() => handleDelete(team)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h2>{team.name}</h2>
              <p className="team-card-description">
                {team.description || "No description provided."}
              </p>
              <div className="team-card-footer">
                Created{" "}
                {new Date(team.created_at).toLocaleDateString()}
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="teams-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <form className="teams-modal" onSubmit={handleSubmit}>
            <div className="teams-modal-heading">
              <div>
                <p className="teams-eyebrow">TEAM MANAGEMENT</p>
                <h2>{editingTeam ? "Edit team" : "Create a team"}</h2>
              </div>
              <button
                type="button"
                className="teams-close-button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <label htmlFor="team-name">Team name</label>
            <input
              id="team-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Engineering"
              minLength={2}
              maxLength={100}
              required
            />

            <label htmlFor="team-description">Description</label>
            <textarea
              id="team-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this team working on?"
              rows={3}
            />

            <div className="teams-modal-actions">
              <button
                type="button"
                className="teams-secondary-button"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="teams-primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingTeam
                    ? "Save changes"
                    : "Create team"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}