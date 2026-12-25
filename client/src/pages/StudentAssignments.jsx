import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../services/api";

function StudentAssignments() {
  const { courseId } = useParams();

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/student/assignments/courses/${courseId}`
        );

        setAssignments(response.data.data.assignments || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load assignments"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [courseId]);

  return (
    <AppLayout title="Course Assignments">
      <div className="student-assignments-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">STUDENT WORKSPACE</div>
            <h1>Course Assignments</h1>
            <p>Complete and submit your programming assignments.</p>
          </div>

          <Link
            to="/student/courses"
            className="student-back-courses-link"
          >
            <span>←</span> My Courses
          </Link>
        </section>

        <section className="student-assignment-overview">
          <div>
            <span className="student-assignment-overview-icon">▤</span>
            <div>
              <strong>{assignments.length}</strong>
              <span>Published Assignments</span>
            </div>
          </div>
          <p>Assignments available in this course.</p>
        </section>

        {error && (
          <div className="management-alert management-alert-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="management-loading">
            <div className="spinner-border text-primary" role="status" />
            <p>Loading assignments...</p>
          </div>
        ) : !error && assignments.length === 0 ? (
          <div className="management-card management-empty student-no-assignments">
            <div>▤</div>
            <h3>No assignments available</h3>
            <p>
              Your instructor has not published any assignments for this
              course yet.
            </p>
            <Link to="/student/courses" className="student-back-courses-link">
              Return to My Courses
            </Link>
          </div>
        ) : (
          <section className="student-assignment-grid">
            {assignments.map((assignment) => (
              <article className="student-assignment-card" key={assignment._id}>
                <div className="student-assignment-card-top">
                  <div className="student-assignment-icon">{"</>"}</div>
                  <span className="student-assignment-published">
                    <span /> Published
                  </span>
                </div>

                <h2>{assignment.title}</h2>
                <p className="student-assignment-description">
                  {assignment.description || "No description provided."}
                </p>

                <div className="student-assignment-details">
                  <div>
                    <span className="assignment-detail-icon">◷</span>
                    <div>
                      <span>Due Date</span>
                      <strong>
                        {new Date(assignment.dueDate).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  <div>
                    <span className="assignment-detail-icon">◎</span>
                    <div>
                      <span>Maximum Score</span>
                      <strong>{assignment.maxScore} points</strong>
                    </div>
                  </div>
                </div>

                <div className="student-assignment-languages">
                  <span>Supported Languages</span>
                  <div>
                    {assignment.allowedLanguages.map((language) => (
                      <span key={language}>
                        {language === "javascript"
                          ? "JavaScript"
                          : language === "python"
                          ? "Python"
                          : language === "cpp"
                          ? "C++"
                          : language}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  to={`/student/assignments/${assignment._id}`}
                  className="student-open-assignment"
                >
                  Open Assignment <span>→</span>
                </Link>
              </article>
            ))}
          </section>
        )}
      </div>
    </AppLayout>
  );
}

export default StudentAssignments;
