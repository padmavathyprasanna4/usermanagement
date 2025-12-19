import { useEffect, useMemo, useState } from "react";
import "./UserManagement.css";

/* ----------------------------- Small Helpers ---------------------------- */
function makeId() {
  return crypto?.randomUUID ? crypto.randomUUID() : String(Date.now());
}

/* ------------------------------- Component ------------------------------ */
export default function UserManagement() {
  // API users
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add form (Day 14: Forms)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("User");

  // Modal edit (Day 6: State Management)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // {id, name, email, role}

  // Fetch users (Day 10: useEffect with API)
  useEffect(() => {
    const controller = new AbortController();

    async function fetchUsers() {
      setLoading(true);
      setError("");

      try {
        // Public demo API (no key): JSONPlaceholder users
        const res = await fetch("https://jsonplaceholder.typicode.com/users", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch users.");

        const data = await res.json();

        // Normalize to our shape + add a role
        const normalized = data.map((u) => ({
          id: String(u.id),
          name: u.name,
          email: u.email,
          role: "User",
          phone: u.phone,
          website: u.website,
          company: u.company?.name || "",
        }));

        setUsers(normalized);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
    return () => controller.abort();
  }, []);

  const addUser = (e) => {
    e.preventDefault();

    const n = name.trim();
    const em = email.trim();

    if (!n || !em) return;

    const newUser = {
      id: makeId(),
      name: n,
      email: em,
      role,
      phone: "",
      website: "",
      company: "",
    };

    setUsers((prev) => [newUser, ...prev]);
    setName("");
    setEmail("");
    setRole("User");
  };

  const openEditModal = (user) => {
    setEditingUser({ ...user });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const saveEdit = () => {
    if (!editingUser) return;
    const n = editingUser.name.trim();
    const em = editingUser.email.trim();

    if (!n || !em) return;

    setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? editingUser : u)));
    closeModal();
  };

  // Day 7: Handling events + confirmation prompt
  const deleteUser = (id) => {
    const user = users.find((u) => u.id === id);
    const label = user ? `"${user.name}"` : "this user";
    const ok = window.confirm(`Are you sure you want to delete ${label}?`);
    if (!ok) return;

    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (editingUser?.id === id) closeModal();
  };

  const counts = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === "Admin").length;
    return { total, admins };
  }, [users]);

  return (
    <div className="umPage">
      <div className="umCard">
        <header className="header">
          <div>
            <h2 className="title">User Management System</h2>
            <p className="meta">
              Total Users: <span className="pill">{counts.total}</span> • Admins:{" "}
              <span className="pill">{counts.admins}</span>
            </p>
          </div>
        </header>

        {/* Add new user form (Day 14) */}
        <section className="section">
          <h3 className="sectionTitle">Add New User</h3>

          <form className="form" onSubmit={addUser}>
            <div className="field">
              <label className="label" htmlFor="name">Name</label>
              <input
                id="name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
              />
            </div>

            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
              />
            </div>

            <div className="field">
              <label className="label" htmlFor="role">Role</label>
              <select
                id="role"
                className="input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option>User</option>
                <option>Admin</option>
              </select>
            </div>

            <button className="btn" type="submit" disabled={!name.trim() || !email.trim()}>
              Add User
            </button>
          </form>
        </section>

        {/* User list (Day 5) + fetched users (Day 10) */}
        <section className="section">
          <div className="sectionHeader">
            <h3 className="sectionTitle">User List</h3>
            {loading && <span className="badge">Loading...</span>}
          </div>

          {error && <p className="error">{error}</p>}

          {!loading && users.length === 0 ? (
            <p className="empty">No users found.</p>
          ) : (
            <ul className="list">
              {users.map((u) => (
                <li className="item" key={u.id}>
                  <div className="info">
                    <div className="nameRow">
                      <span className="name">{u.name}</span>
                      <span className={`role ${u.role === "Admin" ? "admin" : ""}`}>
                        {u.role}
                      </span>
                    </div>
                    <div className="details">
                      <span>{u.email}</span>
                      {u.company ? <span>• {u.company}</span> : null}
                      {u.website ? <span>• {u.website}</span> : null}
                    </div>
                  </div>

                  <div className="actions">
                    <button className="btn btnSecondary" onClick={() => openEditModal(u)}>
                      Edit
                    </button>
                    <button className="btn btnDanger" onClick={() => deleteUser(u.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Modal Popup for editing (Day 6) */}
      {isModalOpen && editingUser && (
        <div className="modalOverlay" onMouseDown={closeModal}>
          <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3 className="modalTitle">Edit User</h3>
              <button className="iconBtn" onClick={closeModal} aria-label="Close">
                ✕
              </button>
            </div>

            <div className="modalBody">
              <div className="field">
                <label className="label">Name</label>
                <input
                  className="input"
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label className="label">Email</label>
                <input
                  className="input"
                  value={editingUser.email}
                  onChange={(e) =>
                    setEditingUser((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label className="label">Role</label>
                <select
                  className="input"
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser((prev) => ({ ...prev, role: e.target.value }))
                  }
                >
                  <option>User</option>
                  <option>Admin</option>
                </select>
              </div>

              <div className="modalActions">
                <button className="btn btnSecondary" onClick={closeModal}>
                  Cancel
                </button>
                <button
                  className="btn"
                  onClick={saveEdit}
                  disabled={!editingUser.name.trim() || !editingUser.email.trim()}
                >
                  Save Changes
                </button>
              </div>

              <p className="hint">
                * Click outside the modal or press ✕ to close.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
