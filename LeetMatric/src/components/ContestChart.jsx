import React, { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

export default function ContestChart({ history, multi = false, userLabels = [] }) {
  if (!history) return null

  const [isSmall, setIsSmall] = useState(window.innerWidth < 640)
  useEffect(() => {
    function onResize() { setIsSmall(window.innerWidth < 640) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  let data = []

  if (multi) {
    const h1 = (history.user1 || []).filter(h => h.attended).sort((a,b)=>a.contest.startTime - b.contest.startTime)
    const h2 = (history.user2 || []).filter(h => h.attended).sort((a,b)=>a.contest.startTime - b.contest.startTime)
    const maxLength = Math.max(h1.length, h2.length)

    data = Array.from({ length: maxLength }).map((_, idx) => ({
      name: `C${idx + 1}`,
      user1: idx < h1.length ? Number(h1[idx].rating) : null,
      user2: idx < h2.length ? Number(h2[idx].rating) : null,
      user1Title: idx < h1.length ? h1[idx].contest.title : '',
      user2Title: idx < h2.length ? h2[idx].contest.title : '',
      user1Date: idx < h1.length ? new Date(h1[idx].contest.startTime * 1000) : null,
      user2Date: idx < h2.length ? new Date(h2[idx].contest.startTime * 1000) : null,
    }))
  } else {
    const h = history.filter(h => h.attended).sort((a,b)=>a.contest.startTime - b.contest.startTime)
    data = h.map((h, idx) => ({
      name: `C${idx + 1}`,
      rating: Number(h.rating),
      fullTitle: h.contest.title,
      date: h.contest.startTime ? new Date(h.contest.startTime * 1000) : null,
      timestamp: h.contest.startTime,
    }))
  }

  const ratings = data.flatMap(d => [d.rating, d.user1, d.user2].filter(v => typeof v === 'number' && !isNaN(v)))
  const minRaw = ratings.length ? Math.min(...ratings) : 0
  const maxRaw = ratings.length ? Math.max(...ratings) : 1000
  const pad = Math.max(50, Math.round((maxRaw - minRaw) * 0.1))
  const minRating = Math.floor((minRaw - pad) / 100) * 100
  const maxRating = Math.ceil((maxRaw + pad) / 100) * 100

  const [selected, setSelected] = useState(null)
  function handleDotClick(payload) { setSelected(payload) }

  const CustomDot = props => {
    const { cx, cy, payload } = props
    if (cx === null || cy === null) return null
    return (
      <circle
        cx={cx}
        cy={cy}
        r={3}
        fill="#4f46e5"
        stroke="#fff"
        strokeWidth={1}
        style={{ cursor: 'pointer' }}
        onClick={() => handleDotClick(payload)}
      />
    )
  }

    const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null

  // Extract all relevant keys dynamically (rating, user1, user2)
  const tooltipItems = payload
    .filter(p => p && p.dataKey && p.value != null)
    .map(p => {
      const item = p.payload
      const key = p.dataKey

      const title =
        key === 'user1'
          ? item.user1Title
          : key === 'user2'
          ? item.user2Title
          : item.fullTitle

      const rating =
        key === 'user1'
          ? item.user1
          : key === 'user2'
          ? item.user2
          : item.rating

      const date =
        key === 'user1'
          ? item.user1Date
          : key === 'user2'
          ? item.user2Date
          : item.date

      const dateStr =
        date instanceof Date && !isNaN(date)
          ? date.toLocaleDateString()
          : 'N/A'

      return {
        name:
          key === 'user1'
            ? (userLabels[0] || 'User 1')
            : key === 'user2'
            ? (userLabels[1] || 'User 2')
            : 'User',
        title,
        rating,
        dateStr,
        color:
          key === 'user1'
            ? '#4f46e5'
            : key === 'user2'
            ? '#f59e0b'
            : '#4f46e5',
      }
    })

  return (
    <div className="bg-white p-2 rounded shadow border min-w-[160px]">
      {tooltipItems.map((t, i) => (
        <div key={i} className="mb-1">
          <div className="flex items-center text-sm font-medium">
            <div
              className="h-2 w-2 rounded-full mr-2"
              style={{ backgroundColor: t.color }}
            ></div>
            {t.name}
          </div>
          <div className="text-xs text-slate-500">{t.title}</div>
          <div className="text-xs text-slate-600">Rating: {t.rating}</div>
          <div className="text-xs text-slate-400">{t.dateStr}</div>
        </div>
      ))}
    </div>
  )
}



  return (
    <div className="bg-white rounded-2xl shadow p-4 mt-4 w-full">
      <h4 className="text-sm font-semibold mb-2 text-slate-700">Contest Rating History</h4>
      <div className="w-full h-56 sm:h-64 md:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: '#374151' }}
              interval={isSmall ? 'preserveStartEnd' : 0}
              angle={isSmall ? 0 : -30}
              textAnchor={isSmall ? 'middle' : 'end'}
              height={isSmall ? 30 : 50}
              tickFormatter={val => (isSmall ? '' : val)}
            />
            <YAxis tick={{ fontSize: 12, fill: '#374151' }} domain={[minRating, maxRating]} />
            <Tooltip content={<CustomTooltip />} />
            {multi ? (
              <>
                <Line type="monotone" dataKey="user1" stroke="#4f46e5" strokeWidth={2} dot={CustomDot} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="user2" stroke="#f59e0b" strokeWidth={2} dot={CustomDot} activeDot={{ r: 5 }} />
              </>
            ) : (
              <Line type="monotone" dataKey="rating" stroke="#4f46e5" strokeWidth={2} dot={CustomDot} activeDot={{ r: 5 }} />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {selected && (
        <div className="mt-3 p-2 bg-slate-50 rounded text-sm">
          <div className="font-medium">{selected.fullTitle || selected.user1Title || selected.user2Title}</div>
          <div className="text-slate-600">Rating: {selected.rating ?? selected.user1 ?? selected.user2}</div>
          <div className="text-xs text-slate-400">
            {selected.timestamp ? new Date(selected.timestamp * 1000).toLocaleString() : (selected.date ? selected.date.toLocaleString() : '')}
          </div>
        </div>
      )}
    </div>
  )
}
