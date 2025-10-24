import React from 'react';
import ContestChart from './ContestChart';

export default function ProfileCard({ profile, contest, topicHint }) {
  if (!profile) return null;

  const stats = profile.submitStatsGlobal?.acSubmissionNum || [];
  const easy = stats.find(s => s.difficulty === 'Easy')?.count || 0;
  const medium = stats.find(s => s.difficulty === 'Medium')?.count || 0;
  const hard = stats.find(s => s.difficulty === 'Hard')?.count || 0;

  return (
    <div className="bg-white rounded-2xl shadow p-4 w-full">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
          {profile.profile?.userAvatar ? (
            <img
              src={profile.profile.userAvatar}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-2xl font-semibold text-slate-600">
              {profile.username?.[0]?.toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <div className="font-semibold text-lg">{profile.username}</div>
          <div className="text-sm text-slate-500">
            Rank: {profile.profile?.ranking ?? 'N/A'}
          </div>
          <div className="text-sm text-slate-500">
            Country: {profile.profile?.countryName ?? 'N/A'}
          </div>
        </div>
      </div>

      {/* Problem stats */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-xs text-slate-500">Easy</div>
          <div className="font-medium text-emerald-600">{easy}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Medium</div>
          <div className="font-medium text-amber-600">{medium}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Hard</div>
          <div className="font-medium text-rose-600">{hard}</div>
        </div>
      </div>

      {/* Contest stats */}
      {contest?.userContestRanking ? (
        <div className="mt-4">
          <h3 className="font-medium mb-2 text-sm">Contest Stats</h3>
          <div className="text-sm text-slate-600 space-y-1">
            <p>Contests Attended: {contest.userContestRanking.attendedContestsCount}</p>
            <p>Rating: {contest.userContestRanking.rating}</p>
            <p>Global Rank: {contest.userContestRanking.globalRanking}</p>
            <p>Top %: {contest.userContestRanking.topPercentage}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500 mt-2">No contest data available</p>
      )}

      {/* Contest chart */}
      {/* {contest?.userContestRankingHistory?.length > 0 && (
        <div className="mt-4">
          <ContestChart history={contest.userContestRankingHistory} />
        </div>
      )} */}

      {/* Topic hints */}
      {topicHint?.matchedUser?.tagProblemCounts && (
        <div className="mt-4">
          <div className="font-medium text-sm mb-1">Topic-wise Questions Solved:</div>

          {['fundamental', 'intermediate', 'advanced'].map(level => {
            const topics = topicHint.matchedUser.tagProblemCounts[level];
            if (!topics || topics.length === 0) return null;

            return (
              <div key={level} className="mb-2">
                <div className="text-xs font-semibold text-slate-600 mb-1 capitalize">
                  {level}
                </div>
                <div className="flex flex-wrap gap-2">
                  {topics.map((t, idx) => (
                    <div
                      key={`${level}-${t.tagSlug || idx}`}
                      className="bg-slate-100 px-2 py-1 rounded text-xs"
                    >
                      {t.tagName}: {t.problemsSolved}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
