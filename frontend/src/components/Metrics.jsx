import { useEffect, useState } from 'react'
import { api } from '../api'

/* Confusion matrix as a 2x2 visual grid. cm = [[TN, FP], [FN, TP]] */
function ConfusionMatrix({ cm }) {
  if (!cm || cm.length !== 2) return null
  const [[tn, fp], [fn, tp]] = cm
  const cells = [
    { label: 'True Negative', num: tn, cls: 'correct' },
    { label: 'False Positive', num: fp, cls: 'wrong' },
    { label: 'False Negative', num: fn, cls: 'wrong' },
    { label: 'True Positive', num: tp, cls: 'correct' },
  ]
  return (
    <div className="cm-grid">
      {cells.map((c) => (
        <div key={c.label} className={`cm-cell ${c.cls}`}>
          <div className="cm-label">{c.label}</div>
          <div className="cm-num">{c.num}</div>
        </div>
      ))}
    </div>
  )
}

const pct = (v) => (v == null ? '—' : `${(v * 100).toFixed(1)}%`)

function Skeleton() {
  return (
    <div>
      <h2 className="section-title">Performance</h2>
      <p className="section-subtitle">Loading metrics from the server…</p>
      <div className="stat-row">
        {[0, 1, 2, 3].map((i) => (
          <div className="stat-card" key={i}>
            <div className="skeleton-line skeleton-short" />
            <div className="skeleton-line skeleton-tall" />
          </div>
        ))}
      </div>
      <div className="card">
        <div className="skeleton-line skeleton-short" />
        <div className="skeleton-line" style={{ height: 180, marginTop: 16 }} />
      </div>
    </div>
  )
}

export default function Metrics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .metrics()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Skeleton />

  if (error) {
    return (
      <div>
        <h2 className="section-title">Performance</h2>
        <div className="banner-msg error">{error}</div>
        <p className="muted-note">
          Make sure the model has been trained by running{' '}
          <code className="inline-code">python train.py</code> in the backend folder.
        </p>
      </div>
    )
  }

  const best = data.results.find((r) => r.model === data.best_model)
  const ds = data.dataset || {}

  return (
    <div>
      <h2 className="section-title">Performance</h2>
      <p className="section-subtitle">
        Evaluation results for three models on {ds.test_size || '—'} test
        samples. The best model is selected by F1 score.
      </p>

      {/* Headline stats */}
      <div className="stat-row">
        <div className="stat-card accent">
          <div className="stat-label">Best Model</div>
          <div className="stat-num" style={{ fontSize: 18, marginTop: 10 }}>
            {data.best_model}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Accuracy</div>
          <div className="stat-num">{pct(best?.accuracy)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">F1-Score</div>
          <div className="stat-num">{pct(best?.f1)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Recall</div>
          <div className="stat-num">{pct(best?.recall)}</div>
        </div>
      </div>

      {/* Model comparison table */}
      <div className="card">
        <h3 className="section-heading" style={{ marginTop: 0 }}>
          Model Comparison
        </h3>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1</th>
                <th>CV F1</th>
              </tr>
            </thead>
            <tbody>
              {data.results.map((r) => (
                <tr
                  key={r.model}
                  className={r.model === data.best_model ? 'best' : ''}
                >
                  <td>{r.model}</td>
                  <td>{pct(r.accuracy)}</td>
                  <td>{pct(r.precision)}</td>
                  <td>{pct(r.recall)}</td>
                  <td>{pct(r.f1)}</td>
                  <td>
                    {r.cv_f1_mean != null
                      ? `${pct(r.cv_f1_mean)} ±${(r.cv_f1_std * 100).toFixed(1)}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted-footnote">
          CV F1 = mean F1 score from 5-fold cross-validation on the training data.
        </p>
      </div>

      {/* Confusion matrix */}
      <div className="card">
        <h3 className="section-heading" style={{ marginTop: 0 }}>
          Confusion Matrix — {data.best_model}
        </h3>
        <ConfusionMatrix cm={best?.confusion_matrix} />
      </div>

      {/* Per-channel performance */}
      {data.per_channel && (
        <div className="card">
          <h3 className="section-heading" style={{ marginTop: 0 }}>
            Performance by Channel
          </h3>
          <p className="muted-note" style={{ marginBottom: 14 }}>
            Model performance on email and SMS test samples.
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Channel</th>
                  <th>Test Samples</th>
                  <th>Accuracy</th>
                  <th>Recall</th>
                  <th>F1</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.per_channel).map(([ch, s]) => (
                  <tr key={ch}>
                    <td>{ch === 'email' ? 'Email' : 'SMS'}</td>
                    <td>{s.samples}</td>
                    <td>{pct(s.accuracy)}</td>
                    <td>{pct(s.recall)}</td>
                    <td>{pct(s.f1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dataset summary */}
      <div className="card">
        <h3 className="section-heading" style={{ marginTop: 0 }}>
          Dataset Summary
        </h3>
        <div className="stat-row" style={{ marginBottom: 0 }}>
          <div className="stat-card">
            <div className="stat-label">Total Data</div>
            <div className="stat-num" style={{ fontSize: 22 }}>
              {ds.total?.toLocaleString('en-US') ?? '—'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Fraud</div>
            <div className="stat-num" style={{ fontSize: 22 }}>
              {ds.fraud?.toLocaleString('en-US') ?? '—'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Legitimate</div>
            <div className="stat-num" style={{ fontSize: 22 }}>
              {ds.legit?.toLocaleString('en-US') ?? '—'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Vocabulary Size</div>
            <div className="stat-num" style={{ fontSize: 22 }}>
              {ds.vocab_size?.toLocaleString('en-US') ?? '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
