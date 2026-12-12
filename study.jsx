import React, { useEffect, useState, useRef } from 'react'
import {
  Arrow,
  Back,
  Bar,
  Choices,
  Code,
  Hint,
  LessonLink,
  Next,
  Notes,
  Result,
  Save,
  Title,
  dateKey,
  download,
  go,
  level,
  pad,
  range,
  useApp,
} from './shared'
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  ExternalLink,
  FileCode,
  GraduationCap,
  Play,
  RotateCcw,
  Square,
  Terminal,
  XCircle,
} from 'lucide-react'
import { lessons, modules, labs, sources, extraSources } from './data'
import { Workshop } from './play'
import { cases } from './sim'
import { Pixel } from './Pixel'
function Award({ xp }) {
  const { t } = useApp()
  return (
    <span className="inline success award">
      <CheckCircle2 size={17} />
      {t('Completed|مكتمل')} · {xp} XP
    </span>
  )
}
export function Lesson({ l }) {
  const { s, t, field, patch, complete } = useApp()
  const { id, fields: f, i, m } = l
  const finished = s.done['l' + id]
  const showAnswer =
    finished &&
    (s.reviewed[id] || !(s.attempts[id] > 1 || (s.exam[m]?.sent && s.exam[m].answers[i] !== 0)))
  const [step, select] = useState(0),
    [choice, choose] = useState(showAnswer ? 0 : null),
    [checked, check] = useState(!!showAnswer)
  useEffect(() => {
    if (!finished) patch({ active: id })
  }, [])
  const ref = extraSources[id] || sources[m]
  const sim = cases.find((v) => v.lesson === id)
  const lab = labs.find((x) => x.lesson === id) || labs.find((x) => lessons[x.lesson].m === m)
  function submit() {
    if (checked) {
      choose(null)
      check(false)
      return
    }
    check(true)
    if (finished) field('reviewed', id, choice === 0)
    else field('attempts', id, (s.attempts[id] || 0) + 1)
    if (choice === 0) complete('l' + id, 50)
  }
  return (
    <>
      <div className="between flex">
        <Back to={'path/' + m}>{t(modules[m])}</Back>
        <Save id={id} />
      </div>
      <div className="columns reading">
        <div className="stack">
          <article className="panel prose">
            <small className="green">
              {t('Lesson|الدرس')} {i + 1}/5 · {l.time} {t('min|دقائق')} · 50 XP
            </small>
            <h1>{t(l.title)}</h1>
            <div className="scenario">{t(f[1])}</div>
            <p>{t(f[2])}</p>
            <p>{t(f[3])}</p>
            <Code>{f[4].replaceAll('\\n', '\n')}</Code>
            {i === 0 && <Workshop m={m} />}
            <h2>{t('Trace the example|تتبّع المثال')}</h2>
            <div className="diagram">
              {range(3).map((j) => (
                <React.Fragment key={j}>
                  {j > 0 && <Arrow />}
                  <button aria-pressed={step === j} onClick={() => select(j)}>
                    <small>{pad(j + 1)}</small>
                    {t(f[5 + 2 * j])}
                  </button>
                </React.Fragment>
              ))}
            </div>
            <div className="trace" aria-live="polite">
              {t(f[6 + 2 * step])}
            </div>
            <h2>{t('Try it yourself|جرّب بنفسك')}</h2>
            <Notes id={'l' + id} label={t(f[11])} />
            <Hint label={t('Compare your answer|قارن إجابتك')}>{t(f[12])}</Hint>
          </article>
          <section className="panel quiz">
            <div className="flex between">
              <h2>{t('Knowledge check|اختبار الفهم')}</h2>
              {finished && <Award xp={50} />}
            </div>
            <h3>{t(f[13])}</h3>
            <Choices
              items={f.slice(14, 17)}
              value={choice}
              onPick={choose}
              seed={id * 5 + Math.floor(id / 3)}
              locked={checked}
              reveal={checked}
            />
            {checked ? <Result right={choice === 0}>{t(f[18])}</Result> : <Hint>{t(f[17])}</Hint>}
            <div className="flex wrap actions">
              {finished && checked && choice === 0 ? (
                <>
                  <a className="btn" href={i === 4 ? '#exams/' + m : '#lesson/' + (id + 1)}>
                    {t(i === 4 ? 'Take module exam|امتحان الوحدة' : 'Next lesson|الدرس التالي')}
                    <Arrow />
                  </a>
                  {i === 4 && id < 29 && (
                    <a className="link" href={'#lesson/' + (id + 1)}>
                      {t('Next module|الوحدة التالية')}
                    </a>
                  )}
                  <button className="link" onClick={submit}>
                    <RotateCcw size={15} />
                    {t('Practice again|تدرب مجدداً')}
                  </button>
                </>
              ) : (
                <button className="btn" disabled={choice === null} onClick={submit}>
                  {t(checked ? 'Try again|حاول مجدداً' : 'Check answer|تحقق من الإجابة')}
                  <Arrow />
                </button>
              )}
            </div>
          </section>
        </div>
        <div className="rail">
          <section className="panel outline">
            <h3>{t(modules[m])}</h3>
            {lessons
              .filter((x) => x.m === m)
              .map((x) => (
                <a
                  key={x.id}
                  className={'row flex ' + (x.id === id ? 'green' : '')}
                  href={'#lesson/' + x.id}
                >
                  {s.done['l' + x.id] ? (
                    <Check size={16} className="green" />
                  ) : (
                    <small>{pad(x.i + 1)}</small>
                  )}
                  {t(x.title)}
                </a>
              ))}
            <a className="link" href={'#exams/' + m}>
              <GraduationCap size={18} />
              {t('Module exam|امتحان الوحدة')}
            </a>
          </section>
          {sim && (
            <a className="panel stack" href={'#sim/' + sim.id}>
              <small>{t('Agent simulator|محاكي الوكلاء')}</small>
              <h3>{t(sim.title)}</h3>
              <span className="link">
                {t('Start simulation|ابدأ المحاكاة')}
                <Arrow />
              </span>
            </a>
          )}
          {lab && (
            <a href={(lab.review ? '#review/' : '#labs/') + lab.id} className="panel stack">
              <small>{t('Related practice|تطبيق مرتبط')}</small>
              <h3>{t(lab.title)}</h3>
              <span className="link">
                {t('Open exercise|فتح التمرين')}
                <Arrow />
              </span>
            </a>
          )}
          <a className="link" href={ref[1]} target="_blank" rel="noreferrer">
            {ref[0]}
            <ExternalLink size={15} />
          </a>
        </div>
      </div>
    </>
  )
}
export function Practice({ lab: l }) {
  const { s, t, field, complete } = useApp()
  const { id, review, sql, tests } = l
  const worker = useRef(),
    timer = useRef(),
    editor = useRef(),
    numbers = useRef()
  const [busy, run] = useState(false),
    [result, report] = useState(null),
    [choice, choose] = useState(s.answers[id] ?? null)
  const code = s.drafts[id] ?? l.starter
  const xp = review ? 100 : 75,
    passed = s.done['x' + id],
    unlocked = !review || choice === 0
  function stop() {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
  }
  useEffect(() => () => stop(), [])
  function finish(data) {
    stop()
    run(false)
    report(data)
    if (data.results?.length === tests.length && data.results.every((x) => x.pass))
      complete('x' + id, xp)
  }
  function execute() {
    if (busy) {
      finish({ error: t('Run stopped.|توقف التشغيل.') })
      return
    }
    if (!unlocked) return
    report(null)
    run(true)
    try {
      const w = (worker.current = new Worker('./runner.js'))
      w.onmessage = (e) => finish(e.data)
      w.onerror = (e) =>
        finish({ error: e.message || t('Could not load the local runtime.|تعذر تحميل بيئة التشغيل.') })
      timer.current = setTimeout(
        () =>
          finish({
            error: t('Time limit reached. Check for an infinite loop.|انتهت المهلة. تحقق من الحلقات.'),
          }),
        15000,
      )
      w.postMessage({ code, sql, tests })
    } catch (e) {
      finish({ error: String(e) })
    }
  }
  function edit(value) {
    field('drafts', id, value)
    report(null)
  }
  function handle(e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      execute()
      return
    }
    const el = e.target
    if (!busy && ((e.key === 'Tab' && !e.shiftKey) || e.key === 'Enter')) {
      e.preventDefault()
      const { selectionStart: a, selectionEnd: b } = el,
        line = code.slice(0, a).split('\n').pop()
      const add =
        e.key === 'Tab'
          ? '    '
          : '\n' + line.match(/^ */)[0] + (line.trimEnd().endsWith(':') ? '    ' : '')
      edit(code.slice(0, a) + add + code.slice(b))
      requestAnimationFrame(() => el.setSelectionRange(a + add.length, a + add.length))
    }
  }
  return (
    <>
      <Back to={review ? 'review' : 'labs'}>
        {t(review ? 'AI code review|مراجعة الكود' : 'Code labs|مختبرات البرمجة')}
      </Back>
      <Title
        title={t(l.title)}
        sub={(sql ? 'SQLite' : 'Python') + ' · ' + t(level(lessons[l.lesson].m)) + ' · ' + xp + ' XP'}
        action={passed && <Award xp={xp} />}
      />
      <div className="labgrid">
        <div className="stack">
          <section className="panel">
            <h2>{t('Your task|مهمتك')}</h2>
            <p>{t(l.task)}</p>
            {review && (
              <>
                <h3>{t('What did the agent miss?|ما الذي أغفله الوكيل؟')}</h3>
                <Code label={t('Generated patch|التعديل المولّد')}>{l.starter}</Code>
                <Choices
                  items={review.slice(0, 3)}
                  seed={id * 5 + 1}
                  value={choice}
                  onPick={(v) => {
                    choose(v)
                    field('answers', id, v)
                  }}
                  locked={unlocked}
                  reveal={unlocked}
                />
                {choice !== null &&
                  (unlocked ? (
                    <Result right>{t(review[3])}</Result>
                  ) : (
                    <Result>
                      {t(
                        'Run through the inputs by hand and pick a different diagnosis.|تتبّع المدخلات يدوياً واختر تشخيصاً آخر.',
                      )}
                    </Result>
                  ))}
              </>
            )}
            <Hint>{t(l.hint)}</Hint>
            <Hint label={t('Reference solution|الحل المرجعي')}>
              <Code>{l.solution}</Code>
            </Hint>
            <a href={'#lesson/' + l.lesson} className="link">
              <BookOpen size={15} />
              {t(lessons[l.lesson].title)}
            </a>
          </section>
          {sql && (
            <section className="panel">
              <h3>{t('Test databases|قواعد الاختبار')}</h3>
              {tests.map(([schema], i) => (
                <Code key={i} label={'SQLite ' + (i + 1)}>
                  {schema.replaceAll('; ', ';\n')}
                </Code>
              ))}
            </section>
          )}
        </div>
        <div className="stack">
          <section className="panel editor">
            <header className="flex">
              <FileCode size={17} />
              {sql ? 'query.sql' : 'solution.py'}
              <button
                className="icon end"
                title={t('Reset code|استعادة الكود')}
                disabled={busy}
                onClick={() => {
                  if (confirm(t('Discard your edits to this exercise?|تجاهل تعديلات هذا التمرين؟')))
                    edit(l.starter)
                }}
              >
                <RotateCcw size={16} />
              </button>
              <button
                className="icon"
                title={t('Download code|تنزيل الكود')}
                onClick={() => download('exercise-' + id + (sql ? '.sql' : '.py'), code)}
              >
                <Download size={16} />
              </button>
            </header>
            <div className="editing" dir="ltr">
              <pre aria-hidden ref={numbers}>
                {code
                  .split('\n')
                  .map((_, i) => i + 1)
                  .join('\n')}
              </pre>
              <textarea
                ref={editor}
                aria-label="Code"
                wrap="off"
                maxLength={20000}
                spellCheck={false}
                autoCapitalize="off"
                readOnly={busy}
                onScroll={(e) => (numbers.current.scrollTop = e.target.scrollTop)}
                value={code}
                onKeyDown={handle}
                onChange={(e) => edit(e.target.value)}
              />
            </div>
            <footer className="flex between">
              <small>
                {t(
                  !unlocked
                    ? 'Diagnose the bug first|حدّد الخلل أولاً'
                    : 'Ctrl + Enter to run|اضغط Ctrl + Enter للتشغيل',
                )}
              </small>
              <button className="btn" disabled={!unlocked} onClick={execute}>
                {busy ? <Square size={15} /> : <Play size={15} fill="currentColor" />}
                {t(busy ? 'Stop|إيقاف' : 'Run tests|تشغيل الاختبارات')}
              </button>
            </footer>
          </section>
          <div className="panel results" aria-live="polite">
            <div className="between flex">
              <h3 className="inline">
                <Terminal size={18} />
                {t('Test results|نتائج الاختبارات')}
              </h3>
              {result?.results && (
                <b>
                  {result.results.filter((r) => r.pass).length} / {tests.length}
                </b>
              )}
            </div>
            {busy ? (
              <p>{t('Running locally…|جارٍ التشغيل محلياً…')}</p>
            ) : result?.error ? (
              <pre dir="ltr" className="failure">
                {result.error}
              </pre>
            ) : (
              tests.map(([expr, expected], i) => {
                const r = result?.results?.[i]
                return (
                  <div className="test" key={i}>
                    <div className="flex">
                      {r ? (
                        r.pass ? (
                          <CheckCircle2 className="green" size={16} />
                        ) : (
                          <XCircle className="failure" size={16} />
                        )
                      ) : (
                        <small>{pad(i + 1)}</small>
                      )}
                      <code dir="ltr">{sql ? 'SQLite ' + (i + 1) : expr}</code>
                    </div>
                    <small>
                      {t('Expected|المتوقع')}{' '}
                      <bdi dir="ltr">{sql ? JSON.stringify(expected) : expected}</bdi>
                    </small>
                    {r && (
                      <small>
                        {t('Received|الفعلي')} <bdi dir="ltr">{r.actual}</bdi>
                      </small>
                    )}
                  </div>
                )
              })
            )}
            {result?.out && <pre dir="ltr">{result.out}</pre>}
            {result?.results?.every((r) => r.pass) && (
              <div className="flex wrap actions">
                <Award xp={xp} />
                <a
                  className="link"
                  href={(review ? '#review/' : '#labs/') + (id % 6 === 5 ? id - 5 : id + 1)}
                >
                  {t('Next exercise|التمرين التالي')}
                  <Arrow />
                </a>
              </div>
            )}
          </div>
          <small>
            {t(
              'Run only code you trust. Practice workers run in this browser and stop after 15 seconds.|شغّل فقط كوداً تثق به. يعمل التمرين في المتصفح ويتوقف بعد 15 ثانية.',
            )}
          </small>
        </div>
      </div>
    </>
  )
}
export function Project({ p }) {
  const { s, t, field, complete } = useApp()
  const k = 'p' + p.id,
    done = s.done[k],
    note = s.notes[k] || '',
    count = p.steps.filter((_, i) => s.checks[k + i]).length
  return (
    <>
      <Back to="projects">{t('Projects|المشاريع')}</Back>
      <Title title={t(p.title)} sub={t(level(p.m)) + ' · 200 XP'} action={done && <Award xp={200} />} />
      <div className="columns">
        <section className="panel prose">
          <h2>{t('Build brief|تكليف المشروع')}</h2>
          <p>{t(p.brief)}</p>
          <Code label="Contract">{p.contract}</Code>
          <h2>
            {t('Acceptance checklist|شروط القبول')} · {count}/4
          </h2>
          {p.steps.map((step, i) => (
            <label key={i} className="checklist flex">
              <input
                type="checkbox"
                disabled={!!done}
                checked={!!s.checks[k + i]}
                onChange={(e) => field('checks', k + i, e.target.checked)}
              />
              {t(step)}
            </label>
          ))}
          <Notes
            id={k}
            label={t('Evidence, test results & trade-offs|الأدلة ونتائج الاختبارات والمفاضلات')}
          />
          <p>
            {t(
              'Self-assessed project. Check all four milestones and save your evidence before marking complete.|مشروع للتقييم الذاتي. حقّق المراحل الأربع واحفظ الأدلة قبل تأكيد الإنجاز.',
            )}
          </p>
          {done ? (
            <Award xp={200} />
          ) : (
            <button
              className="btn"
              disabled={count !== 4 || !note.trim()}
              onClick={() => complete(k, 200)}
            >
              {t('Mark project complete|تأكيد إنجاز المشروع')}
            </button>
          )}
        </section>
        <div className="rail">
          <div className="panel">
            <h3>{t('Preparation|التحضير')}</h3>
            <p>{t(modules[p.m])}</p>
            <a className="link" href={'#path/' + p.m}>
              {t('Study module|دراسة الوحدة')}
              <Arrow />
            </a>
          </div>
          <button
            className="btn secondary"
            onClick={() =>
              download(
                'project-' + (p.id + 1) + '.md',
                [
                  '# ' + t(p.title),
                  t(p.brief),
                  p.contract,
                  ...p.steps.map((x, i) => '- [' + (s.checks[k + i] ? 'x' : ' ') + '] ' + t(x)),
                  note,
                ].join('\n\n'),
              )
            }
          >
            <Download size={16} />
            {t('Download project notes|تنزيل ملاحظات المشروع')}
          </button>
        </div>
      </div>
    </>
  )
}

export function Exams({ m }) {
  const { s, t, field, patch, complete } = useApp()
  const [idx, index] = useState(() => {
    const e = s.exam[m]
    return e && !e.sent ? Math.max(0, range(5).find((i) => e.answers[i] === undefined) ?? 4) : 0
  })
  if (!modules[m])
    return (
      <>
        <Title
          title={t('Exams|الامتحانات')}
          sub={t(
            'Five new scenarios per module. Score at least 80% to pass and earn 150 XP once. Explanations follow submission.|خمسة مواقف جديدة لكل وحدة. احصل على 80٪ للنجاح و150 نقطة مرة واحدة. التفسير بعد التسليم.',
          )}
        />
        <div className="cards">
          {modules.map((name, i) => {
            const best = Math.max(0, ...s.history.filter((h) => h.m === i).map((h) => h.score * 20))
            return (
              <a className="panel card" key={i} href={'#exams/' + i}>
                <div className="flex between">
                  <Pixel n={i} />
                  <small>
                    {t('Module|الوحدة')} {pad(i + 1)}
                  </small>
                </div>
                <h3>{t(name)}</h3>
                <p>
                  {t('Best score|أفضل نتيجة')} · {best}%
                </p>
                <div className="between flex">
                  <span className="link">
                    {t(
                      s.exam[i]?.sent
                        ? 'View results|عرض النتائج'
                        : s.exam[i]
                          ? 'Continue exam|تابع الامتحان'
                          : 'Start exam|ابدأ الامتحان',
                    )}
                    <Arrow />
                  </span>
                  {s.done['e' + i] && <Check className="green" />}
                </div>
              </a>
            )
          })}
        </div>
      </>
    )
  const exam = s.exam[m] || { answers: {} },
    items = lessons.filter((x) => x.m === m),
    answers = exam.answers,
    score = items.filter((_, i) => answers[i] === 0).length
  const choice = answers[idx],
    answered = items.filter((_, i) => answers[i] !== undefined).length
  function submit() {
    if (answered !== 5) return
    patch({
      reviewed: {
        ...s.reviewed,
        ...Object.fromEntries(items.filter((l) => answers[l.i] !== 0).map((l) => [l.id, false])),
      },
      exam: { ...s.exam, [m]: { ...exam, sent: true } },
      history: [...s.history, { m, score, date: dateKey() }],
    })
    if (score >= 4) complete('e' + m, 150)
    window.scrollTo(0, 0)
  }
  const question = (l, i) => (
    <section key={l.id} className="panel quiz">
      <small>
        {t('Question|السؤال')} {i + 1} / 5
      </small>
      <h3>{t(l.fields[19])}</h3>
      <Choices
        seed={l.id * 5 + Math.floor(l.id / 2) + 2}
        items={l.fields.slice(20, 23)}
        value={answers[i]}
        onPick={(k) => field('exam', m, { answers: { ...answers, [i]: k } })}
        locked={exam.sent}
        reveal={exam.sent}
      />
      {exam.sent && (
        <>
          <Result right={answers[i] === 0}>{t(l.fields[23])}</Result>
          <a className="link" href={'#lesson/' + l.id}>
            {t(l.title)}
            <Arrow />
          </a>
        </>
      )}
    </section>
  )
  return (
    <div className="exam">
      <Back to="exams">{t('Exams|الامتحانات')}</Back>
      <Title
        title={t(modules[m])}
        sub={t('Module exam · 80% to pass · 150 XP|امتحان الوحدة · النجاح 80٪ · 150 نقطة')}
      />
      {exam.sent ? (
        <div className="stack">
          <div className="panel flex wrap between">
            <h2 className={score >= 4 ? 'green' : 'failure'}>
              {score * 20}% · {t(score >= 4 ? 'Passed|ناجح' : 'Review recommended|تحتاج للمراجعة')}
            </h2>
            <button
              className="btn secondary"
              onClick={() => {
                index(0)
                field('exam', m, { answers: {} })
              }}
            >
              <RotateCcw size={16} />
              {t('Retake exam|أعد الامتحان')}
            </button>
          </div>
          {items.map(question)}
        </div>
      ) : (
        <>
          <div className="filters flex">
            {range(5).map((i) => (
              <button
                key={i}
                className={answers[i] !== undefined ? 'green' : ''}
                aria-pressed={idx === i}
                onClick={() => index(i)}
              >
                {pad(i + 1)}
                {answers[i] !== undefined ? ' ✓' : ''}
              </button>
            ))}
          </div>
          {question(items[idx], idx)}
          <div className="actions flex between">
            <button className="btn secondary" disabled={idx === 0} onClick={() => index(idx - 1)}>
              {t('Previous|السابق')}
            </button>
            {idx === 4 && answered === 5 ? (
              <button className="btn" onClick={submit}>
                {t('Submit exam|سلّم الامتحان')}
              </button>
            ) : (
              <button
                className="btn"
                disabled={choice === undefined}
                onClick={() =>
                  index(idx === 4 ? items.findIndex((_, j) => answers[j] === undefined) : idx + 1)
                }
              >
                {t('Next question|السؤال التالي')}
                <Arrow />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
