import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  Route,
  SquareTerminal,
  ScanSearch,
  FolderKanban,
  ClipboardCheck,
  ChartNoAxesColumn,
  Bookmark,
  Settings,
  Search,
  PanelLeft,
  Menu,
  X,
  Flame,
  Globe2,
  ChevronDown,
  ChevronRight,
  Check,
  Clock3,
  BookOpen,
  CalendarDays,
  ChevronUp,
  Download,
  Upload,
  WifiOff,
  Trophy,
  Zap,
  Pencil,
  CheckCircle2,
  Target,
} from 'lucide-react'
import { modules, lessons, labs } from './data'
import { projects } from './projects'
import {
  Context,
  useApp,
  range,
  pad,
  offset,
  dateKey,
  Title,
  level,
  Next,
  Arrow,
  Bar,
  go,
  download,
  LessonLink,
} from './shared'
import { Pixel, colors } from './Pixel'
import { Playground } from './play'
import { Simulator, cases } from './sim'
import { Bot, GraduationCap } from 'lucide-react'
import { Lesson, Practice, Project, Exams } from './study'
const nav = [
  ['home', 'Dashboard|الرئيسية', LayoutDashboard],
  ['path', 'Learning path|مسار التعلّم', Route],
  ['sim', 'Agent simulator|محاكي الوكلاء', Bot],
  ['labs', 'Code labs|مختبرات البرمجة', SquareTerminal],
  ['review', 'AI code review|مراجعة الكود', ScanSearch],
  ['projects', 'Projects|المشاريع', FolderKanban],
  ['exams', 'Exams|الامتحانات', ClipboardCheck],
  ['progress', 'My progress|تقدّمي', ChartNoAxesColumn],
  ['saved', 'Bookmarks|المحفوظات', Bookmark],
  ['settings', 'Settings|الإعدادات', Settings],
]
const initial = {
  reviewed: {},
  version: 1,
  lang: 'en',
  name: '',
  goal: 100,
  sim: {},
  done: {},
  saved: [],
  notes: {},
  drafts: {},
  checks: {},
  answers: {},
  attempts: {},
  exam: {},
  history: [],
  active: null,
  days: {},
}
const key = 'academy.profile.v1'
function restore(obj) {
  if (
    !obj ||
    obj.version !== 1 ||
    !['en', 'ar'].includes(obj.lang) ||
    typeof obj.name !== 'string' ||
    ![50, 100, 150, 200, 300].includes(obj.goal)
  )
    throw Error()
  for (let k of ['done', 'notes', 'drafts', 'answers', 'attempts', 'checks', 'exam', 'days']) {
    if (!obj[k] || obj[k].constructor !== Object) throw Error()
  }
  for (const k of ['sim', 'reviewed']) if (obj[k] === undefined) obj[k] = {}
  const validIndex = (i, limit) => Number.isInteger(i) && i >= 0 && i < limit
  if (
    obj.sim?.constructor !== Object ||
    obj.reviewed?.constructor !== Object ||
    Object.values(obj.sim).some((x) => !validIndex(x, 5))
  )
    throw Error()
  for (const e of Object.values(obj.exam)) {
    if (e?.answers?.constructor !== Object || Object.values(e.answers).some((x) => !validIndex(x, 3)))
      throw Error()
  }
  if (
    Object.values(obj.attempts).some((x) => !Number.isSafeInteger(x) || x < 1) ||
    Object.values(obj.answers).some((x) => !validIndex(x, 3))
  )
    throw Error()
  if (
    !Array.isArray(obj.saved) ||
    obj.saved.some((x) => !validIndex(x, 30)) ||
    !Array.isArray(obj.history) ||
    obj.history.some((h) => !validIndex(h.m, 6) || typeof h.date !== 'string' || !validIndex(h.score, 6))
  )
    throw Error()
  if (![...Object.values(obj.drafts), ...Object.values(obj.notes)].every((x) => typeof x === 'string'))
    throw Error()
  if (obj.active !== null && !validIndex(obj.active, 30)) throw Error()
  for (const [id, d] of Object.entries(obj.done))
    if (!/^[lxeps]\d+$/.test(id) || !d || !Number.isFinite(d.xp) || typeof d.date !== 'string')
      throw Error()
  return { ...initial, ...obj }
}
function load() {
  try {
    return restore(JSON.parse(localStorage.getItem(key)))
  } catch {
    return initial
  }
}
function App() {
  const [s, set] = useState(load),
    [hash, route] = useState(location.hash),
    [popup, open] = useState(''),
    [collapsed, fold] = useState(false),
    [menu, show] = useState(false),
    [online, net] = useState(navigator.onLine),
    [failed, warn] = useState(false),
    [ready, cache] = useState(false),
    [day, tick] = useState(dateKey())
  const ar = s.lang === 'ar'
  const t = (str) => {
    let [en, arabic] = String(str ?? '').split('|')
    return ar && arabic ? arabic : en
  }
  const patch = (data) => set((old) => ({ ...old, ...(typeof data === 'function' ? data(old) : data) }))
  const field = (k, id, value) => patch((old) => ({ [k]: { ...old[k], [id]: value } }))
  function complete(id, xp) {
    patch((old) =>
      old.done[id]
        ? {}
        : {
            done: { ...old.done, [id]: { date: dateKey(), xp } },
            days: { ...old.days, [dateKey()]: true },
          },
    )
  }
  const previous = useRef(null)
  useEffect(() => {
    try {
      const json = JSON.stringify(s)
      if (previous.current !== json) localStorage.setItem(key, json)
      previous.current = json
      warn(false)
    } catch {
      warn(true)
    }
  }, [s])
  useEffect(() => {
    const sync = (e) => {
      if (e.key !== key || !e.newValue) return
      try {
        const imported = restore(JSON.parse(e.newValue))
        previous.current = JSON.stringify(imported)
        set(imported)
      } catch {
        warn(true)
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
    document.documentElement.lang = s.lang
  }, [ar])
  useEffect(() => {
    const change = () => {
      route(location.hash)
      open('')
      show(false)
      window.scrollTo(0, 0)
    }
    const keys = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open('search')
      }
      if (e.key === 'Escape') {
        open('')
        show(false)
      }
    }
    const connected = () => net(navigator.onLine)
    const interval = setInterval(() => tick(dateKey()), 30000)
    if ('serviceWorker' in navigator)
      navigator.serviceWorker
        .register('./sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => cache(true))
        .catch(() => cache(false))
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', keys)
    window.addEventListener('offline', connected)
    window.addEventListener('online', connected)
    return () => {
      clearInterval(interval)
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', keys)
      window.removeEventListener('offline', connected)
      window.removeEventListener('online', connected)
    }
  }, [])
  const [raw, n] = hash.slice(1).split('/'),
    id = Number(n)
  const screen = nav.some(([k]) => k === raw) || raw === 'play' || raw === 'lesson' ? raw : 'home'
  const section = screen === 'lesson' ? 'path' : screen === 'play' ? 'labs' : screen
  const xp = Object.values(s.done).reduce((sum, x) => sum + x.xp, 0)
  const done = (k) => Object.keys(s.done).filter((x) => x.startsWith(k)).length
  let streak = 0
  for (let i = s.days[day] ? 0 : 1; s.days[dateKey(offset(-i))] && i < 10000; i++) streak++
  const name = s.name.trim() || t('Coder|مبرمج')
  const daily = (d) =>
    Object.values(s.done)
      .filter((x) => x.date === d)
      .reduce((a, x) => a + x.xp, 0)
  const context = {
    s,
    t,
    ar,
    patch,
    field,
    complete,
    open,
    xp,
    done,
    streak,
    name,
    daily,
    ready,
    set,
    day,
  }
  const title = t(nav.find(([k]) => k === section)[1])
  let page
  if (screen === 'home') page = <Home />
  else if (screen === 'play') page = <Playground id={id} />
  else if (screen === 'lesson' && lessons[id]) page = <Lesson l={lessons[id]} />
  else if (section === 'path') page = <Path selected={id} />
  else if (['labs', 'review', 'projects', 'exams'].includes(screen)) {
    if (screen === 'exams') page = <Exams m={id} />
    else if (screen === 'projects' && projects[id]) page = <Project p={projects[id]} />
    else if (screen !== 'projects' && labs[id] && !!labs[id].review === (screen === 'review'))
      page = <Practice lab={labs[id]} />
    else page = <Library section={screen} title={title} />
  } else if (screen === 'sim') page = <Simulator id={id} />
  else if (screen === 'progress') page = <Progress />
  else if (screen === 'saved')
    page = (
      <>
        <Title title={title} sub={t('Lessons saved for another look.|دروس حفظتها للمراجعة.')} />
        <div className="panel">
          {s.saved.length ? (
            s.saved.map((i) => <LessonLink key={i} id={i} />)
          ) : (
            <div className="empty">
              <Bookmark size={30} />
              <p>
                {t(
                  'Use the bookmark icon next to a lesson to save it here.|اضغط رمز الحفظ بجانب الدرس لتجده هنا.',
                )}
              </p>
              <a className="btn" href="#path">
                {t('Browse lessons|تصفّح الدروس')}
              </a>
            </div>
          )}
        </div>
      </>
    )
  else page = <Preferences />
  return (
    <Context.Provider value={context}>
      <div className={'app ' + (collapsed ? 'collapsed ' : '') + (menu ? 'opened' : '')}>
        {menu && <div className="shade" onClick={() => show(false)} />}
        <aside>
          <a href="#home" className="brand flex" dir="ltr" onClick={() => show(false)}>
            <img src="./bot.svg" width="38" alt="" />
            <div>
              Agentic Coder<span>Academy</span>
            </div>
          </a>
          <nav>
            {nav.slice(0, 9).map(([k, label, Icon], i) => (
              <React.Fragment key={k}>
                {[0, 7].includes(i) && <h6>{t(i ? 'Personal|شخصي' : 'Workspace|مساحة العمل')}</h6>}
                <a
                  href={'#' + k}
                  className={section === k ? 'active' : ''}
                  aria-current={section === k ? 'page' : undefined}
                  onClick={() => show(false)}
                >
                  <Icon />
                  {t(label)}
                </a>
              </React.Fragment>
            ))}
          </nav>
          <div className="bottom">
            <a
              href="#settings"
              className={section === 'settings' ? 'active' : ''}
              onClick={() => show(false)}
            >
              <Settings />
              {t('Settings|الإعدادات')}
            </a>
            <a href="#settings" className="profile" onClick={() => show(false)}>
              <span className="avatar" />
              <div className="grow">
                <strong>{name}</strong>
                <small>
                  {t('Level|المستوى')} {1 + Math.floor(xp / 250)} · {t('Learner|متعلّم')}
                </small>
              </div>
              <ChevronRight className="dir" />
            </a>
          </div>
        </aside>
        <div className="body">
          <header className="top flex">
            <button
              className="icon desktop"
              title={t('Toggle sidebar|تبديل القائمة')}
              onClick={() => fold(!collapsed)}
            >
              <PanelLeft />
            </button>
            <button className="icon mobile" title={t('Menu|القائمة')} onClick={() => show(true)}>
              <Menu />
            </button>
            <i className="divider" />
            <strong>{title}</strong>
            <button
              className="search end flex"
              onClick={() => open('search')}
              aria-label={t('Search|بحث')}
            >
              <Search size={17} />
              <span>{t('Search academy…|ابحث في الأكاديمية…')}</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="language flex"
              onClick={() => patch({ lang: ar ? 'en' : 'ar' })}
              title={t('Switch to Arabic|تغيير إلى الإنجليزية')}
            >
              <Globe2 size={17} />
              {ar ? 'EN' : 'العربية'}
            </button>
            <i className="divider" />
            <a className="stat flex" href="#progress" title={t('Day streak|سلسلة الأيام')}>
              <Flame size={19} color="#ff9945" fill="#ff9945" />
              {streak}
            </a>
            <a className="stat points flex" href="#progress">
              <Zap size={18} fill="currentColor" />
              {xp} XP
            </a>
          </header>
          {failed && (
            <div className="alert">
              {t(
                'Storage is full or blocked. Export your progress in Settings before closing.|التخزين ممتلئ أو محظور. صدّر التقدم من الإعدادات قبل الإغلاق.',
              )}
            </div>
          )}
          {!online && (
            <div className="alert inline">
              <WifiOff size={15} />
              {t('Offline mode|وضع دون اتصال')}
            </div>
          )}
          <main key={hash}>{page}</main>
        </div>
        {popup && <Dialog kind={popup} />}
      </div>
    </Context.Provider>
  )
}
function Home() {
  const { s, t, ar, name, done } = useApp()
  const current =
    (s.active !== null && !s.done['l' + s.active] && lessons[s.active]) ||
    lessons.find((l) => !s.done['l' + l.id]) ||
    lessons[0]
  const { m, i, id, title, time } = current
  const resume = s.active === id && !s.done['l' + id]
  const challenge = labs.filter((l) => l.review && !s.done['x' + l.id])[0] || labs[6]
  return (
    <>
      <div className="welcome between flex">
        <h1>
          {t('Welcome|مرحباً')}
          {ar ? '، ' : ', '}
          {<bdi>{name}</bdi>}
          <span className="wave">👋</span>
        </h1>
        <span className="date inline">
          <CalendarDays size={16} />
          {new Date().toLocaleDateString(ar ? 'ar-DZ' : 'en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>
      <section className="hero">
        <div className="scenery" />
        <div className="herotext">
          <div className="kicker inline">
            <span className="live" />
            {t(
              resume
                ? 'Continue learning|تابع تعلّمك'
                : done('l') === 30
                  ? 'Revise your lessons|راجع دروسك'
                  : 'Up next|الدرس التالي',
            )}
          </div>
          <h2>{t(title)}</h2>
          <p>{t(modules[m])}</p>
          <div className="meta flex">
            <span>
              <BookOpen size={16} />
              {t('Lesson|الدرس')} {i + 1} {t('of|من')} 5
            </span>
            <i />
            <span>
              <Clock3 size={16} />
              {time} {t('min|دقائق')}
            </span>
            <i />
            <span>
              <ChartNoAxesColumn size={16} />
              {t(level(m))}
            </span>
          </div>
          <a className="btn" href={'#lesson/' + id}>
            {t(
              resume
                ? 'Resume lesson|متابعة الدرس'
                : s.done['l' + id]
                  ? 'Review lesson|مراجعة الدرس'
                  : 'Start lesson|ابدأ الدرس',
            )}
            <Arrow />
          </a>
        </div>
      </section>
      <div className="columns homegrid">
        <section>
          <div className="flex between sectionhead">
            <h2>{t('Learning path|مسار التعلّم')}</h2>
            <a className="link" href="#path">
              {t('View all|عرض الكل')}
              <Arrow />
            </a>
          </div>
          <div className="rows">
            {modules.slice(Math.min(m, 2), Math.min(m, 2) + 4).map((x, j) => (
              <ModuleRow key={x} m={Math.min(m, 2) + j} current={j + Math.min(m, 2) === m} />
            ))}
          </div>
        </section>
        <div className="rail">
          <GoalCard />
          <section className="panel challenge">
            <div className="inline violet">
              <ScanSearch size={18} />
              {t('Review challenge|تحدّي المراجعة')}
            </div>
            <h3>{t(challenge.title)}</h3>
            <p>
              {t(
                'Find the bug in an AI-generated patch and make the tests pass.|اكتشف الخلل في تعديل الوكيل وصحّحه لاجتياز الاختبارات.',
              )}
            </p>
            <a className="link violet" href={'#review/' + challenge.id}>
              {t('Start challenge|ابدأ التحدّي')}
              <Arrow />
            </a>
            <div className="bolt">
              <Pixel n={6} size={54} />
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
function GoalCard() {
  const { s, t, open, daily, day, ar } = useApp(),
    today = daily(day)
  return (
    <section className="panel goal">
      <div className="between flex">
        <h2 className="inline">
          <Target size={21} className="green" />
          {t('Daily goal|الهدف اليومي')}
        </h2>
        <button title={t('Edit daily goal|تعديل الهدف')} className="icon" onClick={() => open('goal')}>
          <Pencil size={15} />
        </button>
      </div>
      <div className="between flex count">
        <b dir="ltr">
          {today} <span>/ {s.goal} XP</span>
        </b>
        <strong className="green">{Math.min(100, Math.floor((today / s.goal) * 100))}%</strong>
      </div>
      <Bar value={Math.min(today, s.goal)} max={s.goal} />
      <div className="week flex between">
        {range(7).map((i) => {
          const d = offset(i - new Date().getDay()),
            key = dateKey(d),
            value = daily(key)
          return (
            <div key={i} className={key === day ? 'today' : ''} title={key + ' · ' + value + ' XP'}>
              <small>
                {ar
                  ? ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'][i]
                  : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}
              </small>
              <span style={{ '--val': Math.min(100, (value * 100) / s.goal) + '%' }}>
                {value >= s.goal ? <Check size={16} /> : key === day ? <i /> : null}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
function ModuleRow({ m, current, onClick, expanded }) {
  const { s, t } = useApp(),
    count = range(5).filter((i) => s.done['l' + (m * 5 + i)]).length
  return (
    <a
      className={'module flex ' + (current ? 'current' : '')}
      href={'#path/' + m}
      onClick={onClick}
      aria-expanded={expanded}
    >
      <span className="tile" style={{ background: colors[m] + '10' }}>
        <Pixel n={m} size={32} />
      </span>
      <div className="grow">
        <small>
          {t('Module|الوحدة')} {pad(m + 1)}
        </small>
        <h3>{t(modules[m])}</h3>
      </div>
      <div className="modprogress">
        <small>
          {count}/5 {t('lessons|دروس')}
        </small>
        <Bar value={count} max={5} />
      </div>
      {expanded === undefined ? (
        <Next />
      ) : expanded ? (
        <ChevronUp size={17} />
      ) : (
        <ChevronDown size={17} />
      )}
    </a>
  )
}
function Path({ selected }) {
  const { s, t, done } = useApp(),
    current = lessons.find((l) => !s.done['l' + l.id])?.m
  const [expanded, expand] = useState(modules[selected] ? selected : (current ?? 0))
  useEffect(() => {
    if (expanded >= 0 && modules[selected])
      document.getElementById('m' + expanded)?.scrollIntoView({ block: 'start' })
  }, [])
  return (
    <>
      <Title
        title={t('Learning path|مسار التعلّم')}
        sub={t(
          '6 modules from beginner to expert. Start anywhere or follow the sequence.|6 وحدات من البداية إلى الاحتراف. اختر أي درس أو اتبع الترتيب.',
        )}
      />
      <div className="panel overall">
        <div className="between flex">
          <b>
            {done('l')} / 30 {t('lessons complete|درساً مكتملاً')}
          </b>
          <b className="green">{Math.round((done('l') / 30) * 100)}%</b>
        </div>
        <Bar value={done('l')} max={30} />
      </div>
      {modules.map((title, m) => (
        <section id={'m' + m} key={m} className="panel pathmodule">
          <ModuleRow
            m={m}
            current={current === m}
            expanded={expanded === m}
            onClick={(e) => {
              e.preventDefault()
              expand(expanded === m ? -1 : m)
            }}
          />
          {expanded === m && (
            <div className="modulebody">
              {lessons
                .filter((l) => l.m === m)
                .map((l) => (
                  <LessonLink id={l.id} key={l.id} />
                ))}
              <a className="link" href={'#exams/' + m}>
                <GraduationCap size={19} />
                {t('Module exam|امتحان الوحدة')}
                <Arrow />
              </a>
            </div>
          )}
        </section>
      ))}
    </>
  )
}
function Library({ section, title }) {
  const { t, s } = useApp(),
    [filter, choose] = useState(0),
    project = section === 'projects'
  const items = project ? projects : labs.filter((l) => !!l.review === (section === 'review'))
  return (
    <>
      <Title
        title={title}
        action={
          section === 'labs' && (
            <a className="btn" href="#play/1">
              <SquareTerminal size={17} />
              {t('Playground|ساحة التجارب')}
            </a>
          )
        }
        sub={t(
          project
            ? 'Build in your own workspace. Keep milestones and evidence here.|نفّذ في مساحة عملك واحفظ المراحل والأدلة هنا.'
            : section === 'labs'
              ? 'Write and run Python or SQLite in your browser. Drafts save automatically.|اكتب وشغّل بايثون وSQLite في المتصفح. تُحفظ المسودات تلقائياً.'
              : 'Diagnose a generated patch, correct it, then verify the behavior.|شخّص تعديلاً مولّداً وصحّحه ثم تحقّق من السلوك.',
        )}
      />
      {!project && (
        <div className="filters flex">
          {['All|الكل', 'Python', 'SQL'].map((label, i) => (
            <button key={i} onClick={() => choose(i)} aria-pressed={filter === i}>
              {t(label)}
            </button>
          ))}
        </div>
      )}
      <div className="cards">
        {items
          .filter((l) => filter === 0 || l.sql === (filter === 2))
          .map((x, i) => {
            const id = x.id,
              m = project ? x.m : lessons[x.lesson].m,
              complete = s.done[(project ? 'p' : 'x') + id]
            return (
              <a className="panel card" key={id} href={'#' + section + '/' + id}>
                <div className="flex between">
                  <Pixel n={project ? m : x.sql ? 2 : 1} />
                  <small>
                    {complete ? (
                      <span className="green inline">
                        <Check size={14} />
                        {t('Completed|مكتمل')}
                      </span>
                    ) : project ? (
                      pad(id + 1) + ' / 05'
                    ) : x.sql ? (
                      'SQLite'
                    ) : (
                      'Python'
                    )}
                  </small>
                </div>
                <h3>{t(x.title)}</h3>
                <p>{t(x.task || x.brief)}</p>
                <div className="flex between">
                  <small>
                    {t(level(m))} · {project ? 200 : x.review ? 100 : 75} XP
                  </small>
                  <Arrow />
                </div>
              </a>
            )
          })}
      </div>
    </>
  )
}

function Progress() {
  const { t, s, xp, streak, done } = useApp(),
    scores = s.history,
    attempts = Object.keys(s.attempts)
  const badges = [
    ['First steps|أول خطوة', 'Pass one lesson|اجتز درساً', done('l') > 0],
    ['Builder|المطوّر', 'Pass three labs or reviews|اجتز ثلاثة تطبيقات', done('x') >= 3],
    ['Consistent|المثابر', 'Study three days|تعلّم ثلاثة أيام', Object.keys(s.days).length >= 3],
    ['Exam ace|المتفوق', 'Score 100% on an exam|علامة امتحان كاملة', scores.some((x) => x.score === 5)],
    ['Architect|المعماري', 'Complete all projects|أنجز كل المشاريع', done('p') === 5],
    [
      'Graduate|الخرّيج',
      'Pass all lessons and exams|اجتز الدروس والامتحانات',
      done('l') === 30 && done('e') === 6,
    ],
  ]
  return (
    <>
      <Title
        title={t('My progress|تقدّمي')}
        sub={t(
          'First completions earn XP. Each passed lesson earns 50 XP.|تكسب نقاطاً عند أول إكمال. كل درس ناجح يمنح 50 نقطة.',
        )}
      />
      <div className="metrics">
        {[
          [xp, 'Total XP|مجموع النقاط'],
          [streak, 'Day streak|أيام متتالية'],
          [done('l') + '/30', 'Lessons|الدروس'],
          [done('x') + done('s') + '/15', 'Practice|التطبيقات'],
          [
            attempts.length
              ? Math.round(
                  (attempts.filter((id) => s.attempts[id] === 1 && s.done['l' + id]).length /
                    attempts.length) *
                    100,
                ) + '%'
              : '—',
            'First-try quizzes|نجاح بأول محاولة',
          ],
          [done('e') + '/6', 'Exams passed|امتحانات ناجحة'],
        ].map(([value, label]) => (
          <div className="panel" key={label}>
            <small>{t(label)}</small>
            <h2>{value}</h2>
          </div>
        ))}
      </div>
      <Activity />
      <div className="columns">
        <section className="panel mastery">
          <h2>{t('Skill mastery|إتقان المهارات')}</h2>
          <p>
            {t(
              'Each lesson quiz counts for 10%. Your best module exam contributes up to 50%.|كل اختبار درس يساوي 10٪ وأفضل امتحان للوحدة يضيف حتى 50٪.',
            )}
          </p>
          {modules.map((title, m) => {
            const score =
              10 *
              (lessons.filter((l) => l.m === m && s.done['l' + l.id]).length +
                Math.max(0, ...scores.filter((x) => x.m === m).map((x) => x.score)))
            return (
              <a href={'#path/' + m} key={title}>
                <div className="between flex">
                  <b>{t(title)}</b>
                  <small>{score}%</small>
                </div>
                <Bar value={score} />
              </a>
            )
          })}
        </section>
        <div className="rail">
          <GoalCard />
          <div className="panel">
            <h3>{t('Exam history|سجل الامتحانات')}</h3>
            {scores.length ? (
              scores
                .slice()
                .reverse()
                .map((x, i) => (
                  <a key={i} className="flex between row" href={'#exams/' + x.m}>
                    {t('Module|وحدة')} {x.m + 1}
                    <small>{x.date}</small>
                    <b>{x.score * 20}%</b>
                  </a>
                ))
            ) : (
              <p>{t('Take an exam to see your scores.|اجتز امتحاناً لعرض نتائجك.')}</p>
            )}
            <a className="link" href="#exams">
              {t('Exams|الامتحانات')}
              <Arrow />
            </a>
          </div>
        </div>
      </div>
      <h2 className="sectionhead">{t('Achievements|الإنجازات')}</h2>
      <div className="cards badges">
        {badges.map(([label, sub, earned], i) => (
          <div key={label} className={'panel flex ' + (earned ? '' : 'muted')}>
            <Trophy size={25} color={earned ? colors[i] : undefined} />
            <div>
              <b>{t(label)}</b>
              <small>{t(sub)}</small>
            </div>
            {earned && <Check size={16} className="end green" />}
          </div>
        ))}
      </div>
    </>
  )
}
function GoalInput() {
  const { s, t, patch } = useApp()
  return (
    <>
      <p>
        {t(
          'Set a daily XP target. One new lesson earns 50 XP, a lab 75 XP and a review 100 XP.|حدّد هدف النقاط اليومي. يمنح الدرس الجديد 50 نقطة والمختبر 75 والمراجعة 100.',
        )}
      </p>
      <div className="filters flex">
        {[50, 100, 150, 200, 300].map((x) => (
          <button key={x} aria-pressed={s.goal === x} onClick={() => patch({ goal: x })}>
            {x} XP
          </button>
        ))}
      </div>
    </>
  )
}
function Preferences() {
  const { t, s, set, patch, ready } = useApp(),
    file = useRef()
  async function importData(e) {
    const f = e.target.files[0]
    if (!f) return
    e.target.value = ''
    try {
      if (f.size > 4000000) throw Error()
      const profile = restore(JSON.parse(await f.text()))
      if (
        confirm(t('Replace your current progress with this backup?|استبدال التقدم الحالي بهذه النسخة؟'))
      ) {
        localStorage.setItem(key, JSON.stringify(profile))
        set(profile)
        go('home')
      }
    } catch {
      alert(
        t(
          'This backup cannot be loaded. Check its format and available space.|تعذر تحميل النسخة. تحقق من تنسيقها والمساحة المتاحة.',
        ),
      )
    }
  }
  return (
    <>
      <Title title={t('Settings|الإعدادات')} />
      <div className="stack preferences">
        <section className="panel">
          <h2>{t('Personal profile|الملف الشخصي')}</h2>
          <label>
            {t('Display name|اسم العرض')}
            <input
              value={s.name}
              maxLength={24}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder={t('Coder|مبرمج')}
            />
          </label>
          <label>
            {t('Language|اللغة')}
            <select value={s.lang} onChange={(e) => patch({ lang: e.target.value })}>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </label>
        </section>
        <section className="panel">
          <h2>{t('Daily goal|الهدف اليومي')}</h2>
          <GoalInput />
        </section>
        <section className="panel">
          <h2>{t('Storage & offline access|التخزين والعمل دون اتصال')}</h2>
          <p className="inline">
            {ready ? <CheckCircle2 className="green" size={18} /> : null}
            {t(
              ready
                ? 'Available offline on this browser|متاح دون اتصال في هذا المتصفح'
                : 'Offline cache not ready|التخزين دون اتصال غير جاهز',
            )}
          </p>
          <p>
            {t(
              'Progress lives in this browser on this address. Export before clearing browser data or changing devices. Your backup includes code and notes. Keep secrets out of them.|التقدّم محفوظ في هذا المتصفح على هذا العنوان. صدّر قبل حذف البيانات أو تغيير الجهاز. تتضمن النسخة الكود والملاحظات، لا تضع أسراراً فيها.',
            )}
          </p>
          <div className="flex wrap">
            <button
              className="btn"
              onClick={() => download('academy-' + dateKey() + '.json', JSON.stringify(s))}
            >
              <Download size={16} />
              {t('Export progress|تصدير التقدّم')}
            </button>
            <button className="btn secondary" onClick={() => file.current.click()}>
              <Upload size={16} />
              {t('Import backup|استيراد نسخة')}
            </button>
            <input ref={file} hidden type="file" accept=".json" onChange={importData} />
          </div>
        </section>
      </div>
    </>
  )
}
function Dialog({ kind }) {
  const { open, t } = useApp(),
    ref = useRef(),
    [q, query] = useState('')
  useEffect(() => {
    ref.current.showModal()
  }, [])
  const search = kind === 'search'
  const results = [
    ['play/1', 'Playground|ساحة التجارب', 'Python & SQLite'],
    ...nav.map(([key, label]) => [key, label, 'Workspace|مساحة العمل']),
    ...modules.map((title, i) => ['path/' + i, title, 'Module|وحدة']),
    ...lessons.map((l) => ['lesson/' + l.id, l.title, modules[l.m], l.fields.slice(0, 5).join(' ')]),
    ...labs.map((l) => [
      (l.review ? 'review/' : 'labs/') + l.id,
      l.title,
      l.review ? 'AI code review|مراجعة الكود' : 'Code labs|مختبرات',
      l.task,
    ]),
    ...cases.map((c) => ['sim/' + c.id, c.title, 'Agent simulator|محاكي الوكلاء', c.brief]),
    ...projects.map((p) => ['projects/' + p.id, p.title, 'Project|مشروع', p.brief]),
  ]
  const rank = (r) =>
    [r[1], r[2], r[3]].findIndex((x) => x?.toLowerCase().includes(q.toLowerCase().trim()))
  const matches = results.filter((r) => rank(r) >= 0).sort((a, b) => rank(a) - rank(b))
  return (
    <dialog
      ref={ref}
      onCancel={() => open('')}
      onClick={(e) => {
        if (e.target === ref.current) open('')
      }}
    >
      <div className="dialogbody">
        <div className="between flex">
          <h2>{t(search ? 'Search academy|بحث في الأكاديمية' : 'Daily goal|الهدف اليومي')}</h2>
          <button className="icon" title={t('Close|إغلاق')} onClick={() => open('')}>
            <X />
          </button>
        </div>
        {search ? (
          <>
            <input
              autoFocus
              placeholder={t('Search lessons, labs, projects…|ابحث عن درس أو مختبر أو مشروع…')}
              value={q}
              onChange={(e) => query(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches.length) {
                  open('')
                  go(matches[0][0])
                }
              }}
            />
            <div className="matches">
              {matches.map(([key, title, label]) => (
                <a className="row flex" href={'#' + key} key={key} onClick={() => open('')}>
                  <div>
                    {t(title)}
                    <small>{t(label)}</small>
                  </div>
                  <Next />
                </a>
              ))}
              {!matches.length && (
                <p>{t('No matches. Try a shorter keyword.|لا توجد نتائج. جرّب كلمة أقصر.')}</p>
              )}
            </div>
          </>
        ) : (
          <>
            <GoalInput />
            <button className="btn" onClick={() => open('')}>
              {t('Done|تم')}
            </button>
          </>
        )}
      </div>
    </dialog>
  )
}
createRoot(document.getElementById('root')).render(<App />)

function Activity() {
  const { s, t, daily, ar } = useApp()
  const data = range(14).map((i) => {
    const d = offset(i - 13)
    return {
      label: d.toLocaleDateString(ar ? 'ar-DZ' : 'en', { day: 'numeric', month: 'short' }),
      xp: daily(dateKey(d)),
    }
  })
  const max = Math.max(s.goal, ...data.map((d) => d.xp))
  const [selected, select] = useState(13)
  const review = lessons.filter(
    (l) =>
      (s.attempts[l.id] > 1 ||
        (s.attempts[l.id] && !s.done['l' + l.id]) ||
        (s.exam[l.m]?.sent && s.exam[l.m].answers[l.i] !== 0)) &&
      !s.reviewed[l.id],
  )
  const x = data[selected]
  return (
    <>
      <section className="panel activity">
        <div className="between flex wrap">
          <h2>{t('Last 14 days|آخر 14 يوماً')}</h2>
          <b className="green" aria-live="polite">
            {x.label} · {x.xp} XP
          </b>
        </div>
        <div className="history">
          {data.map(({ label, xp }, i) => (
            <button
              key={i}
              onClick={() => select(i)}
              className={selected === i ? 'focus' : ''}
              aria-label={label + ' ' + xp + ' XP'}
              title={label + ' · ' + xp + ' XP'}
            >
              <i style={{ height: Math.max(4, (xp / max) * 100) + '%' }} />
            </button>
          ))}
        </div>
        <div className="between flex">
          <small>{data[0].label}</small>
          <small>{data.reduce((sum, x) => sum + x.xp, 0)} XP</small>
          <small>{t('Today|اليوم')}</small>
        </div>
      </section>
      {review.length > 0 && (
        <section className="panel activity">
          <h2>{t('Recommended review|دروس للمراجعة')}</h2>
          <p>
            {t(
              'These concepts needed another attempt in a quiz or exam. Revisit the example, then check your understanding.|احتجت إلى محاولة إضافية في هذه المفاهيم. راجع المثال وأعد اختبار فهمك.',
            )}
          </p>
          {review.map((l) => (
            <a className="row flex between" key={l.id} href={'#lesson/' + l.id}>
              {t(l.title)}
              <Next />
            </a>
          ))}
        </section>
      )}
    </>
  )
}
