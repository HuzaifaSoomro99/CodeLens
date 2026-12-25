import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import AppLayout from "../components/AppLayout";

function InstructorAssignments() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    allowedLanguages: ["javascript", "python", "cpp"],
    maxScore: 100,
  });

  const fetchCourses = async () => {
    try {
      const response = await api.get("/courses");
      const courseList = response.data.data.courses || [];
      setCourses(courseList);

      if (courseList.length > 0) {
        setSelectedCourse((current) => current || courseList[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async (courseId) => {
    if (!courseId) {
      setAssignments([]);
      return;
    }

    try {
      const response = await api.get(`/assignments/courses/${courseId}`);
      setAssignments(response.data.data.assignments || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load assignments");
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchAssignments(selectedCourse);
    }
  }, [selectedCourse]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleLanguage = (language) => {
    setForm((current) => ({
      ...current,
      allowedLanguages: current.allowedLanguages.includes(language)
        ? current.allowedLanguages.filter((item) => item !== language)
        : [...current.allowedLanguages, language],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!selectedCourse) {
      setError("Please create or select a course first.");
      return;
    }

    if (form.allowedLanguages.length === 0) {
      setError("Select at least one programming language.");
      return;
    }

    try {
      const response = await api.post(
        `/assignments/courses/${selectedCourse}`,
        {
          ...form,
          maxScore: Number(form.maxScore),
          dueDate: new Date(form.dueDate).toISOString(),
        }
      );

      setMessage(response.data.message || "Assignment created successfully");

      setForm({
        title: "",
        description: "",
        dueDate: "",
        allowedLanguages: ["javascript", "python", "cpp"],
        maxScore: 100,
      });

      await fetchAssignments(selectedCourse);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create assignment");
    }
  };

  const publishAssignment = async (id) => {
    setError("");
    setMessage("");

    try {
      const response = await api.patch(`/assignments/${id}/publish`);
      setMessage(response.data.message || "Assignment published successfully");
      await fetchAssignments(selectedCourse);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish assignment");
    }
  };

  const closeAssignment = async (id) => {
    if (!window.confirm("Are you sure you want to close this assignment?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await api.patch(`/assignments/${id}/close`);
      setMessage(response.data.message || "Assignment closed successfully");
      await fetchAssignments(selectedCourse);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to close assignment");
    }
  };

  const startPeerReview = async (id) => {
    if (!window.confirm("Start anonymous peer reviews for this assignment?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await api.post(
        `/peer-reviews/assignments/${id}/start`
      );

      const data = response.data.data;

      setMessage(
        `${response.data.message}. Submissions: ${data.submissions}, review assignments: ${data.reviewAssignments}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to start peer reviews"
      );
    }
  };

  const statusLabel = (status) => {
    if (status === "published") return "Published";
    if (status === "closed") return "Closed";
    return "Draft";
  };

  return (
    <AppLayout title="Assignments">
      <div className="assignments-management-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">INSTRUCTOR WORKSPACE</div>
            <h1>Assignment Management</h1>
            <p>Create, publish and manage programming assignments.</p>
          </div>

          <div className="management-count">
            <span>{assignments.length}</span>
            <small>Course Assignments</small>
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

        {loading ? (
          <div className="management-card management-loading">
            <div className="spinner-border text-primary" role="status" />
            <p>Loading courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="management-card management-empty">
            <div>▣</div>
            <h3>No courses available</h3>
            <p>Please create a course before creating assignments.</p>
            <Link to="/instructor/courses" className="management-primary-button">
              Manage Courses →
            </Link>
          </div>
        ) : (
          <>
            <section className="management-card assignment-course-selector">
              <div className="management-card-header">
                <div className="management-card-icon">▣</div>
                <div>
                  <h2>Select Course</h2>
                  <p>Choose the course for assignment management.</p>
                </div>
              </div>

              <select
                className="assignment-course-select"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.code} - {course.title}
                  </option>
                ))}
              </select>
            </section>

            <section className="management-card assignment-create-card">
              <div className="management-card-header">
                <div className="management-card-icon">＋</div>
                <div>
                  <h2>Create New Assignment</h2>
                  <p>Configure the assignment details and requirements.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="management-form-group assignment-title-field">
                  <label htmlFor="assignment-title">Assignment Title</label>
                  <input
                    id="assignment-title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter assignment title"
                    required
                  />
                </div>

                <div className="management-form-group assignment-description-field">
                  <label htmlFor="assignment-description">Description</label>
                  <textarea
                    id="assignment-description"
                    name="description"
                    rows={4}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Explain the assignment requirements and objectives..."
                    required
                  />
                </div>

                <div className="assignment-settings-grid">
                  <div className="management-form-group">
                    <label htmlFor="assignment-due">Due Date</label>
                    <input
                      id="assignment-due"
                      type="datetime-local"
                      value={form.dueDate}
                      onChange={(e) =>
                        setForm({ ...form, dueDate: e.target.value })
                      }
                      min={new Date(Date.now() + 60000)
                        .toISOString()
                        .slice(0, 16)}
                      required
                    />
                  </div>

                  <div className="management-form-group">
                    <label htmlFor="assignment-score">Maximum Score</label>
                    <input
                      id="assignment-score"
                      type="number"
                      name="maxScore"
                      min="1"
                      max="1000"
                      value={form.maxScore}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="assignment-language-section">
                  <label>Allowed Programming Languages</label>
                  <p>Select the languages students can use.</p>

                  <div className="assignment-language-options">
                    {["javascript", "python", "cpp"].map((language) => (
                      <label
                        className={`assignment-language-option ${
                          form.allowedLanguages.includes(language)
                            ? "selected"
                            : ""
                        }`}
                        key={language}
                      >
                        <input
                          type="checkbox"
                          checked={form.allowedLanguages.includes(language)}
                          onChange={() => toggleLanguage(language)}
                        />
                        <span>
                          {language === "cpp"
                            ? "C++"
                            : language.charAt(0).toUpperCase() + language.slice(1)}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <button className="management-primary-button" type="submit">
                  Create Assignment <span>→</span>
                </button>
              </form>
            </section>

            <section className="assignment-list-section">
              <div className="section-heading">
                <div>
                  <h2>Course Assignments</h2>
                  <p>Manage assignments for the selected course.</p>
                </div>
                <span className="management-total">
                  {assignments.length} Assignments
                </span>
              </div>

              {assignments.length === 0 ? (
                <div className="management-card management-empty">
                  <div>▤</div>
                  <h3>No assignments found</h3>
                  <p>Create your first assignment using the form above.</p>
                </div>
              ) : (
                <div className="assignments-grid">
                  {assignments.map((assignment) => (
                    <article className="assignment-card" key={assignment._id}>
                      <div className="assignment-card-top">
                        <div className="assignment-card-icon">▤</div>
                        <span
                          className={`assignment-status status-${assignment.status}`}
                        >
                          <span />
                          {statusLabel(assignment.status)}
                        </span>
                      </div>

                      <h3>{assignment.title}</h3>
                      <p className="assignment-card-description">
                        {assignment.description}
                      </p>

                      <div className="assignment-detail-row">
                        <span>Due Date</span>
                        <strong>
                          {new Date(assignment.dueDate).toLocaleString()}
                        </strong>
                      </div>

                      <div className="assignment-detail-row">
                        <span>Maximum Score</span>
                        <strong>{assignment.maxScore ?? 100}</strong>
                      </div>

                      <div className="assignment-languages">
                        <span>Languages</span>
                        <div>
                          {assignment.allowedLanguages.map((language) => (
                            <span key={language}>
                              {language === "cpp" ? "C++" : language}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="assignment-actions">
                        {assignment.status === "draft" && (
                          <button
                            className="assignment-publish-button"
                            onClick={() => publishAssignment(assignment._id)}
                          >
                            Publish Assignment
                          </button>
                        )}

                        {assignment.status === "published" && (
                          <button
                            className="assignment-close-button"
                            onClick={() => closeAssignment(assignment._id)}
                          >
                            Close Assignment
                          </button>
                        )}

                        {assignment.status === "closed" && (
                          <button
                            className="assignment-review-button"
                            onClick={() => startPeerReview(assignment._id)}
                          >
                            Start Peer Review
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default InstructorAssignments;
