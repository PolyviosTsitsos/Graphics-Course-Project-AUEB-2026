const HIGH_SCORE_STORAGE_KEY = 'orbital-collector-high-score';

export const ORB_POINTS = 1;
export const LEVEL_ADVANCE_BONUS = 10;

export function loadHighScore() {
  const savedHighScore = Number(window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY));
  return Number.isSafeInteger(savedHighScore) && savedHighScore >= 0 ? savedHighScore : 0;
}

export function saveHighScore(score) {
  window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(score));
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
