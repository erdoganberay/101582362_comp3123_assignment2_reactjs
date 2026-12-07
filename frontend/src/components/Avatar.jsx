import { pictureUrl } from '../api/employees'

export default function Avatar({ filename, alt, size = 40 }) {
  return (
    <img src={pictureUrl(filename) || '/placeholder-avatar.svg'} alt={alt}
      width={size} height={size} className="rounded-circle object-fit-cover" />
  )
}
