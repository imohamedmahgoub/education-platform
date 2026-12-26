export type LiveSessionStatus = "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
export type LiveSessionTiming = { startsAt: Date | string; durationMinutes: number; status: LiveSessionStatus; };
export function getLiveSessionEndAt(session: Pick<LiveSessionTiming, "startsAt" | "durationMinutes">): number {
  return new Date(session.startsAt).getTime() + Math.max(0, session.durationMinutes) * 60_000;
}
export function isLiveSessionAvailable(session: LiveSessionTiming, now: Date | number = new Date()): boolean {
  const nowTime = typeof now === "number" ? now : now.getTime();
  return (session.status === "LIVE" || session.status === "SCHEDULED") && getLiveSessionEndAt(session) > nowTime;
}
export function isLiveSessionInProgress(session: LiveSessionTiming, now: Date | number = new Date()): boolean {
  const nowTime = typeof now === "number" ? now : now.getTime();
  return isLiveSessionAvailable(session, nowTime) && (session.status === "LIVE" || new Date(session.startsAt).getTime() <= nowTime);
}
