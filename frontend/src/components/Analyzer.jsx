import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import Hero from './Hero'

/* Sample messages so reviewers can try the system quickly. */
const EXAMPLES = [
  {
    label: 'Prize scam SMS',
    text: 'Congratulations! Your number was selected to win a $50,000 prize. Claim it now at http://example.com and verify your account.',
  },
  {
    label: 'Phishing email',
    text: 'Your bank account has been suspended due to suspicious activity. Verify your account and password at http://example.com to avoid permanent closure.',
  },
  {
    label: 'Normal message',
    text: 'Hi, are we still meeting at the library at 2 tomorrow to work on the group assignment? Please remember to bring your laptop.',
  },
]

const CATEGORY_LABELS = {
  urgency: 'Urgency',
  credentials: 'Sensitive Information',
  reward: 'Unexpected Reward',
  pressure: 'Threats or Pressure',
  money: 'Money or Fees',
  action: 'Call to Action',
}


function Meter({ value, fraud }) {
  return (
    <div className="meter">
      <div
        className="meter-fill"
        style={{
          width: `${Math.max(2, value)}%`,
          background: fraud
            ? 'linear-gradient(90deg, var(--red-deep), var(--red-bright))'
            : 'linear-gradient(90deg, #15803d, #22c55e)',
        }}
      />
    </div>
  )
}

export default function Analyzer() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const analyzerRef = useRef(null)
  const resultRef = useRef(null)

  /* Scroll the result into view after it arrives, so users see it without
     having to scroll manually past the hero. */
  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [result])

  function scrollToAnalyzer() {
    analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function analyze() {
    if (!text.trim()) {
      setError('Enter a message to analyze.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const data = await api.predict(text)
      setResult(data)
    } catch (e) {
      setError(e.message || 'Could not analyze the message.')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setText('')
    setResult(null)
    setError('')
  }

  const isFraud = result?.label === 1

  return (
    <div>
      {/* Hero stays above the analyzer per the project design. */}
      <Hero onCta={scrollToAnalyzer} />

      <div className="analyzer-header" ref={analyzerRef}>
        <div className="analyzer-eyebrow">Key Feature</div>
        <h2 className="analyzer-title">Analyze a Message</h2>
        <p className="analyzer-sub">
          Paste an email or SMS to check whether it may be fraudulent.
        </p>
      </div>

      <div className="card">
        <label className="field-label" htmlFor="msg">
          Message Text
        </label>
        <textarea
          id="msg"
          placeholder="Paste your message here…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={20000}
        />

        <div className="examples">
          <span className="examples-label">Try an example:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              className="example-chip"
              onClick={() => {
                setText(ex.text)
                setResult(null)
                setError('')
              }}
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="toolbar">
          <span className="char-count">
            {text.length.toLocaleString('en-US')} / 20,000 characters
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={reset} disabled={loading}>
              Clear
            </button>
            <button
              className="btn btn-primary"
              onClick={analyze}
              disabled={loading || !text.trim()}
            >
              {loading && <span className="spinner" />}
              {loading ? 'Analyzing…' : 'Analyze Message'}
            </button>
          </div>
        </div>

        {error && <div className="banner-msg error">{error}</div>}
      </div>

      {/* Result */}
      {result && (
        <div className="card fade-in" ref={resultRef}>
          <div className={`result-banner ${isFraud ? 'fraud' : 'legit'}`}>
            <div className="result-icon">{isFraud ? '!' : '✓'}</div>
            <div>
              <div className="result-verdict">
                {isFraud ? 'Potential Fraud' : 'Likely Safe'}
              </div>
              <div className="result-sub">
                {isFraud
                  ? 'This message contains patterns commonly associated with digital fraud.'
                  : 'No significant indicators of fraud were found.'}
              </div>
            </div>
          </div>

          <div className="score-grid">
            <div className="score-box">
              <div className="score-box-label">Fraud Confidence</div>
              <div
                className="score-value"
                style={{ color: isFraud ? 'var(--red-bright)' : '#4ade80' }}
              >
                {result.confidence_pct}%
              </div>
              <Meter value={result.confidence_pct} fraud={isFraud} />
            </div>
            <div className="score-box">
              <div className="score-box-label">Risk Level</div>
              <div style={{ marginTop: 6 }}>
                <span className={`risk-pill risk-${result.risk_level}`}>
                  {result.risk_level === 'high'
                    ? 'High'
                    : result.risk_level === 'medium'
                    ? 'Medium'
                    : 'Low'}
                </span>
              </div>
              <Meter
                value={result.risk_level === 'high' ? 90 : result.risk_level === 'medium' ? 55 : 25}
                fraud={result.risk_level !== 'low'}
              />
              <div className="score-footnote">
                Based on the classifier's estimated probability.
              </div>
            </div>
          </div>

          {/* Explanation */}
          <h3 className="section-heading">Why this result?</h3>
          <ul className="reason-list">
            {result.explanation.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          {result.explanation.keywords.length > 0 && (
            <>
              <h3 className="section-heading">Suspicious Keywords</h3>
              <div className="tag-cloud">
                {result.explanation.keywords.map((k, i) => (
                  <span key={i} className={`tag kw-${k.category}`}>
                    {k.keyword}
                    <span className="tag-meta">
                      {' · '}
                      {CATEGORY_LABELS[k.category] || k.category}
                    </span>
                  </span>
                ))}
              </div>
            </>
          )}

          {result.explanation.model_signals.length > 0 && (
            <>
              <h3 className="section-heading">
                Most Influential Words (Model)
              </h3>
              <div className="tag-cloud">
                {result.explanation.model_signals.map((s, i) => (
                  <span key={i} className="tag signal">
                    {s}
                  </span>
                ))}
              </div>
            </>
          )}

          {result.explanation.urls.length > 0 && (
            <>
              <h3 className="section-heading">Detected Links</h3>
              <div className="url-list">
                {result.explanation.urls.map((u, i) => (
                  <div key={i} className="url-item">
                    {u}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
