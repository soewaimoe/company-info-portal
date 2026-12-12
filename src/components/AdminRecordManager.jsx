import { useState } from 'react'

export default function AdminRecordManager({
  title,
  records,
  fields,
  onCreate,
  onUpdate,
  onDelete,
  label,
  allowDelete = true,
}) {
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({})
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function startCreate() {
    setEditingId(null)
    setForm(Object.fromEntries(fields.map((field) => [field.name, field.defaultValue ?? ''])))
    setOpen(true)
    setMessage('')
    setError('')
  }

  function startEdit(record) {
    setEditingId(record.id)
    setForm(Object.fromEntries(fields.map((field) => [field.name, record[field.name] ?? field.defaultValue ?? ''])))
    setOpen(true)
    setMessage('')
    setError('')
  }

  function updateField(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      for (const field of fields) {
        if (field.required && String(form[field.name] ?? '').trim() === '') {
          throw new Error(`${field.label} is required.`)
        }
      }
      if (editingId) await onUpdate(editingId, form)
      else await onCreate(form)
      setMessage(editingId ? 'Record updated.' : 'Record created.')
      setOpen(false)
      setEditingId(null)
    } catch (saveError) {
      setError(saveError.message || 'Unable to save the record.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(record) {
    if (!window.confirm(`Delete ${label(record)}? This cannot be undone.`)) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await onDelete(record.id)
      setMessage('Record deleted.')
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete the record.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="content-card admin-record-manager">
      <div className="admin-record-heading">
        <h2>{title}</h2>
        <button type="button" className="primary-button" onClick={startCreate} disabled={busy}>Add record</button>
      </div>
      {(message || error) && <p className={error ? 'admin-record-error' : 'admin-record-success'} role={error ? 'alert' : 'status'}>{error || message}</p>}
      {open && (
        <form className="admin-record-form" onSubmit={save}>
          {fields.map((field) => (
            <label key={field.name}>
              <span>{field.label}</span>
              {field.type === 'textarea'
                ? <textarea name={field.name} value={form[field.name] ?? ''} onChange={updateField} required={field.required} />
                : field.options
                  ? (
                    <select name={field.name} value={form[field.name] ?? ''} onChange={updateField} required={field.required}>
                      <option value="">Select...</option>
                      {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  )
                  : field.type === 'checkbox'
                    ? <input name={field.name} type="checkbox" checked={Boolean(form[field.name])} onChange={updateField} />
                    : <input name={field.name} type={field.type || 'text'} value={form[field.name] ?? ''} onChange={updateField} required={field.required} />}
            </label>
          ))}
          <div className="admin-record-actions">
            <button type="submit" className="primary-button" disabled={busy}>{busy ? 'Saving...' : 'Save record'}</button>
            <button type="button" className="secondary-button" onClick={() => setOpen(false)} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}
      {records.length ? (
        <div className="admin-record-list">
          {records.map((record) => (
            <div className="admin-record-row" key={record.id}>
              <span>{label(record)}</span>
              <div>
                <button type="button" onClick={() => startEdit(record)} disabled={busy}>Edit</button>
                {allowDelete && <button type="button" className="danger-button" onClick={() => remove(record)} disabled={busy}>Delete</button>}
              </div>
            </div>
          ))}
        </div>
      ) : <p className="card-subtitle">No records available.</p>}
    </section>
  )
}
