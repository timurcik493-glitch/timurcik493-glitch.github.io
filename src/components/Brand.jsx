import { Link } from 'react-router-dom'

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Румянец — на главную">
      <svg viewBox="0 0 42 46" width="38" height="42" aria-hidden="true" fill="currentColor">
        <path d="M17 1c5 11-7 14-7 24-3-3-3-7-2-10C-7 28 3 44 17 45c-10-11 7-14 3-27 4 5 5 9 2 15 5-2 7-6 7-9 5 12-6 14-6 21 18-3 26-21 7-34 2 4 1 7 0 9C31 12 25 4 17 1Z" />
      </svg>
      Румянец
    </Link>
  )
}
