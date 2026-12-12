import React, { useEffect, useState, useRef } from 'react'
import { useApp, Back, Title, Code, download, Arrow } from './shared'
import { Download, Play, Square, RotateCcw, FileCode, Terminal } from 'lucide-react'
import { guides } from './guide'
export function Workshop({ m }) {
  const { t } = useApp(),
    g = guides[m]
  return (
    <details className="panel workshop">
      <summary>{t(g[0])}</summary>
      <article className="prose">
        <p>{t(g[1])}</p>
        <p>{t(g[2])}</p>
        <Code
          label={t(
            m === 0 ? 'Task brief|تكليف' : m === 2 ? 'SQLite' : m === 4 ? 'Handoff|التسليم' : 'Python',
          )}
        >
          {t(g[3])}
        </Code>
        <p>{t(g[4])}</p>
        {[1, 2, 5].includes(m) && (
          <a className="link" href={'#play/' + m}>
            {t('Try this example|جرّب هذا المثال')}
            <Arrow />
          </a>
        )}
      </article>
    </details>
  )
}
export function Playground({ id }) {
  const { t, s, field } = useApp(),
    m = [1, 2, 5].includes(id) ? id : 1
  const sql = m === 2,
    key = 'play' + m,
    starter = guides[m][3],
    code = s.drafts[key] ?? starter
  const [result, report] = useState(null),
    [busy, setBusy] = useState(false),
    worker = useRef(),
    timer = useRef()
  function dispose() {
    clearTimeout(timer.current)
    worker.current?.terminate()
  }
  useEffect(() => () => dispose(), [])
  function finish(data) {
    dispose()
    setBusy(false)
    report(data)
  }
  function run() {
    if (busy) return finish({ error: t('Stopped|تم الإيقاف') })
    report(null)
    setBusy(true)
    try {
      const w = (worker.current = new Worker('./runner.js'))
      timer.current = setTimeout(
        () => finish({ error: t('Time limit reached (15 s).|انتهت المهلة (15 ثانية).') }),
        15000,
      )
      w.onmessage = (e) => finish(e.data)
      w.onerror = (e) => finish({ error: e.message || 'Runtime error' })
      w.postMessage({ play: true, sql, tests: [], code })
    } catch (e) {
      finish({ error: String(e) })
    }
  }
  function edit(value) {
    field('drafts', key, value)
    report(null)
  }
  return (
    <>
      <Back to="labs">{t('Code labs|مختبرات البرمجة')}</Back>
      <Title
        title={t('Playground|ساحة التجارب')}
        sub={t(
          'Experiment with your own code. Each run starts fresh. Only run code you trust.|جرّب الكود بحرية. كل تشغيل يبدأ ببيئة جديدة. شغّل فقط ما تثق به.',
        )}
      />
      <div className="filters flex">
        {[1, 2, 5].map((j) => (
          <a className={'btn ' + (j === m ? '' : 'secondary')} key={j} href={'#play/' + j}>
            {j === 1 ? 'Python' : j === 2 ? 'SQLite' : t('Capacity model|نموذج السعة')}
          </a>
        ))}
      </div>
      <div className="labgrid play">
        <div className="stack">
          <section className="panel editor">
            <header className="flex">
              <FileCode size={16} />
              {sql ? 'query.sql' : 'main.py'}
              <button
                className="icon end"
                disabled={busy}
                title={t('Reset code|استعادة المثال')}
                onClick={() => {
                  if (
                    confirm(t('Restore this example and discard edits?|استعادة المثال وحذف التعديلات؟'))
                  )
                    edit(starter)
                }}
              >
                <RotateCcw size={16} />
              </button>
              <button
                className="icon"
                title={t('Download code|تنزيل الكود')}
                onClick={() => download(sql ? 'query.sql' : 'main.py', code)}
              >
                <Download size={16} />
              </button>
            </header>
            <div className="editing" dir="ltr">
              <textarea
                aria-label="Code"
                wrap="off"
                value={code}
                spellCheck={false}
                readOnly={busy}
                maxLength={20000}
                onChange={(e) => edit(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault()
                    run()
                  }
                  if (e.key === 'Tab' && !e.shiftKey && !busy) {
                    e.preventDefault()
                    const el = e.target,
                      a = el.selectionStart
                    edit(code.slice(0, a) + '    ' + code.slice(el.selectionEnd))
                    requestAnimationFrame(() => el.setSelectionRange(a + 4, a + 4))
                  }
                }}
              />
            </div>
            <footer className="flex between">
              <small>Ctrl + Enter</small>
              <button className="btn" onClick={run}>
                {busy ? <Square size={14} /> : <Play size={14} />}
                {t(busy ? 'Stop|إيقاف' : 'Run code|تشغيل الكود')}
              </button>
            </footer>
          </section>
          <div className="panel results" aria-live="polite">
            <h3 className="inline">
              <Terminal size={17} />
              {t('Output|المخرجات')}
            </h3>
            {busy ? (
              <p>{t('Running…|جارٍ التشغيل…')}</p>
            ) : !result ? (
              <p>
                {t(
                  sql
                    ? 'SQLite will show the result of your last query, up to 100 rows.|سيعرض SQLite نتيجة الاستعلام الأخير حتى 100 صف.'
                    : 'Use print() to display a value.|استخدم print() لعرض قيمة.',
                )}
              </p>
            ) : (
              <>
                {result.out && <pre dir="ltr">{result.out}</pre>}
                {result.error ? (
                  <pre dir="ltr" className="failure">
                    {result.error}
                  </pre>
                ) : (
                  !result.out && <p>{t('Finished without output.|انتهى دون مخرجات.')}</p>
                )}
              </>
            )}
          </div>
        </div>
        <section className="panel">
          <h2>{t(guides[m][0])}</h2>
          <p>{t(guides[m][1])}</p>
          <p>{t(guides[m][2])}</p>
          <p>{t(guides[m][4])}</p>
        </section>
      </div>
    </>
  )
}
