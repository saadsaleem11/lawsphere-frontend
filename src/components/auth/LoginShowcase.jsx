import { useMemo } from 'react'
import { useLang } from '../../context/LanguageContext'
import './LoginShowcase.css'

const GOLD = 'url(#lsGold)'

export default function LoginShowcase({ className = '' }) {
  const { lang } = useLang()
  const ur = lang === 'ur'
  const leaves = useMemo(() => {
    const out = []
    for (let i = 0; i < 6; i++) {
      for (const [deg, side] of [[128 + i * 9, -1], [52 - i * 9, 1]]) {
        const a = (deg * Math.PI) / 180
        const x = 150 + 84 * Math.cos(a)
        const y = 150 + 84 * Math.sin(a)
        out.push({ x, y, r: deg + (side < 0 ? 60 : -60) })
      }
    }
    return out
  }, [])

  const chains = useMemo(() => {
    const out = []
    for (const cx of [100, 200]) {
      for (const ex of [cx - 25, cx, cx + 25]) {
        const x0 = cx, y0 = 113, x1 = ex, y1 = 148
        const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 5)
        const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n
          out.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, rx: k % 2 ? 1.1 : 3, ang })
        }
      }
    }
    return out
  }, [])

  const dust = useMemo(
    () =>
      Array.from({ length: 24 }, () => ({
        left: Math.random() * 100,
        top: 30 + Math.random() * 70,
        dur: 5 + Math.random() * 6,
        delay: Math.random() * 6,
      })),
    []
  )

  return (
    // dir="ltr" keeps the seal's curved text and the spin working when the page is in Urdu (right-to-left).
    <div className={`ls-panel ${className}`} dir="ltr" style={{ direction: 'ltr' }} data-no-translate>
      <div className="ls-glow" />
      {dust.map((d, i) => (
        <span
          key={i}
          className="ls-dust"
          style={{ left: `${d.left}%`, top: `${d.top}%`, animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }}
        />
      ))}
      <div className="ls-frame" />

      <svg className="ls-court" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
        <g fill="#E8CF8E">
          <polygon points="40,30 300,0 560,30" />
          <rect x="40" y="32" width="520" height="8" />
          {[70, 140, 210, 368, 438, 508].map((x) => (
            <rect key={x} x={x} y="44" width="22" height="66" />
          ))}
          <rect x="20" y="110" width="560" height="10" />
        </g>
      </svg>

      <svg className="ls-seal" viewBox="0 0 300 300" role="img" aria-label="LawSphere seal" direction="ltr">
        <defs>
          <linearGradient id="lsGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F7E7B4" />
            <stop offset=".45" stopColor="#D4AF6A" />
            <stop offset=".75" stopColor="#A9853F" />
            <stop offset="1" stopColor="#E9D08F" />
          </linearGradient>
          <linearGradient id="lsShine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="lsDisc"><circle cx="150" cy="150" r="144" /></clipPath>
          <path id="lsArc" d="M150,150 m-116,0 a116,116 0 1,1 232,0 a116,116 0 1,1 -232,0" />
        </defs>

        <circle cx="150" cy="150" r="144" fill="rgba(9,18,31,.5)" />
        <g fill="none" stroke={GOLD}>
          <circle cx="150" cy="150" r="144" strokeWidth="3" />
          <circle cx="150" cy="150" r="137" strokeWidth="1" />
          <circle cx="150" cy="150" r="97" strokeWidth="2" />
          <circle cx="150" cy="150" r="93" strokeWidth=".8" />
        </g>

        <g className="ls-ring">
          <text fontSize="13" fill={GOLD} letterSpacing="5.5" fontFamily="Georgia, serif">
            <textPath href="#lsArc" startOffset="3%">LAWSPHERE ✦ ORDER ✦ JUSTICE ✦ INTEGRITY ✦</textPath>
          </text>
        </g>

        <g fill={GOLD}>
          <ellipse cx="150" cy="68" rx="7.5" ry="11" />
          <rect x="143.5" y="79" width="13" height="4.5" rx="1.5" />
          <rect x="146.5" y="83" width="7" height="113" />
          <rect x="139" y="196" width="22" height="4" rx="1" />
          <rect x="127" y="201" width="46" height="6" rx="1" />
          <rect x="113" y="209" width="74" height="8" rx="2" />
        </g>

        <g className="ls-beam">
          <path d="M101 100 Q124 84 150 95 Q176 84 199 100" fill="none" stroke={GOLD} strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="100" cy="100" r="6" fill={GOLD} />
          <circle cx="200" cy="100" r="6" fill={GOLD} />
          <circle cx="100" cy="110" r="3.3" fill="none" stroke="#D4AF6A" strokeWidth="1.8" />
          <circle cx="200" cy="110" r="3.3" fill="none" stroke="#D4AF6A" strokeWidth="1.8" />
          <g fill="none" stroke="#D4AF6A" strokeWidth="1.5">
            {chains.map((c, i) => (
              <ellipse key={i} cx={c.x} cy={c.y} rx={c.rx} ry="1.6" transform={`rotate(${c.ang} ${c.x} ${c.y})`} />
            ))}
          </g>
          <path d="M75 150 L125 150 Q123 168 100 169 Q77 168 75 150 Z" fill={GOLD} />
          <path d="M175 150 L225 150 Q223 168 200 169 Q177 168 175 150 Z" fill={GOLD} />
          <rect x="73" y="148" width="54" height="3.2" rx="1.6" fill="#F7E7B4" />
          <rect x="173" y="148" width="54" height="3.2" rx="1.6" fill="#F7E7B4" />
        </g>

        <g fill={GOLD}>
          {leaves.map((l, i) => (
            <ellipse key={i} cx={l.x} cy={l.y} rx="8.5" ry="3.4" transform={`rotate(${l.r} ${l.x} ${l.y})`} />
          ))}
        </g>

        <path d="M106 225 L194 225 L187 234 L194 243 L106 243 L113 234 Z" fill="#0E1A2B" stroke={GOLD} strokeWidth="1.6" />
        <text x="150" y="238.5" textAnchor="middle" fontSize="12.5" fill="#F3DFA2"
          fontFamily="'Noto Nastaliq Urdu','Jameel Noori Nastaleeq',serif">
          عدل و انصاف
        </text>

        <g clipPath="url(#lsDisc)">
          <rect className="ls-sweep" x="60" y="-40" width="70" height="380" fill="url(#lsShine)" opacity=".6"
            transform="rotate(20 150 150)" />
        </g>
      </svg>

      {ur ? (
        <>
          <div dir="rtl" className="ls-up" style={{ position: 'relative', fontFamily: "'Noto Nastaliq Urdu','Jameel Noori Nastaleeq',serif", fontSize: 24, lineHeight: 2, color: '#F5EFE3', marginTop: 10, animationDelay: '1.1s' }}>
            انصاف، <span style={{ color: '#E3C98F' }}>ایک جگہ۔</span>
          </div>
          <div dir="rtl" className="ls-up" style={{ position: 'relative', fontSize: 13, color: '#8E9AAE', marginTop: 2, animationDelay: '1.3s' }}>
            وکلاء · عدالتیں · پولیس · فرانزک لیبز
          </div>
        </>
      ) : (
        <>
          <div className="ls-up" style={{ position: 'relative', fontFamily: 'Georgia, serif', fontSize: 24, color: '#F5EFE3', marginTop: 10, animationDelay: '1.1s' }}>
            Justice, <span style={{ color: '#E3C98F' }}>connected.</span>
          </div>
          <div className="ls-up" style={{ position: 'relative', fontSize: 12, color: '#8E9AAE', marginTop: 6, animationDelay: '1.3s' }}>
            Advocates · Courts · Police · Forensic labs
          </div>
        </>
      )}
    </div>
  )
}