import React, { createContext, useContext, useState } from 'react'
import { ArrowRight, ArrowLeft, Check, Bookmark, ChevronRight, Copy, Lightbulb } from 'lucide-react'
import { lessons, levels } from './data'
export const Context = createContext(null)
export const useApp = () => useContext(Context)
export const level = (m) => levels[[0, 0, 1, 1, 2, 3][m]]
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export const pad = (n) => String(n).padStart(2, '0')
export function dateKey(d = new Date()) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}
export function offset(n) {
  let d = new Date()
  d.setDate(d.getDate() + n)
  return d
}
export function go(to) {
  location.hash = to
}
export function Title({ title, sub, action }) {
  return (
    <div className="pagetitle flex between">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  )
}
export const Arrow = () => <ArrowRight className="dir" size={17} />
export const Next = () => <ChevronRight size={18} className="dir next" />
export function Back({ to, children }) {
  return (
    <a href={'#' + to} className="back inline">
      <ArrowLeft size={16} className="dir" />
      {children}
    </a>
  )
}
export function Bar({ value, max = 100 }) {
  return (
    <div className="bar">
      <div style={{ width: (100 * value) / max + '%' }} />
    </div>
  )
}
export function Save({ id }) {
  const { s, patch, t } = useApp()
  const saved = s.saved.includes(id)
  return (
    <button
      className={'icon ' + (saved ? 'green' : '')}
      title={t(saved ? 'Remove bookmark|إزالة العلامة' : 'Bookmark|حفظ')}
      aria-pressed={saved}
      onClick={() => patch({ saved: saved ? s.saved.filter((x) => x !== id) : [id, ...s.saved] })}
    >
      <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Code({ children, label }) {
  const { t } = useApp()
  const [copied, set] = useState(false)
  return (
    <div className="code" dir="ltr">
      <header className="between flex">
        {label || t('Example|مثال')}
        <button
          className="icon"
          title={t('Copy|نسخ')}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(children)
              set(true)
              setTimeout(() => set(false), 1800)
            } catch {
              alert(t('Select the code to copy manually.|حدد النص للنسخ يدوياً.'))
            }
          }}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </header>
      <pre>{children}</pre>
    </div>
  )
}
export function Hint({ children, label }) {
  const { t } = useApp()
  return (
    <details>
      <summary>
        <Lightbulb size={16} />
        {label || t('Show hint|عرض تلميح')}
      </summary>
      <div>{children}</div>
    </details>
  )
}
export function Notes({ id, label }) {
  const { t, s, field } = useApp()
  return (
    <label className="notebox">
      {label || t('My notes|ملاحظاتي')}
      <textarea
        maxLength={9000}
        dir="auto"
        value={s.notes[id] || ''}
        onChange={(e) => field('notes', id, e.target.value)}
        placeholder={t('Write your reasoning here…|اكتب تحليلك هنا…')}
      />
      <small>{t('Saved on this browser|محفوظ في هذا المتصفح')}</small>
    </label>
  )
}
export function LessonLink({ id }) {
  const { t, s } = useApp(),
    l = lessons[id]
  return (
    <div className="flex row">
      <a className="grow flex" href={'#lesson/' + id}>
        <span className={s.done['l' + id] ? 'success number' : 'number'}>
          {s.done['l' + id] ? <Check size={15} /> : pad(l.i + 1)}
        </span>
        {t(l.title)}
        <small className="end">
          {l.time} {t('min|د')}
        </small>
      </a>
      <Save id={id} />
    </div>
  )
}
export function Choices({ items, seed, value, onPick, locked = false, reveal = false }) {
  const { t } = useApp()
  const order = [
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
    [2, 0, 1],
    [0, 1, 2],
    [1, 2, 0],
  ][seed % 6]
  return (
    <div className="choices">
      {order.map((k, i) => (
        <button
          key={k}
          aria-pressed={value === k}
          disabled={locked}
          onClick={() => onPick(k)}
          className={reveal && k === 0 ? 'correct' : value === k ? (reveal ? 'wrong' : 'picked') : ''}
        >
          <span>{'ABC'[i]}</span>
          {t(items[k])}
          {reveal && k === 0 && <Check size={18} className="end" />}
        </button>
      ))}
    </div>
  )
}
export function Result({ right, children }) {
  const { t } = useApp()
  return (
    <div role="status" className={'result ' + (right ? 'correct' : 'wrong')}>
      <strong>{t(right ? 'Correct|صحيح' : 'Review the reasoning|راجع التفسير')}</strong>
      <p>{children}</p>
    </div>
  )
}
export function download(name, str) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([str], { type: 'text/plain;charset=utf-8' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
