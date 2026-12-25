import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../services/api";

function StudentAssignmentDetail() {
  const { assignmentId } = useParams();

  const [assignment, setAssignment] = useState(null);
  const [language, setLanguage] = useState("");
  const [sourceCode, setSourceCode] = useState("");
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        const response = await api.get(
          `/student/assignments/${assignmentId}`
        );

        const data = response.data.data.assignment;
        setAssignment(data);
        setLanguage(data.allowedLanguages[0] || "");
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load assignment"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignment();
  }, [assignmentId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmission(null);

    if (!sourceCode.trim()) {
      setError("Please enter your source code.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post(
        `/submissions/${assignmentId}`,
        {
          language,
          sourceCode,
        }
      );

      setSubmission(response.data.data.submission);
      setMessage(response.data.message || "Code submitted successfully");
      setSourceCode("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit code"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Assignment Details">
        <div className="management-loading">
          <div className="spinner-border text-primary" role="status" />
          <p>Loading assignment...</p>
        </div>
      </AppLayout>
    );
  }

  if (!assignment) {
    return (
      <AppLayout title="Assignment Details">
        <div className="management-card student-detail-not-found">
          <div>!</div>
          <h2>Assignment not found</h2>
          <p>{error || "This assignment could not be loaded."}</p>
          <Link to="/student/courses" className="student-detail-back">
            Back to My Courses
          </Link>
        </div>
      </AppLayout>
    );
  }

  const deadlinePassed = new Date(assignment.dueDate) <= new Date();

  return (
    <AppLayout title="Assignment Details">
      <div className="student-detail-page">
        <Link
          to={`/student/courses/${assignment.course}/assignments`}
          className="student-detail-back"
        >
          <span>←</span> Back to Assignments
        </Link>

        <section className="student-detail-hero">
          <div className="dashboard-eyebrow">PROGRAMMING ASSIGNMENT</div>
          <div className="student-detail-title-row">
            <div>
              <h1>{assignment.title}</h1>
              <p>{assignment.description}</p>
            </div>
            <span className="student-detail-published">
              <span /> Published
            </span>
          </div>

          <div className="student-detail-meta">
            <div>
              <span>◷</span>
              <div>
                <small>Due Date</small>
                <strong>
                  {new Date(assignment.dueDate).toLocaleString()}
                </strong>
              </div>
            </div>

            <div>
              <span>◎</span>
              <div>
                <small>Maximum Score</small>
                <strong>{assignment.maxScore} points</strong>
              </div>
            </div>

            <div>
              <span>{"</>"}</span>
              <div>
                <small>Languages</small>
                <strong>
                  {assignment.allowedLanguages
                    .map((item) =>
                      item === "cpp"
                        ? "C++"
                        : item === "javascript"
                        ? "JavaScript"
                        : item === "python"
                        ? "Python"
                        : item
                    )
                    .join(", ")}
                </strong>
              </div>
            </div>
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

        {deadlinePassed ? (
          <div className="student-deadline-alert">
            <span>◷</span>
            <div>
              <strong>Submission deadline has passed</strong>
              <p>This assignment is no longer accepting submissions.</p>
            </div>
          </div>
        ) : (
          <section className="student-code-editor-card">
            <div className="student-editor-heading">
              <div>
                <div className="student-editor-icon">{"</>"}</div>
                <div>
                  <h2>Submit Your Code</h2>
                  <p>Write or paste your solution below.</p>
                </div>
              </div>
              <span className="student-editor-limit">MAX 100,000 CHARACTERS</span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="student-language-field">
                <label htmlFor="student-language">Programming Language</label>
                <select
                  id="student-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  required
                >
                  {assignment.allowedLanguages.map((item) => (
                    <option key={item} value={item}>
                      {item === "cpp"
                        ? "C++"
                        : item === "javascript"
                        ? "JavaScript"
                        : item === "python"
                        ? "Python"
                        : item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="student-source-code-field">
                <div className="student-code-toolbar">
                  <div>
                    <span />
                    <span />
                    <span />
                    <strong>source code</strong>
                  </div>
                  <span>{sourceCode.length.toLocaleString()} / 100,000</span>
                </div>

                <textarea
                  value={sourceCode}
                  onChange={(e) => setSourceCode(e.target.value)}
                  placeholder="// Write or paste your code here..."
                  maxLength={100000}
                  required
                  spellCheck="false"
                  autoCapitalize="off"
                  autoComplete="off"
                />
              </div>

              <div className="student-submit-footer">
                <p>
                  <span>ⓘ</span> Your code will be executed and reviewed by AI.
                </p>

                <button
                  type="submit"
                  className="student-submit-code-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    "Executing and Reviewing..."
                  ) : (
                    <>Submit Code <span>→</span></>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {submission && (
          <section className="student-submission-result">
            <div className="student-result-heading">
              <div>
                <div className="dashboard-eyebrow">SUBMISSION REPORT</div>
                <h2>Submission Result</h2>
                <p>Your code execution and AI review results.</p>
              </div>

              <span
                className={`student-result-status ${
                  submission.status === "completed"
                    ? "result-completed"
                    : "result-failed"
                }`}
              >
                <span />
                {submission.status}
              </span>
            </div>

            <div className="student-result-language">
              <span>Programming Language</span>
              <strong>
                {submission.language === "cpp"
                  ? "C++"
                  : submission.language === "javascript"
                  ? "JavaScript"
                  : submission.language === "python"
                  ? "Python"
                  : submission.language}
              </strong>
            </div>

            <div className="student-result-section">
              <div className="student-result-section-title">
                <span>⌘</span>
                <h3>Execution Output</h3>
              </div>
              <pre className="student-output-block">
                {submission.executionOutput || "No output"}
              </pre>
            </div>

            {submission.executionError && (
              <div className="student-result-section">
                <div className="student-result-section-title result-error-title">
                  <span>!</span>
                  <h3>Execution Error</h3>
                </div>
                <pre className="student-output-block student-error-output">
                  {submission.executionError}
                </pre>
              </div>
            )}

            <div className="student-result-section">
              <div className="student-result-section-title">
                <span>✧</span>
                <h3>AI Code Review</h3>
              </div>
              <div className="student-ai-review">
                <p>
                  {submission.aiReview ||
                    "AI review is currently unavailable."}
                </p>
              </div>
            </div>

            <div className="student-result-note">
              <span>ⓘ</span>
              Your instructor can review and grade this submission.
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}

export default StudentAssignmentDetail;
