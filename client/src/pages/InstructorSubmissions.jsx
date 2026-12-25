import { useEffect, useState } from "react";
import api from "../services/api";
import AppLayout from "../components/AppLayout";

function ScoreCard({ title, score, description }) {
  return (
    <div className="submission-score-card">
      <div className="submission-score-title">{title}</div>
      <div className="submission-score-value">
        {score !== null && score !== undefined ? `${score}/100` : "N/A"}
      </div>
      <div className="submission-score-description">{description}</div>
    </div>
  );
}

function InstructorSubmissions() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedAssignment, setSelectedAssignment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [grading, setGrading] = useState({});

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await api.get("/courses");
        const list = response.data.data.courses || [];
        setCourses(list);

        if (list.length) {
          setSelectedCourse(list[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load courses");
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  useEffect(() => {
    const loadAssignments = async () => {
      if (!selectedCourse) {
        setAssignments([]);
        setSelectedAssignment("");
        return;
      }

      try {
        setError("");
        const response = await api.get(
          `/assignments/courses/${selectedCourse}`
        );

        const list = response.data.data.assignments || [];
        setAssignments(list);
        setSelectedAssignment(list[0]?._id || "");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load assignments");
      }
    };

    loadAssignments();
  }, [selectedCourse]);

  const fetchSubmissions = async (assignmentId) => {
    if (!assignmentId) {
      setSubmissions([]);
      return;
    }

    try {
      setError("");

      const response = await api.get(
        `/instructor/submissions/assignment/${assignmentId}`
      );

      const list = response.data.data.submissions || [];
      setSubmissions(list);

      setGrading((current) => {
        const updated = { ...current };

        list.forEach((submission) => {
          updated[submission._id] = {
            score: submission.score ?? "",
            feedback: submission.feedback || "",
          };
        });

        return updated;
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load submissions");
    }
  };

  useEffect(() => {
    fetchSubmissions(selectedAssignment);
  }, [selectedAssignment]);

  const updateGrading = (id, field, value) => {
    setGrading((current) => ({
      ...current,
      [id]: {
        ...current[id],
        [field]: value,
      },
    }));
  };

  const handleGrade = async (submission) => {
    const values = grading[submission._id];

    if (values?.score === "" || values?.score === undefined) {
      setError("Please enter a score.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await api.patch(
        `/instructor/submissions/${submission._id}/grade`,
        {
          score: Number(values.score),
          feedback: values.feedback,
        }
      );

      setMessage(response.data.message || "Submission graded successfully");
      await fetchSubmissions(selectedAssignment);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to grade submission");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";
    return new Date(date).toLocaleString();
  };

  const selectedAssignmentData = assignments.find(
    (item) => item._id === selectedAssignment
  );

  const maxScore = selectedAssignmentData?.maxScore || 100;

  return (
    <AppLayout title="Submissions">
      <div className="instructor-submissions-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">INSTRUCTOR WORKSPACE</div>
            <h1>Student Submissions</h1>
            <p>
              Review submitted code, AI analysis, peer reviews and student
              performance.
            </p>
          </div>

          <div className="submission-overview-count">
            <strong>{submissions.length}</strong>
            <span>Submissions</span>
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
            <h3>No courses found</h3>
            <p>Create a course before reviewing student submissions.</p>
          </div>
        ) : (
          <>
            <section className="management-card submission-filter-card">
              <div className="management-card-header">
                <div className="management-card-icon">⌕</div>
                <div>
                  <h2>Filter Submissions</h2>
                  <p>Select a course and assignment to view submissions.</p>
                </div>
              </div>

              <div className="submission-filter-grid">
                <div className="management-form-group">
                  <label htmlFor="submission-course">Select Course</label>
                  <select
                    id="submission-course"
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                  >
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.code} - {course.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="management-form-group">
                  <label htmlFor="submission-assignment">
                    Select Assignment
                  </label>
                  <select
                    id="submission-assignment"
                    value={selectedAssignment}
                    onChange={(e) => setSelectedAssignment(e.target.value)}
                    disabled={!assignments.length}
                  >
                    {assignments.length === 0 ? (
                      <option value="">No assignments available</option>
                    ) : (
                      assignments.map((assignment) => (
                        <option key={assignment._id} value={assignment._id}>
                          {assignment.title} ({assignment.status})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            </section>

            {!assignments.length ? (
              <div className="management-card management-empty">
                <div>▤</div>
                <h3>No assignments found</h3>
                <p>This course does not have any assignments yet.</p>
              </div>
            ) : !submissions.length ? (
              <div className="management-card management-empty">
                <div>⌘</div>
                <h3>No submissions yet</h3>
                <p>
                  Students have not submitted this assignment yet. Submissions
                  will appear here when available.
                </p>
              </div>
            ) : (
              <section className="submission-results-section">
                <div className="section-heading submission-results-heading">
                  <div>
                    <h2>Submitted Work</h2>
                    <p>
                      {selectedAssignmentData?.title || "Selected Assignment"}
                    </p>
                  </div>
                  <span className="management-total">
                    {submissions.length} Submissions
                  </span>
                </div>

                {submissions.map((submission, index) => {
                  const values = grading[submission._id] || {};
                  const peerReviews = submission.peerReviews || [];

                  return (
                    <article
                      className="submission-review-card"
                      key={submission._id}
                    >
                      <div className="submission-student-header">
                        <div className="submission-student-identity">
                          <div className="submission-student-avatar">
                            {submission.student?.name
                              ?.charAt(0)
                              ?.toUpperCase() || "S"}
                          </div>

                          <div>
                            <h3>
                              {submission.student?.name || "Student"}
                            </h3>
                            <p>
                              {submission.student?.email || "Email unavailable"}
                            </p>
                            <span>
                              Submission #{index + 1} ·{" "}
                              {formatDate(submission.submittedAt)}
                            </span>
                          </div>
                        </div>

                        <div className="submission-header-badges">
                          <span className="submission-language-badge">
                            {submission.language}
                          </span>
                          <span
                            className={`submission-execution-status ${
                              submission.status === "completed"
                                ? "execution-success"
                                : "execution-failed"
                            }`}
                          >
                            {submission.status}
                          </span>
                        </div>
                      </div>

                      <section className="submission-content-section">
                        <div className="submission-section-heading">
                          <div>
                            <span className="submission-section-icon">{"</>"}</span>
                            <h4>Submitted Code</h4>
                          </div>
                        </div>

                        <pre className="submission-code-block">
                          <code>{submission.sourceCode}</code>
                        </pre>
                      </section>

                      <section className="submission-content-section">
                        <div className="submission-section-heading">
                          <div>
                            <span className="submission-section-icon">⌘</span>
                            <h4>Execution Output</h4>
                          </div>
                        </div>

                        <pre className="submission-output-block">
                          {submission.executionOutput || "No output"}
                        </pre>

                        {submission.executionError && (
                          <div className="submission-error-output">
                            <h5>Execution Error</h5>
                            <pre>{submission.executionError}</pre>
                          </div>
                        )}
                      </section>

                      <section className="submission-analysis-panel">
                        <div className="submission-panel-heading">
                          <div>
                            <span className="submission-section-icon">✧</span>
                            <div>
                              <h4>AI Code Quality Assessment</h4>
                              <p>
                                Independent AI analysis of the submitted code.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="submission-score-grid">
                          <ScoreCard
                            title="AI Code Quality Score"
                            score={submission.aiScore}
                            description="AI assessment of submitted code"
                          />
                        </div>

                        <h5 className="submission-subheading">
                          AI Independent Code Review
                        </h5>
                        <div className="submission-text-panel">
                          {submission.aiReview ||
                            "AI review not available."}
                        </div>
                      </section>

                      <section className="submission-analysis-panel peer-review-panel">
                        <div className="submission-panel-heading">
                          <div>
                            <span className="submission-section-icon">♧</span>
                            <div>
                              <h4>Anonymous Peer Review Records</h4>
                              <p>
                                Review activity and AI evaluation details.
                              </p>
                            </div>
                          </div>

                          <span className="peer-review-count">
                            {peerReviews.length} Review(s)
                          </span>
                        </div>

                        {peerReviews.length === 0 ? (
                          <div className="submission-inline-empty">
                            No peer reviews available for this submission yet.
                          </div>
                        ) : (
                          peerReviews.map((review, reviewIndex) => (
                            <div
                              className="peer-review-record"
                              key={review._id || reviewIndex}
                            >
                              <div className="peer-review-record-header">
                                <div>
                                  <h5>Peer Review #{reviewIndex + 1}</h5>
                                  <p>
                                    Reviewer:{" "}
                                    {review.reviewer?.name || "Unknown"} (
                                    {review.reviewer?.email || "No email"})
                                  </p>
                                </div>

                                <span
                                  className={`peer-review-status ${
                                    review.status === "completed"
                                      ? "peer-status-completed"
                                      : "peer-status-pending"
                                  }`}
                                >
                                  {review.status || "pending"}
                                </span>
                              </div>

                              <div className="peer-review-date">
                                Reviewed: {formatDate(review.reviewedAt)}
                              </div>

                              <div className="submission-score-grid peer-score-grid">
                                <ScoreCard
                                  title="AI Peer Review Score"
                                  score={review.reviewScore}
                                  description="Quality, accuracy and authenticity of peer review"
                                />
                                <ScoreCard
                                  title="Student Rating"
                                  score={review.rating}
                                  description="Rating provided by peer reviewer"
                                />
                              </div>

                              <div className="peer-review-text-grid">
                                <div>
                                  <h6>Strengths</h6>
                                  <div className="submission-text-panel">
                                    {review.strengths || "Not provided"}
                                  </div>
                                </div>

                                <div>
                                  <h6>Areas for Improvement</h6>
                                  <div className="submission-text-panel">
                                    {review.improvements || "Not provided"}
                                  </div>
                                </div>

                                <div>
                                  <h6>Suggestions</h6>
                                  <div className="submission-text-panel">
                                    {review.suggestions || "Not provided"}
                                  </div>
                                </div>
                              </div>

                              <div className="peer-followup-section">
                                <h6>AI Follow-up Questions & Answers</h6>

                                {!review.followUpQuestions?.length ? (
                                  <div className="submission-inline-empty">
                                    No follow-up questions available.
                                  </div>
                                ) : (
                                  review.followUpQuestions.map(
                                    (item, questionIndex) => (
                                      <div
                                        className="peer-followup-item"
                                        key={questionIndex}
                                      >
                                        <p>
                                          <strong>
                                            Q{questionIndex + 1}:
                                          </strong>{" "}
                                          {item.question}
                                        </p>
                                        <p>
                                          <strong>Answer:</strong>{" "}
                                          {item.answer || "Not answered yet"}
                                        </p>
                                      </div>
                                    )
                                  )
                                )}
                              </div>

                              <div className="peer-review-text-grid peer-ai-evaluation">
                                <div>
                                  <h6>AI Peer Review Evaluation</h6>
                                  <div className="submission-text-panel">
                                    {review.aiEvaluation ||
                                      "AI evaluation not available yet."}
                                  </div>
                                </div>

                                <div>
                                  <h6>
                                    AI Independent Review (Comparison Baseline)
                                  </h6>
                                  <div className="submission-text-panel">
                                    {review.aiBaselineReview ||
                                      "AI baseline review will appear after the reviewer completes follow-up answers."}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </section>

                      <section className="submission-grading-panel">
                        <div className="submission-panel-heading">
                          <div>
                            <span className="submission-section-icon">✓</span>
                            <div>
                              <h4>Instructor Assignment Grading</h4>
                              <p>
                                Official assignment score. AI scores are
                                separate and do not automatically determine
                                this grade.
                              </p>
                            </div>
                          </div>
                        </div>

                        {submission.status !== "completed" ? (
                          <div className="submission-inline-empty">
                            Only successfully executed submissions can be
                            graded.
                          </div>
                        ) : (
                          <>
                            <div className="submission-grading-grid">
                              <div className="management-form-group">
                                <label>
                                  Assignment Score (Maximum: {maxScore})
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max={maxScore}
                                  value={values.score}
                                  onChange={(e) =>
                                    updateGrading(
                                      submission._id,
                                      "score",
                                      e.target.value
                                    )
                                  }
                                />
                              </div>

                              <div className="management-form-group">
                                <label>Instructor Feedback</label>
                                <textarea
                                  rows="4"
                                  maxLength="5000"
                                  value={values.feedback}
                                  onChange={(e) =>
                                    updateGrading(
                                      submission._id,
                                      "feedback",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Write feedback for the student..."
                                />
                              </div>
                            </div>

                            <div className="submission-grade-footer">
                              <button
                                className="submission-save-grade"
                                onClick={() => handleGrade(submission)}
                              >
                                Save Grade <span>→</span>
                              </button>

                              {submission.score !== null &&
                                submission.score !== undefined && (
                                  <span className="submission-current-grade">
                                    Current Instructor Score:{" "}
                                    {submission.score}/{maxScore}
                                  </span>
                                )}
                            </div>
                          </>
                        )}
                      </section>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default InstructorSubmissions;
