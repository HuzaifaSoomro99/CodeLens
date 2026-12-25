import { useEffect, useState } from "react";
import api from "../services/api";
import AppLayout from "../components/AppLayout";

function InstructorCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
  });

  const fetchCourses = async () => {
    try {
      const response = await api.get("/courses");
      setCourses(response.data.data.courses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await api.post("/courses", form);
      const newCode = response.data.data.course.code;

      setMessage(`Course created successfully! Your course code is ${newCode}`);

      setForm({
        title: "",
        description: "",
      });

      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create course");
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage(`Course code ${code} copied successfully!`);
    } catch {
      setError("Unable to copy course code.");
    }
  };

  return (
    <AppLayout title="My Courses">
      <div className="courses-management-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">INSTRUCTOR WORKSPACE</div>
            <h1>My Courses</h1>
            <p>Create and manage your programming courses.</p>
          </div>

          <div className="management-count">
            <span>{courses.length}</span>
            <small>Total Courses</small>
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

        <section className="management-card course-create-card">
          <div className="management-card-header">
            <div className="management-card-icon">＋</div>
            <div>
              <h2>Create New Course</h2>
              <p>Add a new programming course to your workspace.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="management-form-group course-title-field">
              <label htmlFor="course-title">Course Title</label>
              <input
                id="course-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Introduction to Programming"
                required
              />
            </div>

            <div className="management-form-group course-description-field">
              <label htmlFor="course-description">Course Description</label>
              <textarea
                id="course-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the course content and learning objectives..."
                required
              />
            </div>

            <button className="management-primary-button" type="submit">
              Create Course <span>→</span>
            </button>
          </form>
        </section>

        <section className="courses-list-section">
          <div className="section-heading">
            <div>
              <h2>Available Courses</h2>
              <p>All courses created by you.</p>
            </div>
            <span className="management-total">
              {courses.length} Courses
            </span>
          </div>

          {loading ? (
            <div className="management-loading">
              <div className="spinner-border text-primary" role="status" />
              <p>Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="management-card management-empty">
              <div>▣</div>
              <h3>No courses found</h3>
              <p>Create your first course using the form above.</p>
            </div>
          ) : (
            <div className="courses-grid">
              {courses.map((course) => (
                <article className="course-card" key={course._id}>
                  <div className="course-card-top">
                    <div className="course-card-icon">▣</div>
                    <span className="course-card-label">PROGRAMMING COURSE</span>
                  </div>

                  <h3>{course.title}</h3>
                  <p className="course-card-description">
                    {course.description}
                  </p>

                  <div className="course-code-box">
                    <div>
                      <span>COURSE CODE</span>
                      <strong>{course.code}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyCode(course.code)}
                      aria-label="Copy course code"
                      title="Copy course code"
                    >
                      Copy
                    </button>
                  </div>

                  <div className="course-card-footer">
                    <div className="course-student-count">
                      <span>♙</span>
                      {course.students?.length || 0} Students
                    </div>
                    <span className="course-card-status">
                      <span />
                      Active
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}

export default InstructorCourses;
