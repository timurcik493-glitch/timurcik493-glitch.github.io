const paths = {
  next: 'M3 12h18m-8-8 8 8-8 8',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
  check: 'M4 13l5 5L20 6',
  chevron: 'M6 9l6 6 6-6',
  play: 'M7 4l13 8-13 8Z',
  search: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  saved: 'M12 21C9 18 2 14 2 8.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 10 3.5C22 14 15 18 12 21Z',
  menu: 'M2 5h20M2 12h20M2 19h20',
  close: 'M5 5l14 14M19 5 5 19',
}

export default function Icon({ name, filled = false }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
