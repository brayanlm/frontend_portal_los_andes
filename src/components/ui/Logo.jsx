/**
 * Logotipo de Banco de los Andes — monograma BLA sobre círculo celeste.
 */
export default function Logo({
  size = 44,
  wordmark = true,
  variant = 'dark',
  subtitle = 'FUERZA DE VENTAS',
}) {
  const textColor = variant === 'light' ? '#ffffff' : '#1A1A1A'
  const subColor = variant === 'light' ? 'rgba(255,255,255,.85)' : '#6B7280'
  const nameSize = Math.round(size * 0.5)
  const subSize = Math.max(9, Math.round(size * 0.23))

  const gradId = `bla-grad-${size}`
  const cx = size / 2
  const r = size / 2
  const fontSize = Math.max(10, r * 0.55)

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <svg width={size} height={size} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-label="Banco de los Andes" role="img">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1DA1F2" />
            <stop offset="100%" stopColor="#4FC3F7" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="23" fill={`url(#${gradId})`} />
        <circle cx="24" cy="24" r="19.5" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
        <text x="24" y="29" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700" fontFamily="Segoe UI, sans-serif" letterSpacing="3">BLA</text>
      </svg>

      {wordmark && (
        <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.04 }}>
          <span style={{ fontWeight: 800, fontSize: nameSize, color: textColor, letterSpacing: '-0.5px' }}>
            Banco de los Andes
          </span>
          {subtitle && (
            <span style={{ fontSize: subSize, fontWeight: 700, color: subColor, letterSpacing: '1.2px' }}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
