import React, { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'

export default function TopicChart({ data, multi = false, userLabels = [] }) {
  if (!data || data.length === 0) return null

  const [isSmall, setIsSmall] = useState(window.innerWidth < 640)
  useEffect(() => {
    function onResize() { setIsSmall(window.innerWidth < 640) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="bg-slate-50 rounded p-2 mt-2 w-full">
      <h4 className="text-sm font-medium mb-2">Solved by Topic</h4>
      <div className="w-full h-44 sm:h-48 md:h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#374151' }} tickFormatter={v => (isSmall ? '' : v)} />
            <YAxis />
            <Tooltip />
            {multi ? (
              userLabels.map((label, idx) => (
                <Bar key={idx} dataKey={`user${idx + 1}`} name={label} fill={idx === 0 ? '#4f46e5' : '#f59e0b'} />
              ))
            ) : (
              <Bar dataKey="value" fill="#4f46e5" />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
