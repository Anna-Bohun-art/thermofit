import { useState } from 'react'
import { explainFit, type Explanation, type FitResult } from './api'

const EXAMPLES = [
  'What does Tm mean in my fit?',
  'How reliable is this fit?',
  'Why is a reversible or irreversible model used here?',
]

export function ExplainPanel({ result }: { result: FitResult }) {
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [answer, setAnswer] = useState<Explanation | null>(null)

  async function ask(q: string) {
    if (q.trim().length < 3) return
    setQuestion(q); setBusy(true); setError(null)
    try {
      setAnswer(await explainFit(result, q.trim()))
    } catch (e) {
      setAnswer(null)
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally { setBusy(false) }
  }

  return (
    <section className="card" aria-label="Explain this fit">
      <h2>Explain this fit</h2>
      <p className="hint">Ask a question about your result. Answers are based only on the ThermoFit knowledge base.</p>
      <div className="chips">
        {EXAMPLES.map((q) => <button key={q} className="chip" disabled={busy} onClick={() => ask(q)}>{q}</button>)}
      </div>
      <form className="row ask" onSubmit={(e) => { e.preventDefault(); ask(question) }}>
        <input type="text" value={question} maxLength={300} placeholder="Or type your own question…"
          aria-label="Question about the fit" onChange={(e) => setQuestion(e.target.value)} />
        <button className="primary" disabled={busy || question.trim().length < 3}>{busy ? 'Thinking…' : 'Ask'}</button>
      </form>
      {busy && <p className="hint" role="status">If the backend was asleep, the first answer can take up to a minute (“waking up the backend…”).</p>}
      {error && <div className="err" role="alert">{error}</div>}
      {answer && (
        <div aria-live="polite" className="answer">
          <p className="plain" data-testid="answer">{answer.answer}</p>
          {answer.sources.map((s) => (
            <details key={s.id} className="advanced">
              <summary>Source: {s.heading} <code>{s.id}</code></summary>
              <p>{s.text}</p>
            </details>
          ))}
        </div>
      )}
    </section>
  )
}
