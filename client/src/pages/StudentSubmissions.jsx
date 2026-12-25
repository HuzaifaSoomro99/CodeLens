import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../services/api";

function StudentSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [retrying, setRetrying] = useState({});

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const response = await api.get("/submissions/my-submissions");
        setSubmissions(response.data.data.submissions || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load submissions"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, []);

  const handleRetryAIReview = async (submissionId) => {
    try {
      setError("");
      setMessage("");

      setRetrying((current) => ({
        ...current,
        [submissionId]: true,
      }));

      const response = await api.post(
        `/submissions/${submissionId}/retry-ai-review`
      );

      const result = response.data.data;

      setSubmissions((current) =>
        current.map((submission) =>
          submission._id === submissionId
            ? {
                ...submission,
                aiScore: result.aiScore,
                aiReview: result.aiReview,
              }
            : submission
        )
      );

      setMessage(
        response.data.message || "AI review generated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to regenerate AI review. Please try again."
      );
    } finally {
      setRetrying((current) => ({
        ...current,
        [submissionId]: false,
      }));
    }
  };

  const completedCount = submissions.filter(
    (item) => item.status === "completed"
  ).length;

  const gradedCount = submissions.filter(
    (item) => item.score !== null && item.score !== undefined
  ).length;

  const reviewedCount = submissions.filter(
    (item) => item.aiScore !== null && item.aiScore !== undefined
  ).length;

  return (
    <AppLayout title="My Submissions">
      <div className="student-submissions-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">STUDENT WORKSPACE</div>
            <h1>My Submissions</h1>
            <p>
              Track your code submissions, AI analysis, execution results
              and instructor feedback.
            </p>
          </div>

          <div className="submission-total-card">
            <strong>{submissions.length}</strong>
            <span>Total Submissions</span>
          </div>
        </section>

        {!loading && (
          <div className="submission-overview-grid">
            <div className="submission-overview-card">
              <span className="submission-overview-icon">⌘</span>
              <div>
                <strong>{submissions.length}</strong>
                <span>Total Submissions</span>
              </div>
            </div>

            <div className="submission-overview-card">
              <span className="submission-overview-icon submission-icon-green">✓</span>
              <div>
                <strong>{completedCount}</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="submission-overview-card">
              <span className="submission-overview-icon submission-icon-purple">✧</span>
              <div>
                <strong>{reviewedCount}</strong>
                <span>AI Reviewed</span>
              </div>
            </div>

            <div className="submission-overview-card">
              <span className="submission-overview-icon submission-icon-blue">★</span>
              <div>
                <strong>{gradedCount}</strong>
                <span>Graded</span>
              </div>
            </div>
          </div>
        )}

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
          <div className="management-loading">
            <div className="spinner-border text-primary" role="status" />
            <p>Loading submissions...</p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="management-card management-empty">
            <div>⌘</div>
            <h3>No submissions yet</h3>
            <p>
              Your assignment submissions will appear here after you submit
              your code.
            </p>
          </div>
        ) : (
          <section className="student-submission-list">
            <div className="submission-list-heading">
              <div>
                <h2>Submission History</h2>
                <p>Review your submitted assignments and their results.</p>
              </div>
              <span>{submissions.length} Records</span>
            </div>

            {submissions.map((submission) => (
              <article className="student-submission-card" key={submission._id}>
                <div className="submission-card-header">
                  <div className="submission-title-area">
                    <div className="submission-assignment-icon">⌘</div>
                    <div>
                      <h3>
                        {submission.assignment?.title || "Assignment"}
                      </h3>
                      <div className="submission-meta">
                        <span>
                          Language: {submission.language || "Unknown"}
                        </span>
                        <span>
                          Submitted:{" "}
                          {submission.submittedAt
                            ? new Date(submission.submittedAt).toLocaleString()
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`submission-status submission-status-${submission.status}`}
                  >
                    {submission.status || "Unknown"}
                  </span>
                </div>

                <div className="submission-code-section">
                  <div className="submission-section-heading">
                    <h4>Your Source Code</h4>
                    <span>{submission.language || "Code"}</span>
                  </div>

                  <div className="submission-code-editor">
                    <pre>
                      <code>
                        {submission.sourceCode || "No source code available."}
                      </code>
                    </pre>
                  </div>
                </div>

                <div className="submission-output-grid">
                  <div className="submission-output-section">
                    <h4>
                      <span className="output-indicator" />
                      Execution Output
                    </h4>
                    <pre>
                      {submission.executionOutput || "No output available."}
                    </pre>
                  </div>

                  {submission.executionError && (
                    <div className="submission-output-section submission-error-output">
                      <h4>
                        <span className="error-indicator" />
                        Execution Error
                      </h4>
                      <pre>{submission.executionError}</pre>
                    </div>
                  )}
                </div>

                <section className="submission-ai-section">
                  <div className="submission-section-heading">
                    <div>
                      <h4>AI Code Quality Assessment</h4>
                      <p>Automated analysis of your submitted code.</p>
                    </div>
                    <span className="submission-ai-label">AI ANALYSIS</span>
                  </div>

                  <div className="submission-ai-score">
                    <div>
                      <span>AI Code Quality Score</span>
                      <strong>
                        {submission.aiScore != null
                          ? `${submission.aiScore}/100`
                          : "Not generated"}
                      </strong>
                    </div>

                    <div className="submission-score-track">
                      <div
                        style={{
                          width: `${
                            submission.aiScore != null
                              ? Math.min(100, Math.max(0, Number(submission.aiScore)))
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="submission-ai-review">
                    <h5>AI Code Review</h5>
                    <p>
                      {submission.aiReview ||
                        "AI review is not available."}
                    </p>
                  </div>

                  {submission.aiScore == null && (
                    <div className="submission-ai-action">
                      <button
                        type="button"
                        className="peer-submit-button"
                        disabled={retrying[submission._id]}
                        onClick={() =>
                          handleRetryAIReview(submission._id)
                        }
                      >
                        {retrying[submission._id]
                          ? "Generating AI Review..."
                          : "Generate AI Review"}
                        {!retrying[submission._id] && <span>→</span>}
                      </button>

                      <small>
                        Generate your AI code quality assessment.
                      </small>
                    </div>
                  )}
                </section>

                <section className="submission-instructor-section">
                  <div className="submission-section-heading">
                    <div>
                      <h4>Instructor Assignment Result</h4>
                      <p>Official grading and feedback from your instructor.</p>
                    </div>
                    <span className="submission-instructor-label">
                      INSTRUCTOR
                    </span>
                  </div>

                  {submission.score !== null &&
                  submission.score !== undefined ? (
                    <div className="submission-grade-result">
                      <div className="submission-grade-score">
                        <strong>{submission.score}</strong>
                        <span>
                          / {submission.assignment?.maxScore || 100}
                        </span>
                      </div>

                      <div className="submission-grade-feedback">
                        <span>Instructor Feedback</span>
                        <p>
                          {submission.feedback || "No additional feedback."}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="submission-waiting-grade">
                      <span>◷</span>
                      Waiting for instructor grading.
                    </div>
                  )}
                </section>
              </article>
            ))}
          </section>
        )}
      </div>
    </AppLayout>
  );
}

export default StudentSubmissions;
