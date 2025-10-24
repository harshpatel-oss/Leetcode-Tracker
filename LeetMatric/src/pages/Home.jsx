import React, { useState } from 'react';
import ProfileCard from '../components/ProfileCard';
import StatsChart from '../components/StatsChart';
import TopicChart from '../components/TopicChart';
import ContestChart from '../components/ContestChart';
import Loader from '../components/Loader';
import { fetchFullProfile } from '../utils/fetchLeetcode';

export default function Home() {
  const [username, setUsername] = useState('');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFetch(e) {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }
    setError(null);
    setProfile(null);
    setLoading(true);
    try {
      const p = await fetchFullProfile(username.trim());
      if (!p || !p.basic) setError('User not found or no data available');
      else setProfile(p);
    } catch {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }

  // Charts data
  const chartData = profile?.basic?.submitStatsGlobal?.acSubmissionNum?.map(s => ({
    name: s.difficulty,
    value: s.count || 0,
  })) || [
    { name: 'Easy', value: 0 },
    { name: 'Medium', value: 0 },
    { name: 'Hard', value: 0 },
  ];

  const topicChartData = profile?.topicHint?.matchedUser?.tagProblemCounts
    ? ['fundamental','intermediate','advanced']
        .flatMap(level => profile.topicHint.matchedUser.tagProblemCounts[level] || [])
        .map(t => ({ name: t.tagName, value: t.problemsSolved }))
    : [];

  return (
    <div className="space-y-6 w-full px-2 md:px-4 lg:px-6">
      <form onSubmit={handleFetch} className="flex gap-2 flex-wrap">
        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Enter LeetCode username"
          className="flex-1 p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 min-w-[200px]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition"
        >
          Fetch
        </button>
      </form>

      {loading && <Loader />}
      {error && <div className="text-red-500 text-sm">{error}</div>}

      {profile && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <ProfileCard
            profile={profile.basic}
            contest={profile.contest}
            topicHint={profile.topicHint}
          />

          {/* Charts stack vertically on mobile, side by side on desktop */}
          <div className="flex flex-col gap-4 w-full">
            <StatsChart data={chartData} />
            {profile.contest?.userContestRankingHistory?.length > 0 && (
              <ContestChart history={profile.contest.userContestRankingHistory} />
            )}
            {topicChartData.length > 0 && <TopicChart data={topicChartData} />}
          </div>
        </div>
      )}
    </div>
  );
}
