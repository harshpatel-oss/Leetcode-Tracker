
//const PROXY_URL = 'http://localhost:5000/api/graphql'; // replace with Render URL if deployed
const PROXY_URL = 'https://cors-anywhere-o6na.onrender.com/https://leetcode.com/graphql/';
async function runQuery(query, variables = {}) {
  try {
    const res = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables })
    });

    const contentType = res.headers.get('content-type') || '';
    const text = await res.text().catch(() => '');

    if (!res.ok) {
      const snippet = text.slice(0, 1000);
      throw new Error(`HTTP ${res.status} ${res.statusText} - response snippet: ${snippet}`);
    }

    if (!contentType.includes('application/json')) {
      const snippet = text.slice(0, 1000);
      throw new Error(`Expected JSON but received "${contentType}". Response snippet: ${snippet}`);
    }

    let json;
    try {
      json = JSON.parse(text);
    } catch (parseErr) {
      const snippet = text.slice(0, 1000);
      throw new Error(`Invalid JSON from server. Snippet: ${snippet}`);
    }

    if (json.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
    }

    // Return full JSON so callers can access .data and debug info if needed
    return json;
  } catch (err) {
    console.error('Fetch error:', err);
    throw err;
  }
}


// Basic profile
export async function fetchBasicProfile(username) {
  const query = `query userProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile { realName userAvatar ranking countryName }
      submitStatsGlobal { acSubmissionNum { difficulty count submissions } }
    }
  }`;
  const json = await runQuery(query, { username });
  const data = json?.data;
  return data?.matchedUser ?? null;
}

// Contest stats
export async function fetchContestHistory(username) {
  const query = `query getContest($username: String!) {
  userContestRanking(username: $username) {
    attendedContestsCount
    rating
    globalRanking
    totalParticipants
    topPercentage
  }
  userContestRankingHistory(username: $username) {
    contest {
      title
      titleSlug
      startTime
    }
    attended
    ranking
    problemsSolved
    finishTimeInSeconds
    rating
  }
}
`;
  const json = await runQuery(query, { username });
  return json?.data ?? {};
}

// Topic hints
export async function fetchTopicStatsHint(username) {
  const query = `
  query skillStats($username: String!) {
    matchedUser(username: $username) {
      tagProblemCounts {
        advanced {
          tagName
          tagSlug
          problemsSolved
        }
        intermediate {
          tagName
          tagSlug
          problemsSolved
        }
        fundamental {
          tagName
          tagSlug
          problemsSolved
        }
      }
    }
  }
`;

  const json = await runQuery(query, { username });
  return json?.data ?? {};
}

// Full profile
export async function fetchFullProfile(username) {
  const [basic, contest, topicHint] = await Promise.all([
    fetchBasicProfile(username),
    fetchContestHistory(username),
    fetchTopicStatsHint(username)
  ]);

  if (!basic) throw new Error('User not found or no data available');

  return { basic, contest, topicHint };
}
