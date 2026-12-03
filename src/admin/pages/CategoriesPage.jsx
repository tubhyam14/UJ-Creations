import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useAdminData } from '../AdminDataProvider'
import { useToast } from '../components/ToastProvider'
import { createCategory, deleteCategory, updateCategory } from '../../services/admin'
import { slugify } from '../../lib/format'
import ConfirmDialog from '../components/ConfirmDialog'

export default function CategoriesPage() {
  const { categories, products, loading, error, refresh, productCountFor } = useAdminData()
  const { notify } = useToast()

  const [newName, setNewName] = useState('')
  const [addError, setAddError] = useState(null)
  const [adding, setAdding] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editError, setEditError] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const handleAdd = async (event) => {
    event.preventDefault()
    const name = newName.trim()
    const slug = slugify(name)

    if (name.length < 2) return setAddError('Give the collection a name.')
    if (name.length > 60) return setAddError('Keep the name under 60 characters.')
    if (!slug) return setAddError('Use letters or numbers in the name.')
    if (categories.some((category) => category.slug === slug)) {
      return setAddError('A collection with that name already exists.')
    }

    setAddError(null)
    setAdding(true)
    try {
      await createCategory({ name, slug })
      await refresh()
      setNewName('')
      notify('success', `“${name}” was added to the collections.`)
    } catch (caught) {
      setAddError(caught.message)
    } finally {
      setAdding(false)
    }
  }

  const startEdit = (category) => {
    setEditingId(category.id)
    setEditName(category.name)
    setEditError(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditName('')
    setEditError(null)
  }

  const handleRename = async (event) => {
    event.preventDefault()
    const category = categories.find((item) => item.id === editingId)
    if (!category) return
    const name = editName.trim()
    if (name.length < 2) return setEditError('Give the collection a name.')

    setEditError(null)
    setSavingEdit(true)
    try {
      // The slug stays stable so existing links and blurbs keep working.
      await updateCategory(category.id, { name, slug: category.slug })
      await refresh()
      notify('success', `Collection renamed to “${name}”.`)
      cancelEdit()
    } catch (caught) {
      setEditError(caught.message)
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteCategory(deleteTarget.id)
      await refresh()
      notify('success', `“${deleteTarget.name}” was removed.`)
      setDeleteTarget(null)
    } catch (caught) {
      notify('error', caught.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <span className="admin-eyebrow">Organisation</span>
          <h1>Collections</h1>
          <p>
            {loading
              ? 'Loading your collections…'
              : `${categories.length} ${
                  categories.length === 1 ? 'collection' : 'collections'
                } grouping ${products.length} ${products.length === 1 ? 'piece' : 'pieces'}.`}
          </p>
        </div>
      </header>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <AlertTriangle aria-hidden="true" />
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn--sm admin-btn--ghost" onClick={refresh}>
            Try again
          </button>
        </div>
      )}

      <section className="admin-panel" aria-labelledby="add-collection-title">
        <div className="admin-panel__head">
          <div>
            <h2 id="add-collection-title">Add a collection</h2>
            <p>Collections group pieces on the public catalogue.</p>
          </div>
        </div>

        <form className="admin-inline-form" onSubmit={handleAdd} noValidate>
          <div className={`admin-field admin-field--grow${addError ? ' has-error' : ''}`}>
            <label className="admin-visually-hidden" htmlFor="new-collection">
              New collection name
            </label>
            <input
              id="new-collection"
              type="text"
              value={newName}
              maxLength={60}
              placeholder="e.g. Winter minis"
              onChange={(event) => {
                setNewName(event.target.value)
                if (addError) setAddError(null)
              }}
              aria-invalid={Boolean(addError)}
              aria-describedby={addError ? 'new-collection-error' : undefined}
            />
            {addError && (
              <p className="admin-field__error" id="new-collection-error">
                {addError}
              </p>
            )}
          </div>
          <button type="submit" className="admin-btn admin-btn--primary" disabled={adding}>
            {adding ? (
              <>
                <Loader2 className="admin-spin" aria-hidden="true" />
                Adding…
              </>
            ) : (
              <>
                <Plus aria-hidden="true" />
                Add collection
              </>
            )}
          </button>
        </form>
      </section>

      <section aria-labelledby="collection-list-title">
        <h2 id="collection-list-title" className="admin-visually-hidden">
          All collections
        </h2>

        {loading ? (
          <ul className="admin-table">
            {Array.from({ length: 3 }, (_, index) => (
              <li key={index} className="admin-row admin-row--skeleton" aria-hidden="true">
                <span className="skeleton-line" style={{ width: '30%' }} />
                <span className="skeleton-line" style={{ width: '18%' }} />
              </li>
            ))}
          </ul>
        ) : categories.length === 0 ? (
          <div className="admin-empty">
            <span className="admin-empty__icon" aria-hidden="true">
              <Layers />
            </span>
            <h2>No collections yet</h2>
            <p>Create your first collection above, then start adding pieces to it.</p>
          </div>
        ) : (
          <ul className="admin-table">
            {categories.map((category) => {
              const count = productCountFor(category.id)
              const isEditing = editingId === category.id
              return (
                <li key={category.id} className="admin-row admin-row--category">
                  {isEditing ? (
                    <form className="admin-rename" onSubmit={handleRename} noValidate>
                      <div className={`admin-field admin-field--grow${editError ? ' has-error' : ''}`}>
                        <label className="admin-visually-hidden" htmlFor={`rename-${category.id}`}>
                          Collection name
                        </label>
                        <input
                          id={`rename-${category.id}`}
                          type="text"
                          value={editName}
                          maxLength={60}
                          autoFocus
                          onChange={(event) => setEditName(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Escape') cancelEdit()
                          }}
                          aria-invalid={Boolean(editError)}
                        />
                        {editError && <p className="admin-field__error">{editError}</p>}
                      </div>
                      <div className="admin-rename__actions">
                        <button
                          type="submit"
                          className="admin-btn admin-btn--primary admin-btn--sm"
                          disabled={savingEdit}
                        >
                          {savingEdit ? (
                            <Loader2 className="admin-spin" aria-hidden="true" />
                          ) : (
                            <Check aria-hidden="true" />
                          )}
                          Save
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--ghost admin-btn--sm"
                          onClick={cancelEdit}
                          disabled={savingEdit}
                        >
                          <X aria-hidden="true" />
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="admin-row__product">
                        <span className="admin-collection__mark" aria-hidden="true">
                          <Layers />
                        </span>
                        <div className="admin-row__identity">
                          <strong>{category.name}</strong>
                          <span className="admin-row__slug">/{category.slug}</span>
                        </div>
                      </div>

                      <div className="admin-row__cell">
                        <span className="admin-row__label">Pieces</span>
                        <span>
                          {count} {count === 1 ? 'piece' : 'pieces'}
                        </span>
                      </div>

                      <div className="admin-row__actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => startEdit(category)}
                          aria-label={`Rename ${category.name}`}
                          title="Rename"
                        >
                          <Pencil aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => setDeleteTarget(category)}
                          disabled={count > 0}
                          aria-label={
                            count > 0
                              ? `${category.name} cannot be deleted while it holds ${count} pieces`
                              : `Delete ${category.name}`
                          }
                          title={
                            count > 0
                              ? 'Move or delete the pieces in this collection first'
                              : 'Delete collection'
                          }
                        >
                          <Trash2 aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {deleteTarget && (
        <ConfirmDialog
          title={`Delete “${deleteTarget.name}”?`}
          message="This removes the empty collection. Pieces are not affected. This cannot be undone."
          confirmLabel="Delete collection"
          busyLabel="Deleting…"
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => (deleting ? null : setDeleteTarget(null))}
        />
      )}
    </div>
  )
}
