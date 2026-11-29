import { useEffect, useState } from 'react'
import { api } from '../api'

/*
 * UserTesting — implements the proposal's "User Testing Plan":
 *   - Questionnaire (agreement, change of mind, comments)
 *   - 1-10 overall rating
 *   - Detailed feedback review
 * Submissions are stored by the backend and aggregated below the form.
 */
export default function UserTesting() {
  const [agreed, setAgreed] = useState(null)
  const [changedMind, setChangedMind] = useState(null)
  const [rating, setRating] = useState(0)
  const [comments, setComments] = useState('')
  const [testedMessage, setTestedMessage] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)

  function loadSummary() {
    api
      .getFeedback()
      .then(setSummary)
      .catch(() => {
        /* aggregated view is optional */
      })
  }

  useEffect(loadSummary, [])

  function valid() {
    return agreed !== null && changedMind !== null && rating > 0
  }

  async function submit() {
    if (!valid()) {
      setError('Please answer all required questions and select a rating before submitting.')
      return
    }
    setSubmitting(true)
    setError('')
    setStatus('')
    try {
      await api.submitFeedback({
        rating,
        agreed_with_classification: agreed,
        changed_mind: changedMind,
        comments,
        tested_message: testedMessage,
      })
      setStatus('Thank you! Your feedback has been saved.')
      setAgreed(null)
      setChangedMind(null)
      setRating(0)
      setComments('')
      setTestedMessage('')
      loadSummary()
    } catch (e) {
      setError(e.message || 'Could not submit your feedback.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h2 className="section-title">Feedback</h2>
      <p className="section-subtitle">
        After trying the analyzer, complete this short questionnaire to rate
        the system's usability and your confidence in its results.
      </p>

      <div className="card">
        {/* Q0: which message tested */}
        <div className="q-block q-block-first">
          <div className="q-label">
            Which message did you test? <span className="q-optional">(optional)</span>
          </div>
          <textarea
            style={{ minHeight: 80 }}
            placeholder="Paste the message you tested in the Analyzer tab…"
            value={testedMessage}
            onChange={(e) => setTestedMessage(e.target.value)}
          />
        </div>

        {/* Q1 */}
        <div className="q-block">
          <div className="q-label">
            1. Did you initially agree with the message classification?
          </div>
          <div className="choice-row">
            <button
              className={`choice ${agreed === true ? 'selected' : ''}`}
              onClick={() => setAgreed(true)}
            >
              Yes, I agree
            </button>
            <button
              className={`choice ${agreed === false ? 'selected' : ''}`}
              onClick={() => setAgreed(false)}
            >
              No, I disagree
            </button>
          </div>
        </div>

        {/* Q2 */}
        <div className="q-block">
          <div className="q-label">
            2. Did you change your mind after seeing the app's result?
          </div>
          <div className="choice-row">
            <button
              className={`choice ${changedMind === true ? 'selected' : ''}`}
              onClick={() => setChangedMind(true)}
            >
              Yes, I changed my mind
            </button>
            <button
              className={`choice ${changedMind === false ? 'selected' : ''}`}
              onClick={() => setChangedMind(false)}
            >
              No, I did not
            </button>
          </div>
        </div>

        {/* Q3: rating */}
        <div className="q-block">
          <div className="q-label">
            3. Rate the app overall (1–10)
          </div>
          <div className="rating-row">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                className={`rating-dot ${rating === n ? 'selected' : ''}`}
                onClick={() => setRating(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Q4: comments */}
        <div className="q-block">
          <div className="q-label">
            4. Additional feedback — what did you like, dislike, or think
            should be improved?
          </div>
          <textarea
            placeholder="Share your feedback…"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </div>

        <div className="toolbar">
          <span />
          <button
            className="btn btn-primary"
            onClick={submit}
            disabled={submitting}
          >
            {submitting && <span className="spinner" />}
            {submitting ? 'Submitting…' : 'Submit Feedback'}
          </button>
        </div>

        {error && <div className="banner-msg error">{error}</div>}
        {status && <div className="banner-msg success">{status}</div>}
      </div>

      {/* Aggregated results */}
      {summary && summary.count > 0 ? (
        <div className="card">
          <h3 className="section-heading" style={{ marginTop: 0 }}>
            Feedback Summary
          </h3>
          <div className="stat-row" style={{ marginBottom: 18 }}>
            <div className="stat-card">
              <div className="stat-label">Total Responses</div>
              <div className="stat-num" style={{ fontSize: 24 }}>
                {summary.count}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Average Rating</div>
              <div className="stat-num" style={{ fontSize: 24 }}>
                {summary.average_rating ?? '—'}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Changed Their Mind</div>
              <div className="stat-num" style={{ fontSize: 24 }}>
                {summary.changed_mind_count ?? 0}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Change Rate</div>
              <div className="stat-num" style={{ fontSize: 24 }}>
                {summary.count
                  ? `${Math.round(
                      (summary.changed_mind_count / summary.count) * 100
                    )}%`
                  : '—'}
              </div>
            </div>
          </div>

          <div className="feedback-list">
            {summary.submissions
              .slice()
              .reverse()
              .slice(0, 5)
              .map((s, i) => (
                <div className="feedback-item" key={i}>
                  <div className="feedback-meta">
                    <span className="tag signal">Rating {s.rating}/10</span>
                    <span className="feedback-summary">
                      {s.agreed_with_classification
                        ? 'Agreed with result'
                        : 'Disagreed with result'}
                      {' · '}
                      {s.changed_mind ? 'Changed their mind' : 'No change'}
                    </span>
                  </div>
                  {s.comments && (
                    <div className="feedback-comment">"{s.comments}"</div>
                  )}
                </div>
              ))}
          </div>
          <p className="muted-footnote">
            Showing the 5 most recent responses out of {summary.count}.
          </p>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            No feedback yet. Be the first to complete the questionnaire above.
          </div>
        </div>
      )}
    </div>
  )
}
