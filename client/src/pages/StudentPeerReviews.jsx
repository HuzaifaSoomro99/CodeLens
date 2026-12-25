import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../services/api";

function StudentPeerReviews() {
  const [reviews, setReviews] = useState([]);
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);

  const [rating, setRating] = useState(5);
  const [strengths, setStrengths] = useState("");
  const [improvements, setImprovements] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [answers, setAnswers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadReviews = async () => {
    try {
      setError("");

      const [assignedRes, resultsRes] = await Promise.all([
        api.get("/peer-reviews/assigned"),
        api.get("/peer-reviews/my-results"),
      ]);

      setReviews(assignedRes.data.data.reviews || []);
      setResults(resultsRes.data.data.reviews || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load peer reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const selectReview = (review) => {
    setSelected(review);
    setError("");
    setMessage("");

    setRating(review.rating || 5);
    setStrengths(review.strengths || "");
    setImprovements(review.improvements || "");
    setSuggestions(review.suggestions || "");

    setAnswers(
      review.followUpQuestions?.map((item) => item.answer || "") || []
    );
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selected) return;

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await api.post(`/peer-reviews/${selected._id}/submit`, {
        rating,
        strengths,
        improvements,
        suggestions,
      });

      setMessage("Review submitted. Please answer the follow-up questions.");
      setSelected(null);
      await loadReviews();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAnswers = async (e) => {
    e.preventDefault();
    if (!selected) return;

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await api.post(`/peer-reviews/${selected._id}/follow-up`, {
        answers,
      });

      setMessage("Answers submitted. Your AI evaluation is ready.");
      setSelected(null);
      setAnswers([]);

      await loadReviews();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit follow-up answers."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout title="Peer Reviews">
      <div className="student-peer-page">
        <section className="management-heading">
          <div>
            <div className="dashboard-eyebrow">STUDENT WORKSPACE</div>
            <h1>Anonymous Peer Reviews</h1>
            <p>
              Review another student's code, answer AI follow-up questions,
              and receive an evaluation of your review.
            </p>
          </div>

          <div className="peer-review-total">
            <strong>{reviews.length}</strong>
            <span>Pending Tasks</span>
          </div>
        </section>

        {message && (
          <div className="management-alert management-alert-success">
            {message}
          </div>
        )}

        {error && (
          <div className="management-alert management-alert-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="management-loading">
            <div className="spinner-border text-primary" role="status" />
            <p>Loading peer reviews...</p>
          </div>
        ) : (
          <>
            <section className="peer-assigned-section">
              <div className="peer-section-heading">
                <div>
                  <h2>Assigned Reviews</h2>
                  <p>Review the assigned code and complete your tasks.</p>
                </div>
                <span>{reviews.length} Pending</span>
              </div>

              {reviews.length === 0 ? (
                <div className="management-card management-empty">
                  <div>✧</div>
                  <h3>No pending reviews</h3>
                  <p>You don't have any peer reviews assigned right now.</p>
                </div>
              ) : (
                <div className="peer-assigned-grid">
                  {reviews.map((review) => (
                    <button
                      type="button"
                      key={review._id}
                      className={`peer-assigned-card ${
                        selected?._id === review._id ? "peer-card-selected" : ""
                      }`}
                      onClick={() => selectReview(review)}
                    >
                      <div className="peer-assigned-card-top">
                        <div className="peer-assignment-icon">⌘</div>
                        <span
                          className={`peer-task-status ${
                            review.status === "follow_up_pending"
                              ? "peer-status-followup"
                              : "peer-status-pending"
                          }`}
                        >
                          {review.status === "follow_up_pending"
                            ? "Follow-up Questions"
                            : "Review Pending"}
                        </span>
                      </div>

                      <h3>{review.assignment?.title || "Assignment"}</h3>

                      <p>
                        Language:{" "}
                        <strong>
                          {review.submission?.language || "Unknown"}
                        </strong>
                      </p>

                      <div className="peer-open-task">
                        {review.status === "follow_up_pending"
                          ? "Answer Questions"
                          : "Review Code"}
                        <span>→</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {selected && (
              <section className="peer-workspace">
                <div className="peer-workspace-heading">
                  <div>
                    <div className="dashboard-eyebrow">REVIEW WORKSPACE</div>
                    <h2>{selected.assignment?.title || "Assignment"}</h2>
                    <p>{selected.assignment?.description}</p>
                  </div>

                  <button
                    type="button"
                    className="peer-close-button"
                    onClick={() => setSelected(null)}
                    disabled={submitting}
                  >
                    ✕
                  </button>
                </div>

                <div className="peer-anonymous-note">
                  <span>◉</span>
                  Anonymous Review — Student identity is hidden.
                </div>

                <div className="peer-code-section">
                  <div className="peer-code-heading">
                    <div>
                      <h3>Submitted Source Code</h3>
                      <p>Review the code carefully before submitting feedback.</p>
                    </div>
                    <span>
                      {selected.submission?.language || "Unknown"}
                    </span>
                  </div>

                  <div className="peer-code-editor">
                    <pre>
                      <code>
                        {selected.submission?.sourceCode ||
                          "No source code available."}
                      </code>
                    </pre>
                  </div>
                </div>

                {selected.status === "pending" && (
                  <form
                    className="peer-review-form"
                    onSubmit={handleSubmitReview}
                  >
                    <div className="peer-form-heading">
                      <div>
                        <h3>Your Anonymous Feedback</h3>
                        <p>Provide constructive feedback about the code.</p>
                      </div>
                      <span>STEP 1</span>
                    </div>

                    <div className="peer-rating-field">
                      <label htmlFor="peer-rating">Code Rating</label>
                      <select
                        id="peer-rating"
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                      >
                        {[5, 4, 3, 2, 1].map((value) => (
                          <option key={value} value={value}>
                            {value} / 5
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="peer-form-grid">
                      <div className="peer-form-field">
                        <label htmlFor="peer-strengths">Strengths</label>
                        <textarea
                          id="peer-strengths"
                          rows="4"
                          value={strengths}
                          onChange={(e) => setStrengths(e.target.value)}
                          placeholder="What did the code do well?"
                          required
                        />
                      </div>

                      <div className="peer-form-field">
                        <label htmlFor="peer-improvements">
                          Areas for Improvement
                        </label>
                        <textarea
                          id="peer-improvements"
                          rows="4"
                          value={improvements}
                          onChange={(e) => setImprovements(e.target.value)}
                          placeholder="What can be improved?"
                          required
                        />
                      </div>
                    </div>

                    <div className="peer-form-field">
                      <label htmlFor="peer-suggestions">
                        Suggestions <span>Optional</span>
                      </label>
                      <textarea
                        id="peer-suggestions"
                        rows="3"
                        value={suggestions}
                        onChange={(e) => setSuggestions(e.target.value)}
                        placeholder="Share suggestions for better code quality."
                      />
                    </div>

                    <button
                      className="peer-submit-button"
                      type="submit"
                      disabled={submitting}
                    >
                      {submitting ? "Submitting..." : "Submit Review"}
                      {!submitting && <span>→</span>}
                    </button>
                  </form>
                )}

                {selected.status === "follow_up_pending" && (
                  <form
                    className="peer-review-form"
                    onSubmit={handleSubmitAnswers}
                  >
                    <div className="peer-form-heading">
                      <div>
                        <h3>AI Follow-up Questions</h3>
                        <p>
                          Answer all questions to demonstrate your understanding
                          of the submitted code.
                        </p>
                      </div>
                      <span>STEP 2</span>
                    </div>

                    {selected.followUpQuestions?.map((item, index) => (
                      <div className="peer-question-card" key={index}>
                        <label htmlFor={`peer-answer-${index}`}>
                          <span>QUESTION {index + 1}</span>
                          {item.question}
                        </label>

                        <textarea
                          id={`peer-answer-${index}`}
                          rows="4"
                          value={answers[index] || ""}
                          onChange={(e) => {
                            const updated = [...answers];
                            updated[index] = e.target.value;
                            setAnswers(updated);
                          }}
                          placeholder="Write your answer..."
                          required
                        />
                      </div>
                    ))}

                    <button
                      className="peer-submit-button"
                      type="submit"
                      disabled={submitting}
                    >
                      {submitting ? "Evaluating..." : "Submit Answers"}
                      {!submitting && <span>→</span>}
                    </button>
                  </form>
                )}
              </section>
            )}

            <section className="peer-results-section">
              <div className="peer-section-heading">
                <div>
                  <h2>My Review Results</h2>
                  <p>Explore your completed peer review evaluations.</p>
                </div>
                <span>{results.length} Completed</span>
              </div>

              {results.length === 0 ? (
                <div className="management-card management-empty">
                  <div>◈</div>
                  <h3>No completed evaluations yet</h3>
                  <p>
                    Your AI review evaluations will appear here after you
                    complete the review process.
                  </p>
                </div>
              ) : (
                <div className="peer-results-list">
                  {results.map((review) => (
                    <article className="peer-result-card" key={review._id}>
                      <div className="peer-result-header">
                        <div>
                          <span className="peer-result-label">
                            COMPLETED REVIEW
                          </span>
                          <h3>{review.assignment?.title || "Assignment"}</h3>
                        </div>

                        <div className="peer-result-score">
                          <strong>{review.reviewScore ?? "—"}</strong>
                          <span>/ 100</span>
                          <small>AI Review Score</small>
                        </div>
                      </div>

                      <div className="peer-result-rating">
                        <span>Your Code Rating</span>
                        <strong>{review.rating}/5</strong>
                      </div>

                      <div className="peer-result-detail">
                        <h4>AI Evaluation</h4>
                        <p>{review.aiEvaluation || "No AI evaluation available."}</p>
                      </div>

                      <div className="peer-result-detail">
                        <h4>Independent AI Code Review</h4>
                        <pre>
                          {review.aiBaselineReview ||
                            "No independent AI code review available."}
                        </pre>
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

export default StudentPeerReviews;
