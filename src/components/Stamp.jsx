export default function Stamp() {
  return (
    <svg className="stamp" viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <path id="top-type" d="M24 80a56 56 0 0 1 112 0" />
        <path id="bottom-type" d="M12 80a68 68 0 0 0 136 0" />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="80" cy="80" r="77" />
        <circle cx="80" cy="80" r="47" />
        <circle cx="80" cy="80" r="74" strokeDasharray="1 3" />
        <g strokeWidth="2">
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d="M80 48v15" transform={'rotate(' + (i * 15 - 90) + ' 80 82)'} />
          ))}
          <path d="M48 89h64M55 97h50M65 105h30" />
        </g>
      </g>
      <g textAnchor="middle" fill="currentColor">
        <path d="M66 82a14 14 0 0 1 28 0Z" />
        <text>
          <textPath href="#top-type" startOffset="50%">
            СЕКРЕТЫ
          </textPath>
        </text>
        <text>
          <textPath href="#bottom-type" startOffset="50%">
            ШЕФА
          </textPath>
        </text>
        <circle cx="20" cy="90" r="3" />
        <circle cx="140" cy="90" r="3" />
      </g>
    </svg>
  )
}
