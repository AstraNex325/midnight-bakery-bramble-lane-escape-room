// marketBellTimer: sealed in at 2:00 a.m., the market bell rings at 5:00.
// Every real action costs minutes; when the bell rings the night is judged.

export const BELL_START_MINUTES = 180; // 2:00 -> 5:00

export const marketBellTimer = {
  createTimer() {
    return { minutesLeft: BELL_START_MINUTES, minutesSpent: 0 };
  },
  spendMinutes(timer, minutes) {
    timer.minutesSpent += minutes;
    timer.minutesLeft = Math.max(0, timer.minutesLeft - minutes);
    return timer;
  },
  bellRung(timer) {
    return timer.minutesLeft <= 0;
  },
  clockLabel(timer) {
    const total = 2 * 60 + timer.minutesSpent;
    const hh = Math.floor(total / 60) % 24;
    const mm = total % 60;
    return `${hh}:${String(mm).padStart(2, "0")} a.m.`;
  },
  bellLabel(timer) {
    const h = Math.floor(timer.minutesLeft / 60);
    const m = timer.minutesLeft % 60;
    return `${h}h ${String(m).padStart(2, "0")}m to the bell`;
  },
};
