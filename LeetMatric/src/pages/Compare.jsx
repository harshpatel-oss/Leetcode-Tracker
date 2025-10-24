import React, { useState } from 'react'
import ProfileCard from '../components/ProfileCard'
import StatsChart from '../components/StatsChart'
import TopicChart from '../components/TopicChart'
import ContestChart from '../components/ContestChart'
import Loader from '../components/Loader'
import { fetchFullProfile } from '../utils/fetchLeetcode'

export default function Compare() {
  const [u1, setU1] = useState('')
  const [u2, setU2] = useState('')
  const [p1, setP1] = useState(null)
  const [p2, setP2] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleCompare(e) {
    e.preventDefault()
    if (!u1.trim() || !u2.trim()) {
      setError('Please enter both usernames')
      return
    }

    setError(null)
    setP1(null)
    setP2(null)
    setLoading(true)

    try {
      const [a, b] = await Promise.all([
        fetchFullProfile(u1.trim()),
        fetchFullProfile(u2.trim()),
      ])

      if (!a && !b) setError('Both users not found')
      else if (!a) setError(`User ${u1} not found`)
      else if (!b) setError(`User ${u2} not found`)

      setP1(a)
      setP2(b)
    } catch {
      setError('Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  // Difficulty chart data
  const chartData = p1 && p2
    ? ['Easy', 'Medium', 'Hard'].map(d => ({
        name: d,
        user1: p1.basic.submitStatsGlobal?.acSubmissionNum.find(s => s.difficulty === d)?.count || 0,
        user2: p2.basic.submitStatsGlobal?.acSubmissionNum.find(s => s.difficulty === d)?.count || 0,
      }))
    : []

  // Topic chart data
  const topicChartData = p1 && p2
    ? ['fundamental', 'intermediate', 'advanced'].flatMap(level => {
        const t1 = p1.topicHint?.matchedUser?.tagProblemCounts[level] || []
        const t2 = p2.topicHint?.matchedUser?.tagProblemCounts[level] || []
        const allTags = Array.from(new Set([...t1.map(t => t.tagName), ...t2.map(t => t.tagName)]))
        return allTags.map(tag => ({
          name: tag,
          user1: t1.find(t => t.tagName === tag)?.problemsSolved || 0,
          user2: t2.find(t => t.tagName === tag)?.problemsSolved || 0,
        }))
      })
    : []

  // Contest history for merged chart
  const contestHistory = p1 && p2
    ? { user1: p1.contest?.userContestRankingHistory || [], user2: p2.contest?.userContestRankingHistory || [] }
    : { user1: [], user2: [] }

  return (
    <div className="space-y-6">
      {/* Input form */}
      <form
        onSubmit={handleCompare}
        className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center"
      >
        <input
          value={u1}
          onChange={e => setU1(e.target.value)}
          placeholder="User 1"
          className="p-2 rounded-lg border w-full"
        />
        <input
          value={u2}
          onChange={e => setU2(e.target.value)}
          placeholder="User 2"
          className="p-2 rounded-lg border w-full"
        />
        <button className="px-4 py-2 bg-slate-800 text-white rounded-lg w-full md:w-auto">
          Compare
        </button>
      </form>

      {loading && <Loader />}
      {error && <div className="text-red-500">{error}</div>}

      {(p1 || p2) && (
        <>
          {/* Profile Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {p1 && <ProfileCard profile={p1.basic} contest={p1.contest} topicHint={p1.topicHint} />}
            {p2 && <ProfileCard profile={p2.basic} contest={p2.contest} topicHint={p2.topicHint} />}
          </div>

          {/* Charts */}
          <div className="space-y-6 w-full">
  {/* Difficulty & Topic charts stacked on mobile, side by side on desktop */}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
    {chartData.length > 0 && (
      <div className="w-full">
        <StatsChart
          data={chartData}
          multi={true}
          userLabels={[p1.username, p2.username]}
        />
      </div>
    )}

    {topicChartData.length > 0 && (
      <div className="w-full">
        <TopicChart
          data={topicChartData}
          multi={true}
          userLabels={[p1.username, p2.username]}
        />
      </div>
    )}
  </div>

  {/* Contest chart full width */}
  {(contestHistory.user1.length > 0 || contestHistory.user2.length > 0) && (
    <div className="w-full">
      <ContestChart
        history={contestHistory}
        multi={true}
        userLabels={[p1.username, p2.username]}
      />
    </div>
  )}
</div>

        </>
      )}
    </div>
  )
}
