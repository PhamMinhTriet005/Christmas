const ROMAN_TWELVE = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
] as const;

function pad2(value: number): string {
  return String(Math.floor(Math.max(value, 0))).padStart(2, '0');
}

function formatCountdownText(now: Date): string {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed: 11 = Dec, 0 = Jan
  const day = now.getDate();

  // Christmas Day (Dec 25)
  if (month === 11 && day === 25) {
    const twelfthNight = new Date(year + 1, 0, 5, 23, 59, 59);
    const diffMs = Math.max(twelfthNight.getTime() - now.getTime(), 0);
    const days = Math.floor(diffMs / 86_400_000);
    const hours = Math.floor((diffMs % 86_400_000) / 3_600_000);
    return `Christmas Day · Joyeux Noël · Twelfth Night in ${days}d ${pad2(hours)}h`;
  }

  // The Twelve Days of Christmas (Dec 26 – Jan 5)
  if ((month === 11 && day >= 26) || (month === 0 && day <= 5)) {
    const dayOfChristmas = month === 11 ? day - 24 : day + 7;
    const roman = ROMAN_TWELVE[Math.min(Math.max(dayOfChristmas - 1, 0), 11)];
    return `Twelfth Night · Day ${roman} of XII`;
  }

  // Countdown to upcoming Dec 25 midnight
  const target = new Date(year, 11, 25, 0, 0, 0);
  if (now.getTime() >= target.getTime()) {
    target.setFullYear(year + 1);
  }
  const diffMs = Math.max(target.getTime() - now.getTime(), 0);
  const days = Math.floor(diffMs / 86_400_000);
  const hours = Math.floor((diffMs % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diffMs % 3_600_000) / 60_000);
  const seconds = Math.floor((diffMs % 60_000) / 1_000);

  return `Noël in ${days}d · ${pad2(hours)}h · ${pad2(minutes)}m · ${pad2(seconds)}s`;
}

/**
 * Starts the live masthead Christmas countdown (tabular-nums) with Christmas Day and
 * Twelfth Night calendar awareness. Returns a cleanup callback.
 */
export function initCountdown(element: HTMLElement): () => void {
  const render = (): void => {
    element.textContent = formatCountdownText(new Date());
  };
  render();
  const intervalId = window.setInterval(render, 1_000);
  return () => {
    window.clearInterval(intervalId);
  };
}
