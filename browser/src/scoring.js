const HIGH_SCORE_STORAGE_KEY = 'orbital-collector-high-score';
const LEADERBOARD_STORAGE_KEY = 'orbital-collector-top-scores';
const LEADERBOARD_SIZE = 10;

export const ORB_POINTS = 1;
export const LEVEL_ADVANCE_BONUS = 10;

export function loadHighScore() {
  const savedHighScore = Number(window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY));
  return Number.isSafeInteger(savedHighScore) && savedHighScore >= 0 ? savedHighScore : 0;
}

export function saveHighScore(score) {
  window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(score));
}

export function loadTopScores() {
  const savedScores = window.localStorage.getItem(LEADERBOARD_STORAGE_KEY);
  if (savedScores === null) {
    const highScore = loadHighScore();
    return highScore > 0 ? [{ score: highScore, level: null }] : [];
  }
  const scores = JSON.parse(savedScores);
  if (!Array.isArray(scores)) {
    throw new Error('Saved leaderboard data is invalid.');
  }
  const entries = scores.map((entry) => {
    if (Number.isSafeInteger(entry) && entry >= 0) {
      return { score: entry, level: null };
    }
    if (
      entry &&
      typeof entry === 'object' &&
      Number.isSafeInteger(entry.score) &&
      entry.score >= 0 &&
      (entry.level === null || (Number.isSafeInteger(entry.level) && entry.level > 0))
    ) {
      return { score: entry.score, level: entry.level };
    }
    throw new Error('Saved leaderboard data is invalid.');
  });
  return entries
    .sort((a, b) => b.score - a.score || (b.level ?? 0) - (a.level ?? 0))
    .slice(0, LEADERBOARD_SIZE);
}

export function recordScore(score, level) {
  if (!Number.isSafeInteger(score) || score < 0) {
    throw new RangeError('A leaderboard score must be a nonnegative integer.');
  }
  if (!Number.isSafeInteger(level) || level < 1) {
    throw new RangeError('A leaderboard level must be a positive integer.');
  }
  const scores = loadTopScores();
  if (score === 0) return scores;
  const topScores = [...scores, { score, level }]
    .sort((a, b) => b.score - a.score || b.level - a.level)
    .slice(0, LEADERBOARD_SIZE);
  window.localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(topScores));
  return topScores;
}

export function formatRunTime(seconds) {
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(remainingSeconds).padStart(2, '0');
  return hours > 0
    ? `${String(hours).padStart(2, '0')}:${formattedMinutes}:${formattedSeconds}`
    : `${formattedMinutes}:${formattedSeconds}`;
}
