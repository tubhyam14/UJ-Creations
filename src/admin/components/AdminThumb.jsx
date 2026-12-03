import { useState } from 'react'
import { productImages } from '../../data/seed'

/** Product thumbnail with a graceful fallback for missing or broken images. */
export default function AdminThumb({ src, alt = '', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const failed = Boolean(src) && failedSrc === src

  return (
    <img
      className={`admin-thumb ${className}`.trim()}
      src={!src || failed ? productImages.fallback : src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  )
}
