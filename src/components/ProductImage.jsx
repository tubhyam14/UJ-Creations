import { useEffect, useRef, useState } from 'react'
import { productImages } from '../data/seed'

/**
 * Image frame with three states: loading skeleton, loaded, and an
 * on-error fallback so a missing file never leaves a broken box.
 *
 * @param {object}  props
 * @param {string}  props.src     path from the central image mapping
 * @param {string}  props.alt     meaningful alternative text
 * @param {string}  [props.ratio] CSS aspect-ratio value
 * @param {boolean} [props.eager] load immediately (above the fold)
 */
export default function ProductImage({
  src,
  alt,
  ratio = '4 / 5',
  eager = false,
  className = '',
}) {
  const [status, setStatus] = useState('loading')
  const imgRef = useRef(null)

  // If the browser serves the image from cache before React attaches
  // the load handler, `complete` tells us to skip the skeleton.
  useEffect(() => {
    const node = imgRef.current
    if (node?.complete && node.naturalWidth > 0) setStatus('loaded')
  }, [src])

  return (
    <div
      className={`media ${className}`.trim()}
      style={ratio ? { '--media-ratio': ratio } : undefined}
      data-state={status}
    >
      {status !== 'error' && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : undefined}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={status === 'loaded' ? 'is-loaded' : ''}
        />
      )}

      {status === 'loading' && <span className="media__skeleton" aria-hidden="true" />}

      {status === 'error' && (
        <div className="media__fallback" role="img" aria-label={alt}>
          <img src={productImages.fallback} alt="" aria-hidden="true" />
          <span>Photo coming soon</span>
        </div>
      )}
    </div>
  )
}
