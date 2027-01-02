export { levelFor } from "./levels";
import { BEDS, MAPS, type BedId, type WorldId } from "./collections";
import { playerName, avatarIndex } from "./profile";
import { ACCESSORIES, SLOTS, bedLevel, type Slot } from "./equipment";
import accessoryPreviews from "./accessory-previews.json";
const SAVE_ACCESSORIES=[...ACCESSORIES,...accessoryPreviews];
import { NIGHT_LEVELS } from "./night";
import { EXPRESSIONS, AWARDS } from "./awards";
export type Quality = "low" | "medium" | "high";
export type MapId = "forest" | "rainforest";
export type Bug = "moth" | "cricket" | "beetle" | "cockroach";
export interface Progress {
  xp: number;
  playerName?: string;
  playerAvatar?: number;
  hammers?: number;
  expressions?: string[];
  achievements?: string[];
  achievementClaims?: string[];
  runsFinished?: number;
  recordCombo?: number;
  bedCollectionLocked?: boolean;
  bedTestGranted?: boolean;
  nightClaims?: string[];
  nightUnlocked?: number;
  ownedAccessories?: string[];
  equippedAccessories?: Partial<Record<Slot,string>>;
  bedLevels?: Record<string,number>;
  aidLoadout?: Record<string,number>;
  selectedSkin?: string;
  completed?: number[];
  receipt?: { id: string; paid: number };
  legacyRainforestUnlocked?: boolean;
  best: number;
  bestScore?: number;
  coins?: number;
  lifetimeCoins?: number;
  totalCleared?: number;
  missionClaims?: string[];
  missionStarts?: Record<string,number>;
  missionBugCounts?: Record<string,number>;
  extraBugs?: Record<string,number>;
  masteryCoinRemainder?: number;
  masteryClaims?: number[];
  bugLevels?: Record<string,number>;
  gems?: number;
  gemClaims?: string[];
  ownedBeds?: BedId[];
  ownedSkins?: string[];
  powerUps?: {nectar:number;fan:number;shield:number};
  bugs: Record<Bug, number>;
  quality: Quality;
  sound: boolean;
  reduced: boolean;
  selectedBed?: BedId;
  selectedMap?: WorldId;
}
export const freshProgress = (): Progress => ({
  xp: 0,
  playerName: "Gimiy",
  playerAvatar: 0,
  hammers:0,nightClaims:[],nightUnlocked:1,
  expressions:[],achievements:[],achievementClaims:[],runsFinished:0,recordCombo:0,bedCollectionLocked:true,bedTestGranted:false,
  ownedAccessories:["preview-hat-0000","preview-blanket-0000","preview-pillow-0000","preview-outfit-0000"],equippedAccessories:{},bedLevels:{},aidLoadout:{nectar:1,fan:1,shield:1},
  best: 0,
  coins: 0,
  lifetimeCoins:0,
  totalCleared:0,
  missionClaims:[],
  missionStarts:{},
  missionBugCounts:{},
  extraBugs:{ant:1,spider:1},
  masteryCoinRemainder:0,
  masteryClaims:[],
  bugLevels:{},
  gems: 0,
  gemClaims: [],
  ownedBeds: ["daun"],
  ownedSkins: ["Asset2_0000s_0002s_0009_Merah.webp"],
  selectedSkin: "Asset2_0000s_0002s_0009_Merah.webp",
  powerUps: {nectar:0,fan:0,shield:0},
  bugs: { moth: 1, cricket: 1, beetle: 0, cockroach: 0 },
  selectedBed: "daun",
  selectedMap: "forest",
  quality: matchMedia("(pointer: coarse)").matches ? "low" : "medium",
  sound: true,
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
});

export const sleepLabel = (v: number) =>
  v >= 80
    ? "Deep sleep"
    : v >= 50
      ? "Cozy"
      : v >= 25
        ? "Light sleep"
        : v > 0
          ? "Restless"
          : "Awake";
export const foodValue: Record<Bug, number> = {
  moth: 4,
  cricket: 6,
  beetle: 8,
  cockroach: 4,
};
export const bugNames: Record<Bug, string> = {
  moth: "Ngengat",
  cricket: "Jangkrik",
  beetle: "Kumbang",
  cockroach: "Kecoak",
};
export class CameraDirector {
  danger = false;
  zoom = 1;
  update(
    sleep: number,
    idle: number,
    dragging: boolean,
    dt: number,
    reduced: boolean,
  ) {
    if (dragging) return this.zoom;
    if (sleep < 25) this.danger = true;
    else if (sleep > 30) this.danger = false;
    const target = reduced
      ? 1
      : sleep <= 0
        ? 1.2
        : sleep < 10
          ? 1.18
          : this.danger
            ? 1.1
            : idle >= 8
              ? 1.045
              : 1;
    this.zoom += (target - this.zoom) * (1 - Math.exp(-dt * 2));
    return this.zoom;
  }
}
export function restoreProgress(
  raw: string | null,
  fallback: Progress,
): Progress {
  try {
    const p = JSON.parse(raw || "null");
    if (!p || typeof p !== "object") return fallback;
    const safe = (x: unknown) =>
      typeof x === "number" && Number.isFinite(x)
        ? Math.max(0, Math.floor(x))
        : 0;
    return {
      xp: safe(p.xp),
      playerName:playerName(p.playerName),
      playerAvatar:avatarIndex(p.playerAvatar),
      hammers:safe(p.hammers),
      expressions:EXPRESSIONS.filter(e=>Array.isArray(p.expressions)&&p.expressions.includes(e[0])).map(e=>e[0]),
      achievements:AWARDS.filter(a=>Array.isArray(p.achievements)&&p.achievements.includes(a.id)).map(a=>a.id),
      achievementClaims:AWARDS.filter(a=>Array.isArray(p.achievementClaims)&&p.achievementClaims.includes(a.id)).map(a=>a.id),
      runsFinished:safe(p.runsFinished),recordCombo:safe(p.recordCombo),bedCollectionLocked:p.bedCollectionLocked===true,bedTestGranted:p.bedTestGranted===true,
      nightClaims:Array.isArray(p.nightClaims)?[...new Set<string>(p.nightClaims.filter((v:unknown)=>typeof v==='string'&&/^(finish|hammer)-\d+$/.test(v)&&Number(v.split('-')[1])>=1&&Number(v.split('-')[1])<=NIGHT_LEVELS))]:[],
      nightUnlocked:Math.max(1,Math.min(NIGHT_LEVELS,safe(p.nightUnlocked))),
      ownedAccessories:SAVE_ACCESSORIES.filter(a=>Array.isArray(p.ownedAccessories)&&p.ownedAccessories.includes(a.id)).map(a=>a.id),
      equippedAccessories:Object.fromEntries(SLOTS.flatMap(slot=>SAVE_ACCESSORIES.some(a=>a.slot===slot&&a.id===p.equippedAccessories?.[slot]&&Array.isArray(p.ownedAccessories)&&p.ownedAccessories.includes(a.id))?[[slot,p.equippedAccessories[slot]]]:[])),
      bedLevels:Object.fromEntries(BEDS.map(b=>[b.id,bedLevel(p.bedLevels?.[b.id])])),
      aidLoadout:Object.fromEntries(['nectar','fan','shield'].map(k=>[k,p.aidLoadout?.[k]===undefined?1:Math.min(3,safe(p.aidLoadout[k]))])),
      selectedSkin:typeof p.selectedSkin==='string'&&Array.isArray(p.ownedSkins)&&p.ownedSkins.includes(p.selectedSkin)?p.selectedSkin:undefined,
      completed: Array.isArray(p.completed)
        ? [
            ...new Set<number>(
              p.completed.filter(
                (n: unknown) =>
                  typeof n === "number" &&
                  Number.isInteger(n) &&
                  n >= 1 &&
                  n <= 5,
              ),
            ),
          ]
        : [],
      receipt:
        typeof p.receipt?.id === "string"
          ? { id: p.receipt.id, paid: safe(p.receipt.paid) }
          : undefined,
      legacyRainforestUnlocked:
        p.legacyRainforestUnlocked === true || safe(p.xp) >= 100,
      best: safe(p.best),
      bestScore: safe(p.bestScore),
      coins: safe(p.coins),
      lifetimeCoins: safe(p.lifetimeCoins),
      masteryCoinRemainder:safe(p.masteryCoinRemainder)%10,
      bugLevels:Object.fromEntries(['moth','cricket','beetle','cockroach','spider','ant','termite','caterpillar','grasshopper','stag','snail','fly','mantis','mosquito','stinkbug','firefly','dragonfly','wasp','bee','gecko','frog'].map(k=>[k,Math.min(10,Math.max(1,safe(p.bugLevels?.[k])))])),
      masteryClaims:Array.isArray(p.masteryClaims)?p.masteryClaims.filter((n:unknown)=>typeof n==='number'&&[20,40,60,80,90].includes(n)):[],
      totalCleared: safe(p.totalCleared),
      missionClaims: Array.isArray(p.missionClaims)?p.missionClaims.filter((v:unknown)=>typeof v==='string'):[],
      missionStarts:Object.fromEntries(Object.entries(p.missionStarts&&typeof p.missionStarts==='object'?p.missionStarts:{}).filter(([k])=>/^mission-[0-2]-\d+$/.test(k)).map(([k,v])=>[k,safe(v)])),
      missionBugCounts:Object.fromEntries(['moth','cricket','beetle','cockroach','spider','ant','termite','caterpillar','grasshopper','stag','snail','fly','mantis','mosquito','stinkbug','firefly','dragonfly','wasp','bee','gecko','frog'].map(k=>[k,safe(p.missionBugCounts?.[k]??p.bugs?.[k]??p.extraBugs?.[k])])),
      extraBugs: Object.fromEntries(['spider','ant','termite','caterpillar','grasshopper','stag','snail','fly','mantis','mosquito','stinkbug','firefly','dragonfly','wasp','bee','gecko','frog'].map(k=>[k,safe(p.extraBugs?.[k])])),
      gems: safe(p.gems),
      gemClaims: Array.isArray(p.gemClaims) ? p.gemClaims.filter((v:unknown)=>typeof v==='string') : [],
      ownedBeds: BEDS.filter(b=>(!p.bedCollectionLocked&&(b.id==='daun'||b.id===p.selectedBed))||(Array.isArray(p.ownedBeds)&&p.ownedBeds.includes(b.id))).map(b=>b.id),
      ownedSkins: Array.isArray(p.ownedSkins)?p.ownedSkins.filter((v:unknown)=>typeof v==='string'):[],
      powerUps: {nectar:safe(p.powerUps?.nectar),fan:safe(p.powerUps?.fan),shield:safe(p.powerUps?.shield)},
      bugs: {
        moth: safe(p.bugs?.moth),
        cricket: safe(p.bugs?.cricket),
        beetle: safe(p.bugs?.beetle),
        cockroach: safe(p.bugs?.cockroach),
      },
      selectedBed: BEDS.find((b) => b.id === p.selectedBed)?.id ?? "daun",
      selectedMap: MAPS.find((m) => m.id === p.selectedMap)?.id ?? "forest",
      quality: ["low", "medium", "high"].includes(p.quality)
        ? p.quality
        : fallback.quality,
      sound: typeof p.sound === "boolean" ? p.sound : fallback.sound,
      reduced: typeof p.reduced === "boolean" ? p.reduced : fallback.reduced,
    };
  } catch {
    return fallback;
  }
}
