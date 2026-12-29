import { formatRunTime } from './scoring.js';

function getElement(selector) {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`Missing game UI element: ${selector}`);
  return element;
}

const elements = {
  level: getElement('#level'),
  score: getElement('#score'),
  totalScore: getElement('#total-score'),
  highScore: getElement('#high-score'),
  highScoreButton: getElement('#high-score-button'),
  leaderboardOverlay: getElement('#leaderboard-overlay'),
  leaderboardList: getElement('#leaderboard-list'),
  leaderboardResume: getElement('#leaderboard-resume'),
  runTime: getElement('#run-time'),
  timer: getElement('#timer'),
  fps: getElement('#fps'),
  frameTime: getElement('#frame-time'),
  drawCalls: getElement('#draw-calls'),
  metricsToggle: getElement('#metrics-toggle'),
  performanceMetrics: getElement('#performance-metrics'),
  mission: getElement('#mission-text'),
  slowStatus: getElement('#slow-status'),
  resultBanner: getElement('#result-banner'),
  resultTitle: getElement('#result-title'),
  resultMessage: getElement('#result-message'),
  resetButton: getElement('#reset-button'),
  playAgainButton: getElement('#play-again-button'),
  optimizationButton: getElement('#optimization-button'),
  optimizationLabel: getElement('#optimization-label'),
  swatches: [...document.querySelectorAll('.swatch')],
};

export function updateHud({ level, score, orbCount, totalScore, highScore, runTime, timeLeft }) {
  elements.level.textContent = String(level).padStart(2, '0');
  elements.score.textContent = `${String(score).padStart(2, '0')} / ${orbCount}`;
  elements.totalScore.textContent = String(totalScore);
  elements.highScore.textContent = String(highScore);
  elements.runTime.textContent = formatRunTime(runTime);
  const seconds = Math.max(0, Math.ceil(timeLeft));
  elements.timer.textContent =
    `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function updatePerformanceHud({ fps, frameTime, drawCalls }) {
  elements.fps.textContent = String(fps);
  elements.frameTime.textContent = `${frameTime.toFixed(1)} ms`;
  elements.drawCalls.textContent = String(drawCalls);
}

function setPerformanceMetricsVisible(visible) {
  elements.performanceMetrics.hidden = !visible;
  elements.metricsToggle.textContent = visible ? 'Hide metrics' : 'Show metrics';
  elements.metricsToggle.setAttribute('aria-expanded', String(visible));
}

export function setMissionText(text) {
  elements.mission.textContent = text;
}

export function updateSlowStatus(seconds) {
  const slowed = seconds > 0;
  elements.slowStatus.hidden = !slowed;
  if (slowed) elements.slowStatus.textContent = `SLOWED · ${seconds.toFixed(1)}s`;
}

export function showGameOver({ level, score, orbCount, totalScore, runTime }) {
  elements.resultTitle.textContent = 'Game Over';
  elements.resultMessage.textContent =
    `Level ${level}: ${score}/${orbCount} orbs · Score ${totalScore} · Time ${formatRunTime(runTime)}.`;
  elements.resultBanner.hidden = false;
  setMissionText('Game over — restart to try again.');
}

export function hideGameOver() {
  elements.resultBanner.hidden = true;
}

export function showLeaderboard(scores) {
  elements.leaderboardList.replaceChildren();
  if (scores.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.className = 'leaderboard-empty';
    emptyMessage.textContent = 'No scores yet. Finish a run to set a score.';
    elements.leaderboardList.append(emptyMessage);
  } else {
    scores.forEach((entry, index) => {
      const row = document.createElement('li');
      const rank = document.createElement('span');
      const value = document.createElement('strong');
      const level = document.createElement('span');
      rank.className = 'leaderboard-rank';
      rank.textContent = `#${index + 1}`;
      value.textContent = String(entry.score);
      level.className = 'leaderboard-level';
      level.textContent = entry.level === null ? 'Level —' : `Level ${entry.level}`;
      row.append(rank, value, level);
      elements.leaderboardList.append(row);
    });
  }
  elements.leaderboardOverlay.hidden = false;
  elements.highScoreButton.setAttribute('aria-expanded', 'true');
  elements.leaderboardResume.focus();
}

export function hideLeaderboard() {
  elements.leaderboardOverlay.hidden = true;
  elements.highScoreButton.setAttribute('aria-expanded', 'false');
  elements.highScoreButton.focus();
}

export function setInstancingMode(instanced) {
  elements.optimizationLabel.textContent = `Instancing: ${instanced ? 'ON' : 'OFF'}`;
  elements.optimizationButton.setAttribute('aria-pressed', String(instanced));
}

export function bindUiActions({
  onColorChange,
  onReset,
  onToggleInstancing,
  onOpenLeaderboard,
  onCloseLeaderboard,
}) {
  elements.swatches.forEach((button) => {
    button.addEventListener('click', () => {
      const color = button.dataset.color;
      onColorChange(color);
      elements.swatches.forEach((swatch) => {
        const selected = swatch === button;
        swatch.classList.toggle('selected', selected);
        swatch.setAttribute('aria-pressed', String(selected));
      });
    });
  });
  elements.metricsToggle.addEventListener('click', () => {
    setPerformanceMetricsVisible(elements.performanceMetrics.hidden);
  });
  elements.optimizationButton.addEventListener('click', onToggleInstancing);
  elements.resetButton.addEventListener('click', onReset);
  elements.playAgainButton.addEventListener('click', onReset);
  elements.highScoreButton.addEventListener('click', onOpenLeaderboard);
  elements.leaderboardResume.addEventListener('click', onCloseLeaderboard);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') onCloseLeaderboard();
  });
}
