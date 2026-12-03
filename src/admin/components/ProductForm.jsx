import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import AdminModal from './AdminModal'
import { useAuth } from '../../auth/AuthProvider'
import { useToast } from './ToastProvider'
import { createProduct, updateProduct } from '../../services/admin'
import { removeProductImage, uploadProductImage, validateImageFile } from '../../services/storage'
import { formatPrice, slugify } from '../../lib/format'

const AVAILABILITY_OPTIONS = ['Available', 'Out of Stock']

function uniqueSlug(base, taken) {
  const root = base || 'piece'
  if (!taken.includes(root)) return root
  let suffix = 2
  while (taken.includes(`${root}-${suffix}`)) suffix += 1
  return `${root}-${suffix}`
}

/**
 * Add / edit form. Uploads happen before the row is written, and a failed
 * write cleans up the uploaded file so the bucket stays tidy.
 */
export default function ProductForm({ product, categories, existingSlugs, onClose, onSaved }) {
  const { user } = useAuth()
  const { notify } = useToast()
  const fileInputRef = useRef(null)
  const objectUrlRef = useRef(null)

  const [values, setValues] = useState({
    name: product?.name ?? '',
    price: product ? String(product.price) : '',
    category_id: product?.category_id ?? categories[0]?.id ?? '',
    description: product?.description ?? '',
    availability: product?.availability ?? 'Available',
  })
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(product?.image_url || '')
  const [removedExisting, setRemovedExisting] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    },
    [],
  )

  const update = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const acceptFile = (candidate) => {
    if (!candidate) return
    const problem = validateImageFile(candidate)
    if (problem) {
      setErrors((current) => ({ ...current, image: problem }))
      return
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(candidate)
    objectUrlRef.current = url
    setFile(candidate)
    setPreviewUrl(url)
    setRemovedExisting(false)
    setErrors((current) => {
      const next = { ...current }
      delete next.image
      return next
    })
  }

  const clearImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setFile(null)
    setPreviewUrl('')
    setRemovedExisting(Boolean(product?.image_url))
  }

  const validate = () => {
    const next = {}
    const name = values.name.trim()
    if (name.length < 2) next.name = 'Give the piece a name (at least 2 characters).'
    else if (name.length > 120) next.name = 'Keep the name under 120 characters.'

    if (values.price.trim() === '') next.price = 'Enter a price in rupees.'
    else {
      const amount = Number(values.price)
      if (!Number.isFinite(amount) || amount < 0) next.price = 'Enter a valid price of 0 or more.'
      else if (amount > 9999999) next.price = 'That price looks too high.'
    }

    if (!values.category_id) next.category = 'Choose a collection for this piece.'
    if (values.description.length > 1200) next.description = 'Keep the description under 1200 characters.'

    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    let uploaded = null
    try {
      if (file) uploaded = await uploadProductImage(file, user?.id)

      const imageUrl = uploaded
        ? uploaded.publicUrl
        : removedExisting
          ? null
          : product?.image_url ?? null

      const payload = {
        name: values.name.trim(),
        price: Number(values.price),
        category_id: values.category_id,
        description: values.description.trim(),
        availability: values.availability,
        image_url: imageUrl,
      }

      if (product) {
        await updateProduct(product.id, payload)
      } else {
        await createProduct({
          ...payload,
          slug: uniqueSlug(slugify(values.name), existingSlugs),
        })
      }

      // Clean up a replaced photo, but never block the save on it.
      if (product?.image_url && product.image_url !== imageUrl) {
        await removeProductImage(product.image_url)
      }

      notify(
        'success',
        product ? `“${payload.name}” was updated.` : `“${payload.name}” was added to the catalogue.`,
      )
      await onSaved()
      onClose()
    } catch (error) {
      if (uploaded) await removeProductImage(uploaded.publicUrl)
      setFormError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const pricePreview = formatPrice(Number(values.price) || 0)

  return (
    <AdminModal
      title={product ? 'Edit product' : 'Add a product'}
      subtitle={product ? 'Update the details below' : 'New catalogue piece'}
      description={
        product
          ? 'Changes go live on the public catalogue as soon as you save.'
          : 'Add a photo, a price and a short description. You can edit everything later.'
      }
      size="lg"
      busy={saving}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-form"
            className="admin-btn admin-btn--primary"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="admin-spin" aria-hidden="true" />
                Saving…
              </>
            ) : product ? (
              'Save changes'
            ) : (
              'Add product'
            )}
          </button>
        </>
      }
    >
      {formError && (
        <div className="admin-alert admin-alert--error" role="alert">
          <AlertCircle aria-hidden="true" />
          <p>{formError}</p>
        </div>
      )}

      <form id="product-form" className="admin-form" onSubmit={handleSubmit} noValidate>
        <div className="admin-form__media">
          <span className="admin-form__media-label">Product photo</span>

          <div
            className={`admin-dropzone${dragging ? ' is-dragging' : ''}${
              previewUrl ? ' has-image' : ''
            }${errors.image ? ' has-error' : ''}`}
            role="button"
            tabIndex={0}
            aria-label={previewUrl ? 'Replace product photo' : 'Upload product photo'}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              acceptFile(event.dataTransfer.files?.[0])
            }}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Product photo preview" />
            ) : (
              <span className="admin-dropzone__empty">
                <ImagePlus aria-hidden="true" />
                <strong>Add a photo</strong>
                <small>Click or drag a file here</small>
                <small>JPG, PNG, WebP or AVIF · up to 5 MB</small>
              </span>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="admin-visually-hidden"
              tabIndex={-1}
              onChange={(event) => {
                acceptFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />
          </div>

          <div className="admin-form__media-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={saving}
            >
              {previewUrl ? <RefreshCw aria-hidden="true" /> : <ImagePlus aria-hidden="true" />}
              {previewUrl ? 'Replace' : 'Choose photo'}
            </button>
            {previewUrl && (
              <button
                type="button"
                className="admin-btn admin-btn--ghost admin-btn--sm admin-btn--quiet-danger"
                onClick={clearImage}
                disabled={saving}
              >
                <Trash2 aria-hidden="true" />
                Remove
              </button>
            )}
          </div>

          {errors.image && <p className="admin-field__error">{errors.image}</p>}
          <p className="admin-form__hint">
            A placeholder is shown if no photo is added. Landscape or square photos look
            best.
          </p>
        </div>

        <div className="admin-form__fields">
          <div className="admin-field-row">
            <div className={`admin-field${errors.name ? ' has-error' : ''}`}>
              <label htmlFor="product-name">Name</label>
              <input
                id="product-name"
                type="text"
                value={values.name}
                maxLength={120}
                data-autofocus
                onChange={(event) => update('name', event.target.value)}
                aria-invalid={Boolean(errors.name)}
                placeholder="e.g. Octopus plushie"
              />
              {errors.name && <p className="admin-field__error">{errors.name}</p>}
            </div>

            <div className={`admin-field${errors.price ? ' has-error' : ''}`}>
              <label htmlFor="product-price">
                Price (INR)
                <span className="admin-field__aside">{pricePreview}</span>
              </label>
              <div className="admin-price">
                <span aria-hidden="true">₹</span>
                <input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={values.price}
                  onChange={(event) => update('price', event.target.value)}
                  aria-invalid={Boolean(errors.price)}
                  placeholder="399"
                />
              </div>
              {errors.price && <p className="admin-field__error">{errors.price}</p>}
            </div>
          </div>

          <div className="admin-field-row">
            <div className={`admin-field${errors.category ? ' has-error' : ''}`}>
              <label htmlFor="product-category">Collection</label>
              <select
                id="product-category"
                value={values.category_id}
                onChange={(event) => update('category_id', event.target.value)}
                aria-invalid={Boolean(errors.category)}
              >
                {categories.length === 0 && <option value="">No collections yet</option>}
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.category && <p className="admin-field__error">{errors.category}</p>}
              {categories.length === 0 && (
                <p className="admin-form__hint">
                  <Link to="/admin/categories">Add a collection first</Link>.
                </p>
              )}
            </div>

            <div className="admin-field">
              <span className="admin-field__label">Availability</span>
              <div className="admin-segmented" role="group" aria-label="Availability">
                {AVAILABILITY_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={values.availability === option ? 'is-active' : ''}
                    aria-pressed={values.availability === option}
                    onClick={() => update('availability', option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={`admin-field${errors.description ? ' has-error' : ''}`}>
            <label htmlFor="product-description">
              Description
              <span className="admin-field__aside">{values.description.length}/1200</span>
            </label>
            <textarea
              id="product-description"
              rows={5}
              value={values.description}
              maxLength={1200}
              onChange={(event) => update('description', event.target.value)}
              placeholder="A short, warm description of the piece — materials, size, what makes it special."
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description && <p className="admin-field__error">{errors.description}</p>}
          </div>

          {!product && (
            <p className="admin-form__note">
              The public link slug is created automatically from the name.
            </p>
          )}
        </div>
      </form>
    </AdminModal>
  )
}
