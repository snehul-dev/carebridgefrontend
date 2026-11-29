
import { useState } from 'react'
import { getInitials } from '../../utils/format'
import { cn } from '../../utils/cn'
import { getImageUrl } from '../../utils/imageUrl'

const SIZES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
}

const RADII = {
  full: 'rounded-full',
  xl: 'rounded-2xl',
  '2xl': 'rounded-3xl',
}

function Avatar({
  firstName,
  lastName,
  src,
  size = 'md',
  rounded = 'full',
  className,
}) {
  const sizeClass = SIZES[size] ?? SIZES.md
  const radiusClass = RADII[rounded] ?? RADII.full
  const [failedSrc, setFailedSrc] = useState(null)

  const resolvedSrc = getImageUrl(src)

  const imageSrc =
    resolvedSrc && resolvedSrc !== failedSrc
      ? resolvedSrc
      : null

  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={`${firstName ?? ''} ${lastName ?? ''}`.trim() || 'Profile'}
        onError={() => setFailedSrc(imageSrc)}
        className={cn(
          'shrink-0 object-cover ring-2 ring-white',
          radiusClass,
          sizeClass,
          className,
        )}
      />
    )
  }

  return (
    <div
      className={cn(
        'grid shrink-0 place-items-center bg-gradient-to-br from-blue-500 to-sky-400 font-bold text-white ring-2 ring-white',
        radiusClass,
        sizeClass,
        className,
      )}
      aria-hidden="true"
    >
      {getInitials(firstName, lastName)}
    </div>
  )
}

export default Avatar
