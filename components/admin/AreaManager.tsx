"use client";

import { useEffect, useState } from "react";

interface Area {
  _id: string;
  name: string;
}

const inputStyle: React.CSSProperties = {
  padding: "9px 12px",
  background: "rgba(255,255,255,0.02)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "6px",
  color: "#f7f8f8",
  fontSize: "14px",
  outline: "none",
};

const btnPrimary: React.CSSProperties = {
  padding: "9px 16px",
  background: "#5e6ad2",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  fontSize: "13px",
  fontWeight: 500,
  cursor: "pointer",
  transition: "background 0.2s",
  whiteSpace: "nowrap",
};

const btnSecondary: React.CSSProperties = {
  padding: "6px 12px",
  background: "rgba(255,255,255,0.04)",
  color: "#d0d6e0",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "6px",
  fontSize: "12px",
  cursor: "pointer",
  transition: "background 0.2s",
};

const btnDanger: React.CSSProperties = {
  padding: "6px 12px",
  background: "rgba(239,68,68,0.08)",
  color: "#f87171",
  border: "1px solid rgba(239,68,68,0.2)",
  borderRadius: "6px",
  fontSize: "12px",
  cursor: "pointer",
  transition: "background 0.2s",
};

export default function AreaManager() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [newName, setNewName] = useState("");
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");

  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function loadAreas() {
    setLoading(true);
    setFetchError("");
    try {
      const res = await fetch("/api/admin/areas");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = (await res.json()) as Area[];
      setAreas(data);
    } catch {
      setFetchError("Failed to load areas. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAreas();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) {
      setAddError("Area name is required");
      return;
    }
    setAddError("");
    setAddLoading(true);
    try {
      const res = await fetch("/api/admin/areas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAddError(data.error ?? "Failed to add area");
        return;
      }
      setNewName("");
      await loadAreas();
    } catch {
      setAddError("Failed to add area. Please try again.");
    } finally {
      setAddLoading(false);
    }
  }

  function startEdit(area: Area) {
    setEditId(area._id);
    setEditName(area.name);
    setEditError("");
  }
  function cancelEdit() {
    setEditId(null);
    setEditName("");
    setEditError("");
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editId) return;
    const name = editName.trim();
    if (!name) {
      setEditError("Area name is required");
      return;
    }
    setEditError("");
    setEditLoading(true);
    try {
      const res = await fetch(`/api/admin/areas/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setEditError(data.error ?? "Failed to update area");
        return;
      }
      cancelEdit();
      await loadAreas();
    } catch {
      setEditError("Failed to update area. Please try again.");
    } finally {
      setEditLoading(false);
    }
  }

  async function handleDelete(id: string) {
    setDeleteError("");
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/admin/areas/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setDeleteError(data.error ?? "Failed to delete area");
        return;
      }
      setConfirmDeleteId(null);
      await loadAreas();
    } catch {
      setDeleteError("Failed to delete area. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        maxWidth: "640px",
      }}
    >
      {/* Add Area Form */}
      <div
        style={{
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.02)",
          padding: "24px",
        }}
      >
        <h2
          style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "#f7f8f8",
            marginBottom: "16px",
          }}
        >
          Add New Area
        </h2>
        <form onSubmit={handleAdd} style={{ display: "flex", gap: "12px" }}>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Enter area name"
            style={{ ...inputStyle, flex: 1 }}
            onFocus={(e) => {
              e.target.style.borderColor = "#7170ff";
              e.target.style.boxShadow = "0 0 0 2px rgba(113,112,255,0.15)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "rgba(255,255,255,0.08)";
              e.target.style.boxShadow = "none";
            }}
          />
          <button
            type="submit"
            disabled={addLoading}
            style={{ ...btnPrimary, opacity: addLoading ? 0.6 : 1 }}
          >
            {addLoading ? "Adding…" : "Add"}
          </button>
        </form>
        {addError && (
          <p style={{ marginTop: "8px", fontSize: "12px", color: "#f87171" }}>
            {addError}
          </p>
        )}
      </div>

      {/* Areas List */}
      <div
        style={{
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.02)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "16px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <h2 style={{ fontSize: "15px", fontWeight: 600, color: "#f7f8f8" }}>
            All Areas
          </h2>
        </div>

        {loading ? (
          <div
            style={{
              padding: "32px",
              textAlign: "center",
              color: "#8a8f98",
              fontSize: "14px",
            }}
          >
            Loading areas…
          </div>
        ) : fetchError ? (
          <div
            style={{
              padding: "32px",
              textAlign: "center",
              color: "#f87171",
              fontSize: "14px",
            }}
          >
            {fetchError}
          </div>
        ) : areas.length === 0 ? (
          <div
            style={{
              padding: "32px",
              textAlign: "center",
              color: "#62666d",
              fontSize: "14px",
            }}
          >
            No areas found. Add one above.
          </div>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {areas.map((area) => (
              <li
                key={area._id}
                style={{
                  padding: "14px 24px",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                {editId === area._id ? (
                  <form
                    onSubmit={handleEdit}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                      style={{ ...inputStyle, flex: 1, minWidth: 0 }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#7170ff";
                        e.target.style.boxShadow =
                          "0 0 0 2px rgba(113,112,255,0.15)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(255,255,255,0.08)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                    <button
                      type="submit"
                      disabled={editLoading}
                      style={{
                        ...btnPrimary,
                        padding: "6px 14px",
                        opacity: editLoading ? 0.6 : 1,
                      }}
                    >
                      {editLoading ? "Saving…" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      style={btnSecondary}
                    >
                      Cancel
                    </button>
                    {editError && (
                      <p
                        style={{
                          width: "100%",
                          fontSize: "12px",
                          color: "#f87171",
                          margin: 0,
                        }}
                      >
                        {editError}
                      </p>
                    )}
                  </form>
                ) : confirmDeleteId === area._id ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "12px",
                    }}
                  >
                    <p
                      style={{ fontSize: "13px", color: "#d0d6e0", margin: 0 }}
                    >
                      Delete{" "}
                      <strong style={{ color: "#f7f8f8" }}>
                        &quot;{area.name}&quot;
                      </strong>
                      ? This cannot be undone.
                    </p>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => handleDelete(area._id)}
                        disabled={deleteLoading}
                        style={{
                          ...btnDanger,
                          opacity: deleteLoading ? 0.6 : 1,
                        }}
                      >
                        {deleteLoading ? "Deleting…" : "Confirm Delete"}
                      </button>
                      <button
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setDeleteError("");
                        }}
                        style={btnSecondary}
                      >
                        Cancel
                      </button>
                    </div>
                    {deleteError && (
                      <p
                        style={{
                          width: "100%",
                          fontSize: "12px",
                          color: "#f87171",
                          margin: 0,
                        }}
                      >
                        {deleteError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: 500,
                        color: "#f7f8f8",
                      }}
                    >
                      {area.name}
                    </span>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => startEdit(area)}
                        style={btnSecondary}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setConfirmDeleteId(area._id);
                          setDeleteError("");
                        }}
                        style={btnDanger}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
