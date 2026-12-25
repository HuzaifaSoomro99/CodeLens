import { useEffect, useState } from "react";
import api from "../services/api";
import AppLayout from "../components/AppLayout";

function AdminTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/teachers");
      setTeachers(response.data.data.teachers);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load teachers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({ name: "", email: "", password: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        const payload = {
          name: form.name,
          email: form.email,
        };

        if (form.password) {
          payload.password = form.password;
        }

        await api.patch(`/admin/teachers/${editingId}`, payload);
        setMessage("Teacher updated successfully");
      } else {
        await api.post("/admin/teachers", form);
        setMessage("Teacher created successfully");
      }

      resetForm();
      await fetchTeachers();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (teacher) => {
    setEditingId(teacher._id);
    setForm({
      name: teacher.name,
      email: teacher.email,
      password: "",
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRemove = async (teacher) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently remove ${teacher.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      setRemovingId(teacher._id);

      await api.delete(`/admin/teachers/${teacher._id}`);

      if (editingId === teacher._id) {
        resetForm();
      }

      setMessage("Teacher removed successfully");
      await fetchTeachers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove teacher");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <AppLayout title="Manage Teachers">
      <div className="management-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">ADMINISTRATION</div>
            <h1>Teacher Management</h1>
            <p>Create and manage university teacher accounts.</p>
          </div>

          <div className="management-count">
            <span>{teachers.length}</span>
            <small>Total Teachers</small>
          </div>
        </section>

        {error && (
          <div className="management-alert management-alert-error">
            {error}
          </div>
        )}

        {message && (
          <div className="management-alert management-alert-success">
            {message}
          </div>
        )}

        <section className="management-card">
          <div className="management-card-header">
            <div className="management-card-icon">♙</div>
            <div>
              <h2>{editingId ? "Edit Teacher" : "Add New Teacher"}</h2>
              <p>
                {editingId
                  ? "Update the teacher's account information."
                  : "Create a new teacher account for your university."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="teacher-form-grid">
              <div className="management-form-group">
                <label htmlFor="teacher-name">Teacher Name</label>
                <input
                  id="teacher-name"
                  name="name"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="management-form-group">
                <label htmlFor="teacher-email">Email Address</label>
                <input
                  id="teacher-email"
                  type="email"
                  name="email"
                  placeholder="teacher@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="management-form-group">
                <label htmlFor="teacher-password">
                  {editingId ? "New Password (Optional)" : "Password"}
                </label>
                <input
                  id="teacher-password"
                  type="password"
                  name="password"
                  placeholder={
                    editingId
                      ? "Leave blank to keep current"
                      : "Minimum 8 characters"
                  }
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required={!editingId}
                />
              </div>
            </div>

            <div className="management-form-actions">
              <button type="submit" className="management-primary-button">
                {editingId ? "Save Changes" : "Create Teacher"}
                <span>→</span>
              </button>

              {editingId && (
                <button
                  type="button"
                  className="management-secondary-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="management-card">
          <div className="management-card-header">
            <div className="management-card-icon">▤</div>
            <div>
              <h2>All Teachers</h2>
              <p>View and manage registered teachers.</p>
            </div>
            <div className="management-total">
              {teachers.length} Records
            </div>
          </div>

          {loading ? (
            <div className="management-loading">
              <div className="spinner-border text-primary" role="status" />
              <p>Loading teachers...</p>
            </div>
          ) : teachers.length === 0 ? (
            <div className="management-empty">
              <div>♙</div>
              <h3>No teachers found</h3>
              <p>Create your first teacher account using the form above.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table management-table align-middle">
                <thead>
                  <tr>
                    <th>TEACHER</th>
                    <th>EMAIL ADDRESS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {teachers.map((teacher) => (
                    <tr key={teacher._id}>
                      <td>
                        <div className="teacher-identity">
                          <div className="teacher-avatar">
                            {teacher.name?.charAt(0)?.toUpperCase() || "T"}
                          </div>
                          <span>{teacher.name}</span>
                        </div>
                      </td>

                      <td>{teacher.email}</td>

                      <td>
                        <div className="teacher-actions">
                          <button
                            type="button"
                            className="teacher-edit-button"
                            onClick={() => handleEdit(teacher)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="teacher-deactivate-button"
                            onClick={() => handleRemove(teacher)}
                            disabled={removingId === teacher._id}
                          >
                            {removingId === teacher._id
                              ? "Removing..."
                              : "Remove"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}

export default AdminTeachers;
