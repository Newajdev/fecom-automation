const MULTIPLIERS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 60 * 60 * 24,
};

export function parseDurationToSeconds(duration: string): number {
  const match = duration.trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 60 * 60 * 24 * 7;
  }

  const value = Number.parseInt(match[1]!, 10);
  const unit = match[2]!.toLowerCase();
  return value * (MULTIPLIERS[unit] ?? MULTIPLIERS.d!);
}
