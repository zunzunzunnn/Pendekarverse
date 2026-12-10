import { configFor, difficulty, type ObstacleKind } from "./levels";
import { activeLimit } from "./visibility";
export interface Threat {
  type: string;
  due: number;
}
export interface SpawnRequest {
  type: ObstacleKind | "moth" | "beetle" | "cockroach";
  lifetime: number;
  lane: number;
}
export class ObstacleDirector {
  nextThreat: number;
  nextFood = 2;
  lastLane = -1;
  pendingPair = false;
  constructor(
    public level: number,
    private random: () => number = Math.random,
    private endless = false,
  ) {
    this.nextThreat = endless ? 3 : configFor(level).grace;
  }
  update(time: number, active: Threat[]): SpawnRequest[] {
    const c = configFor(this.level),
      d = this.endless ? {
        interval: Math.max(0.85, 4.8 / (1 + time / 42)),
        impact: Math.max(2.2, 5.8 / (1 + time / 150)),
        cap: time<45?2:3,
        progress: Math.min(1, time / 45),
      } : difficulty(this.level, time),
      out: SpawnRequest[] = [];
    if (time >= this.nextThreat) {
      this.nextThreat = time + d.interval * (0.9 + this.random() * 0.2);
      const threats = active.filter((e) =>
        ["leaf", "frog", "cricket", "spider", "ant", "grasshopper", "termite", "caterpillar"].includes(e.type),
      );
      if (threats.length < d.cap && (!this.endless || active.length < activeLimit(time))) {
        let r = this.random(),
          type: ObstacleKind = r < 0.5 ? "leaf" : r < 0.75 ? "cricket" : "frog";
        if (this.level === 1) {
          type =
            d.progress < 0.4
              ? "leaf"
              : d.progress < 0.65
                ? r < 0.7
                  ? "leaf"
                  : "cricket"
                : r < 0.7
                  ? "leaf"
                  : r < 0.9
                    ? "cricket"
                    : "frog";
        }
        if (this.endless && time >= 8 && !this.pendingPair) {
          const pool: ObstacleKind[] = time < 25 ? ["leaf", "spider", "cricket"] : time < 45 ? ["leaf", "spider", "cricket", "frog", "ant", "grasshopper", "termite"] : ["leaf", "spider", "cricket", "frog", "ant", "grasshopper", "termite", "caterpillar"];
          type = pool[Math.floor(this.random() * pool.length)];
        }
        if (type === "frog" && threats.some((e) => e.type === "frog"))
          type = "leaf";
        if (this.pendingPair) {
          type = "leaf";
          this.pendingPair = false;
        }
        let due = time + d.impact;
        for (const e of [...threats].sort((a, b) => a.due - b.due)) {
          if (Math.abs(due - e.due) < 0.65) due = e.due + 0.65;
        }
        if (this.endless || due <= c.duration - 0.05) {
          let lane = Math.floor(this.random() * 3);
          if (lane === this.lastLane) lane = (lane + 1) % 3;
          this.lastLane = lane;
          out.push({ type, lifetime: due - time, lane });
          if (
            (!this.endless && this.level >= 4) &&
            type === "leaf" &&
            threats.length + 2 <= d.cap &&
            this.random() < 0.35
          ) {
            this.pendingPair = true;
            this.nextThreat = time + 0.75;
          }
        }
      }
    }
    if (time >= this.nextFood) {
      this.nextFood = time + (this.endless ? Math.max(2.5, 5.5 / (1 + time / 160)) : c.food);
      if (
        active.filter((e) => ["moth", "beetle", "cockroach"].includes(e.type))
          .length < (this.endless?1:2) &&
        (!this.endless || active.length+out.length<activeLimit(time)) &&
        (this.endless || time < c.duration - 2)
      )
        out.push({
          type: (() => {
            const roll = this.random();
            return roll < 0.6 ? "moth" : roll < 0.85 ? "beetle" : "cockroach";
          })(),
          lifetime: this.endless ? Math.max(2.5, 5.5 / (1 + time / 150)) : 6,
          lane: Math.floor(this.random() * 3),
        });
    }
    return out;
  }
}
