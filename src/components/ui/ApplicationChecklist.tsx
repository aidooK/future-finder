'use client'

import { useEffect, useMemo, useState } from 'react'
import { checklistForCategory, checklistStorageKey } from '@/lib/application-checklist'

export default function ApplicationChecklist({
  category,
  slug,
  title,
}: {
  category: string
  slug: string
  title: string
}) {
  const items = useMemo(() => checklistForCategory(category), [category])
  const storageKey = checklistStorageKey(category, slug)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, boolean>
        if (parsed && typeof parsed === 'object') setChecked(parsed)
      }
    } catch {
      // ignore
    }
    setReady(true)
  }, [storageKey])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(checked))
    } catch {
      // ignore
    }
  }, [checked, ready, storageKey])

  const done = items.filter(item => checked[item.id]).length
  const total = items.length

  function toggle(id: string) {
    setChecked(current => ({ ...current, [id]: !current[id] }))
  }

  function reset() {
    setChecked({})
  }

  function printChecklist() {
    window.print()
  }

  if (!items.length) return null

  return (
    <section className="detail-checklist" aria-labelledby="checklist-heading">
      <div className="detail-checklist-head">
        <h2 id="checklist-heading">Application checklist</h2>
        <p className="detail-checklist-progress" aria-live="polite">
          {ready ? `${done} of ${total} ready` : 'Loading…'}
        </p>
      </div>
      <p className="detail-checklist-note">
        Use this for <strong>{title}</strong>. Progress is saved on this device.
      </p>
      <ul className="detail-checklist-list">
        {items.map(item => (
          <li key={item.id}>
            <label className="detail-checklist-item">
              <input
                type="checkbox"
                checked={Boolean(checked[item.id])}
                disabled={!ready}
                onChange={() => toggle(item.id)}
              />
              <span>
                <span className="detail-checklist-label">{item.label}</span>
                {item.hint ? <span className="detail-checklist-hint">{item.hint}</span> : null}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="detail-checklist-actions">
        <button type="button" className="detail-checklist-print" onClick={printChecklist}>
          Print checklist
        </button>
        {done > 0 ? (
          <button type="button" className="detail-checklist-reset" onClick={reset}>
            Reset
          </button>
        ) : null}
      </div>
    </section>
  )
}
