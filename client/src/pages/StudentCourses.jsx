import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../services/api";

function StudentCourses() {
  const [courses, setCourses] = useState([]);
  const [courseCode, setCourseCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchCourses = async () => {
    try {
      const response = await api.get("/enrollments/my-courses");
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

  const handleJoinCourse = async (e) => {
    e.preventDefault();
    if (!courseCode.trim()) return;

    try {
      setJoining(true);
      setError("");
      setMessage("");

      const response = await api.post("/enrollments/enroll", {
        code: courseCode.trim().toUpperCase(),
      });

      setMessage(response.data.message || "Course joined successfully!");
      setCourseCode("");
      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to join course");
    } finally {
      setJoining(false);
    }
  };

  return (
    <AppLayout title="My Courses">
      <div className="student-courses-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">STUDENT WORKSPACE</div>
            <h1>My Courses</h1>
            <p>Access your enrolled courses and programming assignments.</p>
          </div>

          <div className="student-course-total">
            <strong>{courses.length}</strong>
            <span>Enrolled Courses</span>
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

        <section className="student-join-course-card">
          <div className="student-join-course-intro">
            <div className="student-join-course-icon">+</div>
            <div>
              <h2>Join a Course</h2>
              <p>
                Enter the course code shared by your instructor to enroll.
              </p>
            </div>
          </div>

          <form onSubmit={handleJoinCourse}>
            <label htmlFor="course-code">Course Enrollment Code</label>
            <div className="student-join-course-controls">
              <input
                id="course-code"
                type="text"
                placeholder="e.g. WEB101"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                required
              />

              <button type="submit" disabled={joining}>
                {joining ? "Joining..." : "Join Course"}
                {!joining && <span>→</span>}
              </button>
            </div>
            <small>Make sure you enter the correct code provided by your instructor.</small>
          </form>
        </section>

        <section className="student-enrolled-section">
          <div className="student-enrolled-heading">
            <div>
              <h2>Enrolled Courses</h2>
              <p>Your available learning workspace.</p>
            </div>
            <span>{courses.length} Courses</span>
          </div>

          {loading ? (
            <div className="management-loading">
              <div className="spinner-border text-primary" role="status" />
              <p>Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="management-card management-empty student-empty-courses">
              <div>▣</div>
              <h3>No courses yet</h3>
              <p>
                Join your first course using the enrollment code provided by
                your instructor.
              </p>
            </div>
          ) : (
            <div className="student-courses-grid">
              {courses.map((course, index) => (
                <article className="student-course-card" key={course._id}>
                  <div className="student-course-card-top">
                    <div className={`student-course-card-icon student-course-icon-${index % 4}`}>
                      ▣
                    </div>
                    <span className="student-course-enrolled">
                      <span /> Enrolled
                    </span>
                  </div>

                  <span className="student-course-code">{course.code}</span>

                  <h3>{course.title}</h3>

                  <p>
                    {course.description || "No course description available."}
                  </p>

                  <div className="student-course-card-footer">
                    <span>Course Workspace</span>
                    <Link
                      to={`/student/courses/${course._id}/assignments`}
                    >
                      View Assignments <span>→</span>
                    </Link>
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

export default StudentCourses;
