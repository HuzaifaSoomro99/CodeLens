import { useEffect, useState } from "react";
import api from "../services/api";
import AppLayout from "../components/AppLayout";

function AdminStudents() {
  const [students, setStudents] = useState([]);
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

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/students");
      setStudents(response.data.data.students);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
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

        await api.patch(`/admin/students/${editingId}`, payload);
        setMessage("Student updated successfully");
      } else {
        await api.post("/admin/students", form);
        setMessage("Student created successfully");
      }

      resetForm();
      await fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (student) => {
    setEditingId(student._id);
    setForm({
      name: student.name,
      email: student.email,
      password: "",
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRemove = async (student) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently remove ${student.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      setRemovingId(student._id);

      await api.delete(`/admin/students/${student._id}`);

      if (editingId === student._id) {
        resetForm();
      }

      setMessage("Student removed successfully");
      await fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove student");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <AppLayout title="Manage Students">
      <div className="management-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">ADMINISTRATION</div>
            <h1>Student Management</h1>
            <p>Create and manage university student accounts.</p>
          </div>

          <div className="management-count">
            <span>{students.length}</span>
            <small>Total Students</small>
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
              <h2>{editingId ? "Edit Student" : "Add New Student"}</h2>
              <p>
                {editingId
                  ? "Update the student's account information."
                  : "Create a new student account for your university."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="teacher-form-grid">
              <div className="management-form-group">
                <label htmlFor="student-name">Student Name</label>
                <input
                  id="student-name"
                  name="name"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="management-form-group">
                <label htmlFor="student-email">Email Address</label>
                <input
                  id="student-email"
                  type="email"
                  name="email"
                  placeholder="student@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="management-form-group">
                <label htmlFor="student-password">
                  {editingId ? "New Password (Optional)" : "Password"}
                </label>
                <input
                  id="student-password"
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
                {editingId ? "Save Changes" : "Create Student"}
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
              <h2>All Students</h2>
              <p>View and manage registered students.</p>
            </div>
            <div className="management-total">
              {students.length} Records
            </div>
          </div>

          {loading ? (
            <div className="management-loading">
              <div className="spinner-border text-primary" role="status" />
              <p>Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="management-empty">
              <div>♙</div>
              <h3>No students found</h3>
              <p>Create your first student account using the form above.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table management-table align-middle">
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>EMAIL ADDRESS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="teacher-identity">
                          <div className="teacher-avatar">
                            {student.name?.charAt(0)?.toUpperCase() || "S"}
                          </div>
                          <span>{student.name}</span>
                        </div>
                      </td>

                      <td>{student.email}</td>

                      <td>
                        <div className="teacher-actions">
                          <button
                            type="button"
                            className="teacher-edit-button"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="teacher-deactivate-button"
                            onClick={() => handleRemove(student)}
                            disabled={removingId === student._id}
                          >
                            {removingId === student._id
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

export default AdminStudents;
