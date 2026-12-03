/**
 * Session dynamics.
 *
 * Two different questions are answered here:
 * - `calculateSessionDeltas` — how a session compares to the previous one
 *   (shown next to every session in the list);
 * - `calculateSessionTrend` — the rolling trend for the summary.
 *
 * Only this module knows how those numbers are calculated. Switching the
 * formula (a slope, a median, another window size) means editing the functions
 * below, not the views.
 */
export type DynamicsDay = {
  key: string;
  date: Date | null;
  e1rm: number | null;
};

export type DynamicsScope = 'all' | 'period';

export type DynamicsConfig = {
  /** Amount of sessions averaged on each side of the trend comparison. */
  windowSize: number;
  /**
   * Where the trend takes its history from. Sessions outside the selected
   * period can still be used as the comparison base.
   */
  scope: DynamicsScope;
};

export const DEFAULT_DYNAMICS_CONFIG: DynamicsConfig = {
  windowSize: 3,
  scope: 'all',
};

export type SessionDynamics = Map<string, number | null>;

const average = (values: number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const averageOrNull = (values: (number | null)[]): number | null =>
  values.some((value) => value === null) || values.length === 0
    ? null
    : average(values as number[]);

/**
 * Picks the days the trend is calculated on. `all` keeps the comparison base
 * outside the selected period; `period` limits it to the visible sessions.
 */
export const resolveDynamicsDays = (
  scope: DynamicsScope,
  days: { all: DynamicsDay[]; period: DynamicsDay[] },
): DynamicsDay[] => (scope === 'all' ? days.all : days.period);

/**
 * Change against the previous session. The list shows this per session, so it
 * stays scoped to the visible entries and keeps their order.
 */
export const calculateSessionDeltas = (
  days: DynamicsDay[],
): SessionDynamics => {
  const deltas: SessionDynamics = new Map();

  days.forEach((day, index) => {
    const previous = days[index + 1];

    deltas.set(
      day.key,
      day.e1rm === null || previous?.e1rm == null
        ? null
        : day.e1rm - previous.e1rm,
    );
  });

  return deltas;
};

/**
 * Rolling trend: the average e1RM of `windowSize` sessions ending at the day
 * against the average of the `windowSize` sessions right before them.
 *
 * Entries without a known date are skipped: their position in the timeline is
 * unknown, so they cannot belong to a window. The result is keyed by day key,
 * which makes it reusable for any subset of days (for example a period filter).
 */
export const calculateSessionTrend = (
  days: DynamicsDay[],
  config: DynamicsConfig = DEFAULT_DYNAMICS_CONFIG,
): SessionDynamics => {
  const { windowSize } = config;
  const datedDays = days.filter((day) => day.date !== null);
  const trend: SessionDynamics = new Map();

  datedDays.forEach((day, index) => {
    const recent = datedDays.slice(index, index + windowSize);
    const previous = datedDays.slice(
      index + windowSize,
      index + windowSize * 2,
    );

    const recentAverage =
      recent.length === windowSize
        ? averageOrNull(recent.map((item) => item.e1rm))
        : null;
    const previousAverage =
      previous.length === windowSize
        ? averageOrNull(previous.map((item) => item.e1rm))
        : null;

    trend.set(
      day.key,
      recentAverage === null || previousAverage === null
        ? null
        : recentAverage - previousAverage,
    );
  });

  return trend;
};
