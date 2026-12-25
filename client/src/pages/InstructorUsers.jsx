import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../services/api";

function InstructorUsers() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState({ name: "", email: "" });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await api.get("/instructor/users/students");
      setStudents(response.data.data.students);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const courses = [
    ...new Map(
      students.flatMap((student) => student.courses).map((course) => [
        course.id,
        course,
      ])
    ).values(),
  ];

  const filteredStudents =
    courseFilter === "all"
      ? students
      : students.filter((student) =>
          student.courses.some((course) => course.id === courseFilter)
        );

  const activeStudents = students.filter((student) => student.isActive).length;

  const handleEdit = (student) => {
    setEditingStudent(student._id);
    setForm({ name: student.name, email: student.email });
    setError("");
    setMessage("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      await api.patch(`/instructor/users/students/${editingStudent}`, form);

      setMessage("Student updated successfully");
      setEditingStudent(null);
      setForm({ name: "", email: "" });
      await fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update student");
    }
  };

  const handleRemove = async (student) => {
    if (
      !window.confirm(
        `Remove ${student.name} from all your courses? Their account and history will remain safe.`
      )
    ) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete(`/instructor/users/students/${student._id}`);

      setMessage("Student removed from your courses");
      await fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove student");
    }
  };

  return (
    <AppLayout title="My Students">
      <div className="instructor-students-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">INSTRUCTOR WORKSPACE</div>
            <h1>My Students</h1>
            <p>Manage students enrolled in your courses.</p>
          </div>

          <div className="students-overview-count">
            <strong>{students.length}</strong>
            <span>Total Students</span>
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

        <section className="students-stats-grid">
          <div className="students-stat-card">
            <div className="students-stat-icon">♙</div>
            <div>
              <strong>{students.length}</strong>
              <span>Total Students</span>
            </div>
          </div>

          <div className="students-stat-card">
            <div className="students-stat-icon students-stat-active">✓</div>
            <div>
              <strong>{activeStudents}</strong>
              <span>Active Students</span>
            </div>
          </div>

          <div className="students-stat-card">
            <div className="students-stat-icon students-stat-courses">▣</div>
            <div>
              <strong>{courses.length}</strong>
              <span>My Courses</span>
            </div>
          </div>
        </section>

        {editingStudent && (
          <section className="management-card student-edit-card">
            <div className="management-card-header">
              <div className="management-card-icon">✎</div>
              <div>
                <h2>Edit Student</h2>
                <p>Update the student's account information.</p>
              </div>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="student-edit-grid">
                <div className="management-form-group">
                  <label htmlFor="student-name">Student Name</label>
                  <input
                    id="student-name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Student name"
                    required
                  />
                </div>

                <div className="management-form-group">
                  <label htmlFor="student-email">Student Email</label>
                  <input
                    id="student-email"
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="Student email"
                    required
                  />
                </div>
              </div>

              <div className="student-edit-actions">
                <button className="management-primary-button" type="submit">
                  Save Changes <span>→</span>
                </button>

                <button
                  className="student-cancel-button"
                  type="button"
                  onClick={() => {
                    setEditingStudent(null);
                    setForm({ name: "", email: "" });
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="management-card students-table-card">
          <div className="students-table-heading">
            <div>
              <h2>Enrolled Students</h2>
              <p>View and manage students across your courses.</p>
            </div>

            <div className="students-filter-control">
              <label htmlFor="student-course-filter">Filter by Course</label>
              <select
                id="student-course-filter"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
              >
                <option value="all">All My Courses</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} - {course.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="students-table-count">
            Showing <strong>{filteredStudents.length}</strong> students
          </div>

          {loading ? (
            <div className="management-loading">
              <div className="spinner-border text-primary" role="status" />
              <p>Loading students...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="management-empty">
              <div>♙</div>
              <h3>No students found</h3>
              <p>
                {students.length === 0
                  ? "No students enrolled in your courses yet."
                  : "No students are enrolled in the selected course."}
              </p>
            </div>
          ) : (
            <div className="table-responsive students-table-wrapper">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email Address</th>
                    <th>Enrolled Courses</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="student-table-identity">
                          <div className="student-table-avatar">
                            {student.name?.charAt(0)?.toUpperCase() || "S"}
                          </div>
                          <strong>{student.name}</strong>
                        </div>
                      </td>

                      <td className="student-table-email">{student.email}</td>

                      <td>
                        <div className="student-course-tags">
                          {student.courses.map((course) => (
                            <span key={course.id}>{course.code}</span>
                          ))}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`student-account-status ${
                            student.isActive ? "student-active" : "student-inactive"
                          }`}
                        >
                          <span />
                          {student.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="student-table-actions">
                          <button
                            className="student-edit-button"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="student-remove-button"
                            onClick={() => handleRemove(student)}
                          >
                            Remove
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

export default InstructorUsers;
