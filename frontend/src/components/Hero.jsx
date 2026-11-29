import { useEffect, useState } from 'react'
import { api } from '../api'

/*
 * Hero — sits above the analyzer. Provides the system's value
 * proposition, real performance numbers pulled from /api/metrics, and a
 * brief explanation of how the model works.
 */

const FEATURES = [
  {
    icon: '⚡',
    title: 'Instant Analysis',
    desc: 'Get a classification in seconds, with a confidence score and risk level.',
  },
  {
    icon: '🔎',
    title: 'Transparent Explanations',
    desc: 'See suspicious keywords and the reasons behind each prediction.',
  },
  {
    icon: '📨',
    title: 'Email & SMS',
    desc: 'One model analyzes both long emails and short text messages.',
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Text Cleaning',
    desc: 'Lowercase text, remove special characters, and normalize URLs and numbers.',
  },
  {
    num: '02',
    title: 'Feature Extraction',
    desc: 'TF-IDF converts text into numerical features the model can learn from.',
  },
  {
    num: '03',
    title: 'Classification',
    desc: 'An SVM was selected as the best of the three models evaluated.',
  },
  {
    num: '04',
    title: 'Results & Explanation',
    desc: 'Review the classification, confidence score, risk level, and explanation.',
  },
]

export default function Hero({ onCta }) {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api
      .metrics()
      .then((data) => {
        const best = data.results.find((r) => r.model === data.best_model)
        setStats({
          accuracy: (best.accuracy * 100).toFixed(1),
          f1: (best.f1 * 100).toFixed(1),
          recall: (best.recall * 100).toFixed(1),
          dataset: data.dataset?.total ?? null,
        })
      })
      .catch(() => {
        // Live metrics unavailable; the hero still renders cleanly.
      })
  }, [])

  return (
    <section className="hero">
      <div className="hero-eyebrow">Machine Learning · Indonesian-language data</div>

      <h1 className="hero-title">
        Detect fraudulent messages
        <br />
        in <span className="accent">seconds</span>.
      </h1>

      <p className="hero-lede">
        FraudSense analyzes emails and text messages for fraud, phishing, and
        social engineering—and explains its reasoning, not just the label.
      </p>

      <div className="hero-actions">
        <button className="btn btn-primary btn-large" onClick={onCta}>
          Analyze a Message →
        </button>
        <a
          className="btn btn-ghost btn-large"
          href="#how-it-works"
        >
          How It Works
        </a>
      </div>

      {/* Live stats from the trained model */}
      <div className="hero-stats">
        <div className="hero-stat">
          <div className="hero-stat-num">
            {stats ? stats.accuracy : '—'}
            <span className="unit">%</span>
          </div>
          <div className="hero-stat-label">Accuracy</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-num">
            {stats ? stats.f1 : '—'}
            <span className="unit">%</span>
          </div>
          <div className="hero-stat-label">F1-Score</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-num">
            {stats ? stats.recall : '—'}
            <span className="unit">%</span>
          </div>
          <div className="hero-stat-label">Recall</div>
        </div>
        <div className="hero-stat">
          <div className="hero-stat-num">
            {stats?.dataset ? stats.dataset.toLocaleString('en-US') : '—'}
          </div>
          <div className="hero-stat-label">Training Samples</div>
        </div>
      </div>

      {/* Features */}
      <div className="feature-grid">
        {FEATURES.map((f) => (
          <div className="feature" key={f.title}>
            <div className="feature-icon" aria-hidden>
              {f.icon}
            </div>
            <div className="feature-title">{f.title}</div>
            <div className="feature-desc">{f.desc}</div>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="how-section" id="how-it-works">
        <h2 className="how-heading">How It Works</h2>
        <p className="how-sub">
          Four steps take a message from raw text to a classification.
        </p>
        <div className="how-grid">
          {STEPS.map((s) => (
            <div className="step" key={s.num}>
              <div className="step-num">STEP {s.num}</div>
              <div className="step-title">{s.title}</div>
              <div className="step-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
