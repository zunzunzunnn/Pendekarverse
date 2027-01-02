import "./style.css";
import "./theme.css";
import assetUpdate from "./asset-update.json";
import bedPreviewData from "./bed-previews.json";
import skinPreviewData from "./skin-previews.json";
import { addPoints, currentRoadMap, roadHtml, bindRoad, roadClaimReady } from "./maps";
import { initSwipe } from "./swipe";
import { openAlbumChest, unlockNext, unlockAlbumCards, album, NEED } from "./album";
import { dailyHtml, ticketHtml, bindDaily, extraTickets, useExtraTicket, dailyClaimReady, type Catalog } from "./daily";
import { lockedGroups, BUG_GROUPS, BED_GROUPS, SKIN_GROUPS } from "./locked";
import { dropCard, countUp } from "./drop";
import { celebrate } from "./celebrate";
import { repelFx, recipe, banner } from "./powers";
import { categoryOf,bugDamage,weatherFactor,ACCESSORY_POWER,accessoryEffect } from "./defense";
import { BED_DEFENSE,PREDATORS,recommendBeds,INTENSITY,type BugKey,type Nature } from "./catalog";
import { CHALLENGES,challengePassed,MAP_BUGS,MAP_PREDATOR,bugComposition,pickChallengeBug,challengeNatureDamage,MILESTONES,milestoneAvailable,unlockedMapBugs,type Challenge } from "./challenges";
import { stageOf, showEvolution } from "./evolve";
import { hitFx, comboBar, hurtFx } from "./fx";
import { uiSrc,uiIcon,paintCurrency,flyReward,type Currency } from "./custom-ui";
import { gestureFor, gestureMatches, gestureLabels } from "./gestures";
import { practice,runTutorial } from "./tutorial";
import { preferredSide, peripheralX, obscuresCharacter } from "./visibility";
import { bugMastery, masteryCoins, purchaseBugUpgrade } from "./mastery";
import { activeMissions, type Mission } from "./missions";
import { playerName, avatarIndex } from "./profile";
import { EXPRESSIONS,AWARDS,awardValue,syncAwards,activeAwards } from "./awards";
import {loadGimmyAnim,drawGimmyAnim,animDuration,type GimmyAnim} from "./gimmy-animations";
import accessoryPreviews from "./accessory-previews.json";
import { ACCESSORIES, SLOTS, MAP_TRAITS, BED_COSTS, bedLevel, bedSleepBonus, equipmentStats, type Slot } from "./equipment";
import { NIGHT_LEVELS,NIGHT_WORLDS,HAMMER_COSTS,nightReward,hammerUpgrade,mountNight } from "./night";
import { GimmyScene } from "./scene";
import {
  CameraDirector,
  freshProgress,
  foodValue,
  bugNames,
  sleepLabel,
  type Bug,
  type Quality,
} from "./rules";
import { LEVELS, configFor, levelFor, damageFor } from "./levels";
import { CountdownRun } from "./countdown";
import { ObstacleDirector } from "./director";
import { SAVE_KEY, loadProgress, credit } from "./storage";
import { icons } from "./icons";
import { preloadAssets, startupAssets } from "./preload";
import {
  BEDS,
  MAPS,
  BUG_ART,
  EXTRA_BUG_NAMES,
  type BedId,
  type WorldId,
} from "./collections";

const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const base = import.meta.env.BASE_URL,
  asset = (name: string) => `${base}gimmy/ui/${name}.webp`,
  rootAsset = (name: string) => `${base}${name}`;
const skinPreviews=skinPreviewData as {name:string;art:string}[];
const skinArt=(id:string)=>base+"gimmy/skins/"+(skinPreviews.length?id.replace(/\.webp$/,".png"):id);

// Preserve all existing album card indices; append seven slots only when new art is imported.
const extraComingSoon=assetUpdate.bugs as {name:string;art:string}[];
const comingSoonArt=[...Array.from({length:24},(_,i)=>base+`gimmy/coming-soon/bug-${i}.webp`),...extraComingSoon.map(b=>base+b.art)];
const comingSoonCount=Math.max(49,comingSoonArt.length);
const comingSoonGroups=comingSoonCount>50?[...BUG_GROUPS,"Kebun Ajaib"]:BUG_GROUPS;
const comingSoonNames=[...Array(24).fill(""),...extraComingSoon.map(b=>b.name)] as string[];
const ROAD_BUG_KEYS:Record<WorldId,readonly string[]>=MAP_BUGS;
const ROAD_PREVIEW_IDS:Record<WorldId,readonly number[]>={"forest":[24,28,29,30,31,32,36,41,43,44,55,0,1,2,3,4],"village":[26,27,33,35,37,50,51,52,5,6,7,8,9],"rainforest":[25,34,38,40,47,49,53,54,10,11,12,13,14],"canopy":[42,45,46,48,15,16,17,18,19],"dream":[39,20,21,22,23]};
function roadBugCards(map:WorldId){return [...ROAD_BUG_KEYS[map].map(key=>({name:BUG_CARDS[bugKeys.indexOf(key as typeof bugKeys[number])]?.[0]??key,art:bugPreviewSrc(key),owned:bugCount(key)>0})),...ROAD_PREVIEW_IDS[map].filter(i=>i<comingSoonArt.length).map(i=>({name:comingSoonNames[i]||`Bug ${i+1}`,art:comingSoonArt[i]!,owned:(album()[i]??0)>=NEED}))];}
const HOME_BACKGROUNDS: Record<WorldId, string> = {
  forest: "Asset2_0000s_0000s_0004_Forest.webp",
  village: "Asset2_0000s_0000s_0000_Village.webp",
  canopy: "Asset2_0000s_0000s_0001_Tree-Canopy.webp",
  dream: "Asset2_0000s_0000s_0003_Dream.webp",
  rainforest: "Asset2_0000s_0000s_0002_Rainforest.webp",
};
const HOME_BEDS: Record<BedId, string> = {
  daun: "Asset2_0000s_0003_Leaf.webp",
  daun2: "gimmy/beds/leaf.png",
  ranting: "Asset2_0000s_0004_Twig.webp",
  goa: "Asset2_0000s_0001_Goa.webp",
  kasur: "Asset2_0000s_0002_Bed.webp",
  hamok: "gimmy/beds/hamok-scene.webp",
  bunga:"gimmy/beds/flower.png",kelapa:"gimmy/beds/coconut.png",jamur:"gimmy/beds/mushroom.png",pohon:"gimmy/beds/tree.png",
};
const BED_CARDS: Partial<Record<BedId, string>> = {
  daun: "gimmy/beds/leaf-old-icon.png",
  daun2: "gimmy/beds/leaf-icon.png",
  ranting: "gimmy/beds/twig-icon.png",
  goa: "gimmy/beds/cave-icon.webp",
  kasur: "gimmy/beds/wood-bed-icon.webp",
  hamok: "Asset2_0000s_0000s_0000_Hamok.webp",
  bunga:"gimmy/beds/flower-icon.png",kelapa:"gimmy/beds/coconut-icon.png",jamur:"gimmy/beds/mushroom-icon.png",pohon:"gimmy/beds/tree-icon.png",
};
const BUG_CARDS = [
  ["Belalang"],
  ["Ulat"],
  ["Semut"],
  ["Rayap"],
  ["Laba-laba"],
  ["Kumbang"],
  ["Ngengat"],
  ["Jangkrik"],
  ["Kecoa"],
  ["Kumbang Rusa"],
  ["Siput"],
  ["Lalat"],
  ["Belalang Sembah"],
  ["Nyamuk"],
  ["Walang Sangit"],
  ["Kunang-kunang"],
  ["Capung"],
  ["Tawon"],
  ["Lebah"],
  ["Kodok"],
  ["Tokek"],
] as const;
const SKIN_CARDS = [
  ["Merah", "Asset2_0000s_0002s_0009_Merah.webp"],
  ["Sakura", "Asset2_0000s_0002s_0008_Sakura.webp"],
  ["Biru Langit", "Asset2_0000s_0002s_0007_Biru-Langit.webp"],
  ["Petualang", "Asset2_0000s_0002s_0006_Petualang.webp"],
  ["Malam", "Asset2_0000s_0002s_0005_Malam.webp"],
  ["Kakek", "Asset2_0000s_0002s_0004_Kakek.webp"],
  ["Hijau", "Asset2_0000s_0002s_0003_Hijau.webp"],
  ["Kuning", "Asset2_0000s_0002s_0002_Kuning.webp"],
  ["Galaxy", "Asset2_0000s_0002s_0001_Galaxy.webp"],
  ["Nusantara", "Asset2_0000s_0002s_0000_Nusantara.webp"],
] as const;
const HOME_BED_FOREGROUNDS: Partial<Record<BedId, string>> = {
  daun: "Asset_0000s_0001_Foreground_Leaf.webp",
  daun2: "gimmy/beds/leaf-foreground.png",
  ranting: "Asset_0000s_0000_Foreground_Twig.webp",
  goa: "Asset_0000s_0002_Foreground_Goa.webp",
  kasur: "Asset_0000s_0003_Foreground__Bed.webp",
};
// Original PNG animation frames supplied by the artist. Load on demand so
// optional insect assets never block game startup.
const bugAnimations: Record<string, { sequence: number[]; fps: number }> = {
  ant: { sequence: [1,2,3,4,5], fps: 9 },
  termite: { sequence: [1,2,3,4,5,6], fps: 9 },
  mosquito: { sequence: [1,2,3,4], fps: 16 },
  gecko: { sequence: [1,2,3,4,5,6], fps: 7 },
  frog: { sequence: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], fps: 12 },
  grasshopper: { sequence: [1, 2, 3, 4, 5, 6], fps: 9 },
  cockroach: { sequence: [1, 2, 3, 4, 5, 6], fps: 14 },
  moth: { sequence: [1, 2, 3, 4, 5], fps: 12 },
  beetle: { sequence: [1, 2, 3], fps: 18 },
  cricket: { sequence: [1, 2, 3], fps: 16 },
  spider: { sequence: [1, 2, 3, 2], fps: 6 },
};
const animatedBugs = new Map<string, HTMLImageElement[]>();
const loadingBugs = new Set<string>();
const bugRetryAt = new Map<string, number>();
function loadBugFrame(type: string, frame: number, retry = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = base + "gimmy/bug-frames/" + type + "/" + frame + ".png";
    const timer = window.setTimeout(() => reject(new Error("Bug frame timeout: "+type+"/"+frame)), 8000);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); reject(new Error("Bug frame unavailable: "+type+"/"+frame)); };
    img.src = url + (retry ? "?retry=1" : "");
  });
}
function loadBugFrames(type: string) {
  const anim = bugAnimations[type];
  if (!anim || loadingBugs.has(type) || (animatedBugs.has(type) && !bugRetryAt.has(type)) || (bugRetryAt.get(type) ?? 0) > performance.now()) return;
  loadingBugs.add(type);
  const requests = new Map<number, Promise<HTMLImageElement | null>>();
  for (const frame of anim.sequence) if (!requests.has(frame)) requests.set(frame,
    loadBugFrame(type, frame).catch(() => loadBugFrame(type, frame, true)).catch(() => null));
  void Promise.all(anim.sequence.map(frame => requests.get(frame)!)).then(frames => {
    const valid = frames.filter((f): f is HTMLImageElement => f !== null);
    if (valid.length) {
      let previous = valid[0]!;
      animatedBugs.set(type, frames.map(f => { if(f) previous=f; return previous; }));
    }
    if (valid.length !== frames.length) {
      bugRetryAt.set(type, performance.now() + 5000);
      console.warn("Gimiy: partial bug animation, will retry", type);
    } else bugRetryAt.delete(type);
  }).finally(() => loadingBugs.delete(type));
}
function bugArt(type: string, animate = false) {
  if (type === "leaf") {
    const variant = 1 + Math.floor(Math.random() * 4);
    return `<img class="bug-art falling-leaf-art" src="${base}gimmy/leaf-variants/${variant}.webp" alt=""/>`;
  }
  if (type === "frog") {
    const active = animate && !progress.reduced;
    if (active) loadBugFrames(type);
    return `<img class="bug-art" src="${base}gimmy/bug-frames/frog/1.png" alt=""${active ? ' data-bug-animation="frog"' : ""}/>`;
  }
  const active = animate && !!bugAnimations[type] && !progress.reduced;
  if (active) {
    loadBugFrames(type);
    return `<img class="bug-art" src="${base}gimmy/bug-frames/${type}/1.png" alt="" data-bug-animation="${type}"/>`;
  }
  if (newCollectionKeys.has(type)) return `<img class="bug-art" src="${bugPreviewSrc(type)}" alt=""/>${type==="stinkbug"?stinkEffect():""}`;
  if (!BUG_ART.includes(type as (typeof BUG_ART)[number]))
    return icons[type as keyof typeof icons] ?? "";
  return `<img class="bug-art" src="${base}gimmy/bugs/${type}.webp" alt=""${active ? ` data-bug-animation="${type}"` : ""}/>`;
}
let progress = freshProgress(),
  storageOK = true;
try {
  if(new URLSearchParams(location.search).get("fresh")==="1"){for(const key of Object.keys(localStorage))if(/^(gimiy[-.]|gimmy[-.])/.test(key))localStorage.removeItem(key);localStorage.setItem(SAVE_KEY,JSON.stringify(freshProgress()));const url=new URL(location.href);url.searchParams.delete("fresh");history.replaceState(null,"",url);}
  progress = loadProgress(localStorage);
  if(localStorage.getItem("gimiy-starter-v1")!=="done"){const skin="Asset2_0000s_0002s_0009_Merah.webp";const owned=progress.ownedSkins??=[];if(!owned.includes(skin))owned.push(skin);progress.selectedSkin??=skin;const beds=progress.ownedBeds??=[];if(!beds.includes("daun"))beds.push("daun");for(const k of ["moth","cricket"] as const)progress.bugs[k]=Math.max(1,progress.bugs[k]);const extra=progress.extraBugs??={};for(const k of ["ant","spider"])extra[k]=Math.max(1,extra[k]??0);const accessories=progress.ownedAccessories??=[];for(const slot of ["hat","blanket","pillow","outfit"]) {const id="preview-"+slot+"-0000";if(!accessories.includes(id))accessories.push(id);}localStorage.setItem(SAVE_KEY,JSON.stringify(progress));localStorage.setItem("gimiy-starter-v1","done");}
} catch {
  storageOK = false;
}
function save() {
  syncAwards(progress);
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    if (storageOK) {
      storageOK = false;
      toast(
        "Penyimpanan tidak tersedia. Poin hanya tersimpan selama halaman terbuka.",
      );
    }
  }
}
type State = "home" | "ready" | "playing" | "paused" | "waking" | "result";
type Disturbance = "mosquito" | "gecko" | "stinkbug" | "bee" | "wasp" | "fly" | "dragonfly" | "firefly" | "snail" | "mantis" | "stag" | "leaf" | "frog" | "spider" | "ant" | "grasshopper" | "termite" | "caterpillar";
type Kind = Bug | Disturbance;
function isDisturbance(type: Kind): type is Disturbance {
  return !["moth","cricket","beetle","cockroach"].includes(type);
}
interface Entity {
  id: number;
  type: Kind;
  x: number;
  y: number;
  startX: number;
  startY: number;
  born: number;
  due: number;
  max: number;
  el: HTMLButtonElement;
  used: boolean;
  armor?: number;
}
let state: State = "home",
  selected = levelFor(progress.xp),
  runId = "",
  run = new CountdownRun(selected, bank, true),
  director = new ObstacleDirector(selected, Math.random, true),
  camera = new CameraDirector();
let scene: GimmyScene | undefined,
  ready = false,
  idle = 0,
  wakeTime = 0,
  readyTime = 0,
  last = performance.now(),
  frame = 0,
  serial = 0;
let hitTimes: number[] = [];
let activeChallenge:Challenge|undefined,challengeFeeds=0,repelReady=0;
const predatorMeals=new WeakMap<Entity,number>();
function clearedChallenges():string[]{try{const x=JSON.parse(localStorage.getItem("gimiy-challenge-clears")??"[]");return Array.isArray(x)?x.filter(v=>typeof v==="string"):[];}catch{return [];}}
let combo = 0, lastFeedAt = -100, calmCooldown = 0, feverUntil = 0;
let lastKinds: string[] = [];
let noise = 0;
let caught = 0, cleared = 0, bestCombo = 0, score = 0;
let aidStock: Record<Aid, number> = {nectar:1,fan:1,shield:1};
let sessionCoins=0;
let loadoutRemaining:Record<Aid,number>={nectar:1,fan:1,shield:1};
function accessoriesOwned(){return progress.ownedAccessories??=[];}
function equipped(){return progress.equippedAccessories??={};}
function currentBedLevel(id:BedId){return bedLevel(progress.bedLevels?.[id]);}
function ownedBugLevels(){return Object.fromEntries(bugKeys.filter(k=>categoryOf(k)&&bugCount(k)>0).map(k=>[k,masteryFor(k).level])) as Partial<Record<BugKey,number>>;}
function sleepStats(){const selected=progress.selectedBed??"daun",owned=bedsOwned().includes(selected),bed=owned?selected:"daun";return equipmentStats(bed,owned?currentBedLevel(bed):1,progress.selectedMap??"forest",accessoriesOwned(),equipped());}
function healSleep(amount:number){run.change(amount*sleepStats().heal);}
function loadout(){return progress.aidLoadout??={nectar:1,fan:1,shield:1};}
const bugKeys=["grasshopper","caterpillar","ant","termite","spider","beetle","moth","cricket","cockroach","stag","snail","fly","mantis","mosquito","stinkbug","firefly","dragonfly","wasp","bee","frog","gecko"] as const;
function bugCount(key:string){return Math.max(0,key in progress.bugs ? progress.bugs[key as Bug] : (progress.extraBugs?.[key]??0));}
let runLoot:Record<string,number>={};
const newRunBugs=new Set<string>();
function recordBug(key:Kind,amount=1,gameplay=true){if(!(bugKeys as readonly string[]).includes(key))return;if(gameplay&&categoryOf(key)&&bugCount(key)===0)newRunBugs.add(key);if(key in progress.bugs){progress.bugs[key as Bug]+=amount;}else{const extra=progress.extraBugs??={};extra[key]=(extra[key]??0)+amount;}if(gameplay){runLoot[key]=(runLoot[key]??0)+amount;const counts=progress.missionBugCounts??={};counts[key]=(counts[key]??0)+amount;}}
function masteryFor(key:string){return bugMastery(bugCount(key),progress.bugLevels?.[key]??1);}
function totalBugLevel(){return bugKeys.reduce((sum,key)=>sum+(categoryOf(key)&&bugCount(key)>0?masteryFor(key).level:0),0);}
function bedPower(kind:string){
  lastKinds.push(kind);
  const r=recipe(lastKinds.slice(-3));
  if(r){lastKinds=[];healSleep(r.heal);earnCoins(r.coins);banner(`${r.name} +${r.coins} koin`,40);}
  else lastKinds=lastKinds.slice(-2);

}
function rewardBug(key:Kind,baseCoins:number,baseScore:number,extraCoins=0){
  if(practice.active)return 0;
  const isBug=(bugKeys as readonly string[]).includes(key);
  const fever=run.seconds<feverUntil;
  if(fever)extraCoins+=baseCoins;
  hitFx(isBug?`+${baseCoins+extraCoins} koin`:"Aman!",combo,fever,!!progress.reduced);
  if(!isBug){addScore(baseScore);earnCoins(baseCoins+extraCoins);return 0;}
  recordBug(key);
  extraCoins+=stageOf(masteryFor(key).level)-1;
  const m=masteryFor(key);
  const pay=masteryCoins(baseCoins,m.level,progress.masteryCoinRemainder??0);
  progress.masteryCoinRemainder=pay.remainder;
  addScore(Math.round(baseScore*(1+m.scorePercent/100)));
  if(m.sleep>0)healSleep(m.sleep);
  earnCoins(pay.coins+extraCoins);
  return m.sleep;
}
const masteryMilestones=[{level:20,label:"Small Chest"},{level:40,label:"Gold Chest"},{level:60,label:"12 Hammer"},{level:80,label:"Galaxy Skin"},{level:90,label:"Nusantara Skin"}];
function claimMastery(level:number){
  const claims=progress.masteryClaims??=[];
  if(state!=="home"||claims.includes(level)||totalBugLevel()<level||!masteryMilestones.some(m=>m.level===level))return;
  claims.push(level);
  if(level===20||level===40){const index=level===20?0:2;grantChest(index);save();refreshWallet(false);revealChest(index,()=>book());return;}
  if(level===60){progress.hammers=(progress.hammers??0)+12;}
  const newSkin=level===80||level===90?SKIN_CARDS[level===80?8:9]:undefined;const skinFirst=!!newSkin&&!skinsOwned().includes(newSkin[1]);if(newSkin&&skinFirst)skinsOwned().push(newSkin[1]);
  save();refreshWallet();book();if(newSkin&&skinFirst)rewardPopup("NEW SKIN UNLOCKED!",`<img src="${skinArt(newSkin[1])}" alt=""/>`,newSkin[0]);else toast("Collection milestone claimed!");
}
function missionValue(m:Mission){return m.metric==="coins"?progress.lifetimeCoins??0:m.metric==="cleared"?progress.totalCleared??0:progress.missionBugCounts?.[m.metric]??0;}
let missionTab:"daily"|"seasonal"="daily";
const missionNotified=new Set<string>();
function missionNotice(title:string){const n=document.createElement("div");n.className="mission-notice";n.textContent="MISSION COMPLETE · "+title;document.body.append(n);setTimeout(()=>n.remove(),3200);}
function missionPeriod(tab:"daily"|"seasonal"){const d=new Date();if(tab==="daily"){d.setHours(24,0,0,0);}else{d.setMonth(d.getMonth()+1,1);d.setHours(0,0,0,0);}return d;}
function missionClock(){const secs=Math.max(0,Math.floor((missionPeriod(missionTab).getTime()-Date.now())/1000));return [Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(n=>String(n).padStart(2,"0")).join(":");}
function missionBatch(tab:"daily"|"seasonal"):Mission[]{const d=new Date();const stamp=tab==="daily"?[d.getFullYear(),d.getMonth()+1,d.getDate()].join("-"):[d.getFullYear(),d.getMonth()+1].join("-");const mul=tab==="daily"?1:8;return [{id:tab+"-"+stamp+"-coins",metric:"coins",goal:150*mul,title:"Collect "+150*mul+" coins",coins:100*mul,gems:2},{id:tab+"-"+stamp+"-clear",metric:"cleared",goal:15*mul,title:"Clear "+15*mul+" disturbances",coins:150*mul,gems:0},{id:tab+"-"+stamp+"-ant",metric:"ant",goal:10*mul,title:"Clear "+10*mul+" ants",coins:75*mul,gems:1}];}
function missionBaseline(m:Mission){const key="gimiy-mission-baselines";try{const all=JSON.parse(localStorage.getItem(key)||"{}");if(all[m.id]===undefined){all[m.id]=missionValue(m);localStorage.setItem(key,JSON.stringify(all));}return Math.max(0,missionValue(m)-all[m.id]);}catch{return 0;}}
function chainClaimed(){try{return JSON.parse(localStorage.getItem("gimiy-mission-chain")||"[]") as number[];}catch{return [] as number[];}}
function openMissionPanel(){if(state!=="home")return;const claims=progress.missionClaims??=[];const completed=claims.length;const rewards=[[15,"Avatar"],[40,"Character Skin"],[85,"Legendary Chest"]] as const;
const batch=[...missionBatch("daily"),...missionBatch("seasonal")];const chain=chainClaimed();
// Skin IDs retain their historic strings for compatibility with saved ownership/equipment.
const rewardArt=(n:number)=>n===15?profileAvatarSrc(SKIN_CARDS.length-1):n===40?skinArt(SKIN_CARDS[8][1]):base+"gimmy/custom-ui/chest-legendary.png";
const section=(seasonal:boolean)=>`<h3>${seasonal?"SEASONAL MISSION":"DAILY MISSION"}</h3>${batch.map((m,i)=>{if((i>=3)!==seasonal)return "";const n=Math.min(m.goal,missionBaseline(m));const got=claims.includes(m.id);return `<div class="mission-panel-row"><div class="mission-row-copy"><b>${m.title}</b><div class="mastery-track labeled-track ${got?"claimed":n>=m.goal?"ready":""}"><i style="width:${n/m.goal*100}%"></i><em>${n} / ${m.goal}</em></div><small>🪙 ${m.coins} + ${i%3===1?"🎁 "+(seasonal?"Gold":"Small")+" Chest":"💎 "+m.gems}</small></div><button class="primary" data-period-mission="${i}" ${got||n<m.goal?"disabled":""}>${got?"CLAIMED":"CLAIM"}</button></div>`;}).join("")}</section>`;
dialog("MISSIONS",`<h3>MISSION CHAIN · ${completed}/85</h3><div class="mission-chain-track"><i style="width:${Math.min(100,completed/85*100)}%"></i>${rewards.map(([n,label])=>`<button style="left:${Math.min(94,n/85*100)}%" data-chain="${n}" title="${label} · ${n} missions" aria-label="${label} · ${n} missions" ${completed<n||chain.includes(n)?"disabled":""}><img src="${rewardArt(n)}" alt="${label}"/></button>`).join("")}</div>${section(false)}${section(true)}<p style="text-align:center">DAILY RESET IN · <b id="mission-clock">${missionClock()}</b></p>`);
modal.querySelectorAll<HTMLButtonElement>("[data-period-mission]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.periodMission),m=batch[i];if(!m||claims.includes(m.id)||missionBaseline(m)<m.goal)return;(progress.missionClaims??=[]).push(m.id);progress.coins=(progress.coins??0)+m.coins;progress.gems=(progress.gems??0)+m.gems;if(i%3===1)grantChest(i>=3?2:0);save();refreshWallet();openMissionPanel();});
modal.querySelectorAll<HTMLButtonElement>("[data-chain]").forEach(b=>b.onclick=()=>{const n=Number(b.dataset.chain),claimed=chainClaimed();if(completed<n||claimed.includes(n))return;if(n===15)progress.playerAvatar=SKIN_CARDS.length-1;const skinFirst=n===40&&!skinsOwned().includes(SKIN_CARDS[8][1]);if(skinFirst)skinsOwned().push(SKIN_CARDS[8][1]);if(n===85)grantChest(3);claimed.push(n);localStorage.setItem("gimiy-mission-chain",JSON.stringify(claimed));save();refreshWallet();openMissionPanel();if(skinFirst)rewardPopup("NEW SKIN UNLOCKED!",`<img src="${skinArt(SKIN_CARDS[8][1])}" alt=""/>`,SKIN_CARDS[8][0]);if(n===85)revealChest(3,openMissionPanel);});
}
function checkMissionNotices(){for(const m of activeMissions(progress.missionClaims??[])){if(!m||missionNotified.has(m.id))continue;const n=missionValue(m)-(m.legacy?0:progress.missionStarts?.[m.id]??missionValue(m));if(n>=m.goal){missionNotified.add(m.id);missionNotice(m.title);}}for(const tab of ["daily","seasonal"] as const)for(const m of missionBatch(tab)){if(!(progress.missionClaims??[]).includes(m.id)&&!missionNotified.has(m.id)&&missionBaseline(m)>=m.goal){missionNotified.add(m.id);missionNotice(m.title);}}}
function renderMissions(){
  const panel=$("#mission-list"),claimed=progress.missionClaims??=[],starts=progress.missionStarts??={};
  const active=activeMissions(claimed);let changed=false;
  for(const m of active)if(m&&!m.legacy&&starts[m.id]===undefined){starts[m.id]=missionValue(m);changed=true;}
  if(changed)save();
  const value=(m:Mission)=>Math.max(0,missionValue(m)-(m.legacy?0:starts[m.id]??0));
  panel.innerHTML=active.map(m=>{if(!m)return '<div class="mission-row"><b>✓ All missions complete</b></div>';const n=Math.min(m.goal,value(m));return `<div class="mission-row"><div class="mission-copy"><b>${m.title}</b><div class="mastery-track labeled-track ${n>=m.goal?"ready":""}"><i style="width:${n/m.goal*100}%"></i><em>${n}/${m.goal}</em></div></div><button data-mission="${m.id}" ${n<m.goal?"disabled":""}>${m.coins?"🪙 "+m.coins:"💎 "+m.gems}${n>=m.goal?" · Claim":""}</button></div>`;}).join("");
  paintCurrency(panel);
  panel.querySelectorAll<HTMLButtonElement>("[data-mission]").forEach(b=>b.onclick=()=>{if(state!=="home")return;const m=active.find(x=>x?.id===b.dataset.mission);if(!m||claimed.includes(m.id)||value(m)<m.goal)return;claimed.push(m.id);delete starts[m.id];progress.coins=(progress.coins??0)+m.coins;progress.gems=(progress.gems??0)+m.gems;save();refreshWallet();renderMissions();toast("Mission complete! Misi baru tersedia.");});
}

const aidPrices: Record<Aid,number> = {nectar:50,fan:75,shield:100};
const bedPrices: Record<BedId,number>={daun:1,daun2:12,ranting:3,goa:5,kasur:8,hamok:12,bunga:14,kelapa:16,jamur:18,pohon:20};
const skinPrices=[10,15,15,20,25,25,15,15,40,50];
type ChestBug={key:Kind;name:string;icon:string;count:number};
const chestOffers:{name:string;art:string;price:number;coins:number;stock:number;bugs:ChestBug[]}[]=[
{name:"Small Chest",art:"chest-small",price:5,coins:150,stock:1,bugs:[{key:"cockroach",name:"Kecoak",icon:"🪳",count:10}]},
{name:"Big Chest",art:"chest-big",price:10,coins:350,stock:2,bugs:[{key:"moth",name:"Ngengat",icon:"🦋",count:10},{key:"beetle",name:"Kumbang",icon:"🪲",count:10}]},
{name:"Gold Chest",art:"chest-gold",price:15,coins:600,stock:3,bugs:[{key:"moth",name:"Ngengat",icon:"🦋",count:15},{key:"beetle",name:"Kumbang",icon:"🪲",count:15}]},
{name:"Legendary Chest",art:"chest-legendary",price:30,coins:1500,stock:6,bugs:[{key:"spider",name:"Laba-laba",icon:"🕷️",count:25},{key:"ant",name:"Semut",icon:"🐜",count:25},{key:"cricket",name:"Jangkrik",icon:"🦗",count:25}]}
];
function grantChest(index:number){
 const c=chestOffers[index];progress.coins=(progress.coins??0)+c.coins;
 for(const k of Object.keys(aids) as Aid[])ownedAids()[k]+=c.stock;
 for(const b of c.bugs)recordBug(b.key,b.count,false);
}
type RevealItem={icon:string;name:string;count:number;owned?:number;key?:string};
function animateOwned(el:Element|null,from:number,to:number){if(!el)return;if(progress.reduced){el.textContent=String(to);return;}const start=performance.now();el.textContent=String(from);el.animate([{transform:"translateY(8px)",opacity:0.5},{transform:"translateY(0)",opacity:1}],{duration:550});function step(now:number){const t=Math.min(1,(now-start)/550);el!.textContent=String(Math.round(from+(to-from)*t));if(t<1&&el!.isConnected)requestAnimationFrame(step);}requestAnimationFrame(step);}
function rewardPopup(title:string,art:string,detail:string,back?:()=>void){
 const p=document.createElement("dialog");p.className="bug-upgrade-popup reward-celebration";document.body.append(p);
 p.innerHTML=`<h2>${title}</h2><div class="reward-hero">${art}</div><p>${detail}</p><button class="continue-text">CLICK TO CONTINUE</button>`;
 paintCurrency(p);
 if(progress.reduced)p.classList.add("no-motion");
 p.querySelector("button")!.onclick=()=>p.close();
 p.addEventListener("close",()=>{p.remove();back?.();},{once:true});p.showModal();celebrate(p,p.querySelector(".reward-hero"),!!progress.reduced);
}
function revealRoadBugs(items:RevealItem[],title="BUGS UNLOCKED!",back?:()=>void){
 if(!items.length){rewardPopup("ALREADY OWNED",uiIcon("bugs"),"Semua kartu sudah dimiliki.");return;}
 const p=document.createElement("dialog");p.className="bug-upgrade-popup reward-celebration road-reveal";document.body.append(p);
 p.innerHTML='<h2>'+title+'</h2><div class="road-reveal-content"></div><button class="continue-text">CLICK TO CONTINUE</button>';
 const content=p.querySelector(".road-reveal-content")!;let cursor=0;
 const next=()=>{if(cursor>items.length){p.close();return;}if(cursor===items.length){if(items.length===1){p.close();return;}content.innerHTML='<div class="kx-summary">'+items.map(x=>dropCard(x.icon,"x1",rarityOf(x))).join("")+'</div>';cursor++;return;}const item=items[cursor++];content.innerHTML='<div class="kx-drop">'+dropCard(item.icon,"x1",rarityOf(item))+'<b>'+item.name+'</b><small>'+cursor+'/'+items.length+'</small></div>';celebrate(p,content.querySelector(".kx-card"),!!progress.reduced);};
 p.querySelector("button")!.onclick=next;p.addEventListener("close",()=>{p.remove();back?.();},{once:true});p.showModal();next();
}
function rarityOf(item:{key?:string}){const i=(bugKeys as readonly string[]).indexOf(item.key??"");return i<0?"gold":["common","rare","epic"][Math.min(2,Math.floor(i*3/bugKeys.length))]!;}
function revealChest(index:number,back:()=>void){
 const c=chestOffers[index];warmChest(c.art);const items:RevealItem[]=[{icon:uiIcon("coin"),name:"Coin",count:c.coins},...(Object.keys(aids) as Aid[]).map(k=>({icon:aids[k].icon,name:aids[k].label,count:c.stock,owned:ownedAids()[k]})),...c.bugs.map(b=>({...b,icon:`<img src="${bugPreviewSrc(b.key)}" alt=""/>`,owned:bugCount(b.key)}))];
 modal.classList.remove("collection-dialog");
 dialog(c.name,`<div class="chest-reveal custom-chest tier-${index}"><button id="chest-toggle" class="chest-art-stage" aria-label="Click to open"><span class="chest-aura"></span><img class="chest-closed-art" src="${uiSrc(c.art)}" alt="${c.name}"/><img class="chest-open-art" src="${uiSrc(c.art+"-open")}" alt="Opened ${c.name}"/></button><div id="chest-reward-content"></div><button class="primary" id="chest-next">CLICK TO OPEN</button></div>`);
 const reveal=$(".custom-chest"),stage=$<HTMLButtonElement>("#chest-toggle"),next=$<HTMLButtonElement>("#chest-next"),content=$("#chest-reward-content");
 const reduced=progress.reduced||matchMedia("(prefers-reduced-motion: reduce)").matches;
 let phase=0,cursor=0;
 const showItem=()=>{stage.hidden=true;stage.style.display="none";if(cursor>=items.length){phase=3;content.innerHTML=`<h3>SEMUA HADIAH</h3><div class="kx-summary">${items.map(x=>dropCard(x.icon,`×${x.count}`,rarityOf(x))).join("")}</div>`;next.textContent="CLICK TO CONTINUE";next.classList.remove("primary");next.classList.add("continue-text");return;}phase=2;const item=items[cursor++];const total=item.owned??(item.name==="Coin"?progress.coins??0:item.count);
 const goal=item.key?masteryFor(item.key).next:null;
 content.innerHTML=`<div class="kx-drop">${dropCard(item.icon,`×${item.count}`,rarityOf(item))}<div class="kx-bank"><strong>${item.name} +${item.count}</strong><span class="kx-meter"><i></i><b></b></span></div><small>${cursor}/${items.length}</small></div>`;
 countUp(content,Math.max(0,total-item.count),total,goal,reduced);celebrate(modal,content.querySelector(".kx-card"),reduced);next.textContent="CLICK TO CONTINUE";next.classList.remove("primary");next.classList.add("continue-text");};
 const begin=()=>{if(phase!==0)return;phase=1;next.disabled=true;reveal.classList.add("is-opening");const complete=()=>{if(!reveal.isConnected||!modal.open)return;reveal.classList.remove("is-opening");reveal.classList.add("is-open");if(reduced)reveal.classList.add("no-motion");window.setTimeout(()=>{if(!reveal.isConnected||!modal.open)return;showItem();next.disabled=false;},reduced?0:430);};window.setTimeout(complete,reduced?0:820);};
 stage.onclick=begin;next.onclick=()=>{if(phase===0)begin();else if(phase===2)showItem();else if(phase===3)back();};
}

const coinOffers=[{gems:5,coins:250,art:250},{gems:15,coins:800,art:800},{gems:30,coins:1800,art:1800},{gems:60,coins:4000,art:1800},{gems:120,coins:8500,art:1800},{gems:250,coins:20000,art:1800}];
const gemPacks=[{gems:20,price:"Rp15.000"},{gems:50,price:"Rp35.000"},{gems:110,price:"Rp70.000"},{gems:240,price:"Rp140.000"},{gems:500,price:"Rp280.000"},{gems:1100,price:"Rp550.000"}];
function bedsOwned(){const owned=progress.ownedBeds??=[];if(!owned.includes("daun"))owned.unshift("daun");return owned;}
function skinsOwned(){return progress.ownedSkins??=[];}
function spendGems(n:number){if((progress.gems??0)<n)return false;progress.gems=(progress.gems??0)-n;return true;}
function grantGems(id:string,n:number){const claims=progress.gemClaims??=[];if(claims.includes(id))return;claims.push(id);progress.gems=(progress.gems??0)+n;save();refreshWallet();}

function ownedAids(){return progress.powerUps ??= {nectar:0,fan:0,shield:0};}
const walletKeys:Currency[]=["coin","gem","hammer"];
function walletAmounts():Record<Currency,number>{return {coin:progress.coins??0,gem:progress.gems??0,hammer:progress.hammers??0};}
let displayedWallet=walletAmounts();
function freeNightTickets(){const d=new Date(),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");try{const raw=JSON.parse(localStorage.getItem("gimiy-night-tickets")||"null");return raw?.day===day?Math.max(0,Math.min(5,Number(raw.left)||0)):5;}catch{return 5;}}
function nightTickets(){return freeNightTickets()+extraTickets();}
function spendNightTicket(){const left=freeNightTickets();if(!left)return useExtraTicket();const d=new Date(),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");try{localStorage.setItem("gimiy-night-tickets",JSON.stringify({day,left:left-1}));}catch{return false;}return true;}
function walletMarkup(inDialog=false){const values=walletAmounts();return walletKeys.map(k=>`<span class="wallet-token" data-wallet-target="${k}"${inDialog?' data-dialog-wallet=""':""}>${uiIcon(k)}<strong ${inDialog?`data-wallet-value="${k}"`:`id="${k}-balance"`}>${values[k].toLocaleString("en-US")}</strong>${k==="hammer"?"":`<button type="button" class="wallet-plus" data-wallet-shop="${k==="coin"?"coins":"gems"}" aria-label="Get more ${k}">+</button>`}</span>`).join("")+`<span class="wallet-token" title="Night Adventure tickets">🎟️ <strong data-night-tickets>${nightTickets()}</strong></span>`;}
function updateMenuDots(){if(state!=="home")return;const coins=progress.coins??0,hammers=progress.hammers??0;const up=bugKeys.some(k=>categoryOf(k)&&bugCount(k)>0&&masteryFor(k).canUpgrade)||bedsOwned().some(id=>{const lv=currentBedLevel(id);return BED_COSTS[lv]!==undefined&&coins>=BED_COSTS[lv]!&&hammers>=(HAMMER_COSTS[lv]??Infinity);})||masteryMilestones.some(m=>totalBugLevel()>=m.level&&!(progress.masteryClaims??[]).includes(m.level));const claims=progress.missionClaims??[];const missions=[...missionBatch("daily"),...missionBatch("seasonal")].some(m=>!claims.includes(m.id)&&missionBaseline(m)>=m.goal)||[15,40,85].some(n=>claims.length>=n&&!chainClaimed().includes(n));const awards=activeAwards(progress).some(a=>awardValue(progress,a.metric)>=a.goal&&!(progress.achievementClaims??[]).includes(a.id))||MILESTONES.some(n=>milestoneAvailable(clearedChallenges(),challengeMilestoneClaims(),n));for(const [id,on] of [["inventory-open",up],["map-select",roadClaimReady()],["level-choice",roadClaimReady()],["mission-open",missions],["achievement-open",awards],["shop-open",dailyClaimReady()],["daily-gift-open",dailyClaimReady()]] as const)document.getElementById(id)?.classList.toggle("menu-alert",on);}
function refreshWallet(animate=true){
 document.querySelectorAll("[data-night-tickets]").forEach(el=>el.textContent=String(nightTickets()));
 updateProfileSummary();const next=walletAmounts(),previous=displayedWallet;displayedWallet=next;
 for(const key of walletKeys){
  $(`#${key}-balance`).textContent=next[key].toLocaleString("en-US");
  document.querySelectorAll<HTMLElement>(`[data-wallet-value="${key}"]`).forEach(el=>el.textContent=next[key].toLocaleString("en-US"));
  const gain=next[key]-previous[key];if(animate&&gain>0&&state==="home")requestAnimationFrame(()=>flyReward(key,gain,progress.reduced));
 }
 $("#session-coins").textContent="+"+sessionCoins+" Coin";
 updateMenuDots();
}
function earnCoins(amount:number){progress.lifetimeCoins=(progress.lifetimeCoins??0)+amount;progress.coins=(progress.coins??0)+amount;sessionCoins+=amount;save();refreshWallet();}
type ShopTab="items"|"chests"|"coins"|"gems";
document.addEventListener("click",e=>{const button=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-wallet-shop]");if(button&&state==="home"){e.preventDefault();openShop(button.dataset.walletShop as ShopTab);}});
function openShop(tab:ShopTab="items"){
  if(state!=="home")return;
  const previous=modal.open?modal.querySelector(".kx-shop")?.scrollTop??0:0;
  const sec:Record<string,string>={};
  sec.items=(Object.keys(aids) as Aid[]).map(kind=>`<div class="shop-item"><span class="shop-icon">${aids[kind].icon}<span class="asset-count">x1</span></span><div><b>${aids[kind].label}</b><small>${aids[kind].description}</small><small>Owned: <b data-owned-aid="${kind}">${ownedAids()[kind]}</b></small></div><button data-buy-aid="${kind}" ${(progress.coins??0)<aidPrices[kind]?"disabled":""}>🪙 ${aidPrices[kind]}</button></div>`).join("");
  sec.chests=chestOffers.slice(0,3).map((c,i)=>`<div class="shop-item chest-shop-item"><span class="shop-icon chest-icon"><img loading="lazy" decoding="async" src="${uiSrc(c.art)}" alt="${c.name}"/><span class="asset-count">x1</span></span><div><b>${c.name}</b><small>Guaranteed: ${c.coins} Coin + ${c.stock} of each power-up · ${c.bugs.map(b=>b.count+" "+b.name).join(" + ")}</small></div><button data-chest="${i}" ${(progress.gems??0)<c.price?"disabled":""}>${uiIcon("gem")} ${c.price} · OPEN</button></div>`).join("");
  sec.coins=coinOffers.map((c,i)=>`<div class="shop-item currency-pack"><span class="shop-icon pack-art"><img src="${uiSrc(`coins-${c.art}`)}" alt="" loading="lazy" decoding="async"/><span class="asset-count">x${c.coins}</span></span><div><b>${c.coins} Coins</b><small>Fixed exchange</small></div><button data-exchange="${i}" ${(progress.gems??0)<c.gems?"disabled":""}>💎 ${c.gems}</button></div>`).join("");
  sec.gems='<p class="store-note">Prototype price display only. No payments or real-money purchases enabled. Earn gems through achievements.</p>'+gemPacks.map((c,i)=>`<div class="shop-item currency-pack"><span class="shop-icon pack-art"><img src="${uiSrc(`gems-${i+1}`)}" alt="" loading="lazy" decoding="async"/><span class="asset-count">x${c.gems}</span></span><div><b>${c.gems} Gems</b><small>Concept pack · not for sale</small></div><button disabled>${c.price}</button></div>`).join("");
  const catalog:Catalog={
    bugs:bugKeys.map((id,i)=>({id,name:BUG_CARDS[i]![0],art:bugPreviewSrc(id)})),
    beds:BEDS.filter(b=>b.id!=="hamok"&&b.id!=="daun").map(b=>({id:b.id,name:b.name,art:rootAsset(BED_CARDS[b.id]??BED_CARDS.daun!),owned:bedsOwned().includes(b.id),price:Math.max(5,bedPrices[b.id])})),
  };
  const body=dailyHtml(catalog)+([["items","Item","green"],["chests","Chest","pink"],["coins","Coin","gold"],["gems","Gem","blue"]] as const).map(([k,label,tone])=>`<section class="kx-box kx-${tone}-box" data-section="${k}"><h3>${label}</h3><div class="shop-items">${sec[k]}</div></section>`).join("")+ticketHtml();
  dialog("GIMIY STORE", `<div class="shop-wallet">🪙 <strong>${progress.coins??0}</strong>　💎 <strong>${progress.gems??0}</strong></div><div class="kx-shop">${body}</div><button id="shop-back" class="secondary">MAIN MENU</button>`);
  if(previous)modal.querySelector(".kx-shop")!.scrollTop=previous;else if(tab!=="items")modal.querySelector(`[data-section="${tab}"]`)?.scrollIntoView({block:"nearest"});
  modal.querySelectorAll<HTMLButtonElement>("[data-buy-aid]").forEach(b=>b.onclick=()=>{const kind=b.dataset.buyAid as Aid;const price=aidPrices[kind];if((progress.coins??0)<price)return;progress.coins=(progress.coins??0)-price;ownedAids()[kind]++;save();refreshWallet();openShop(tab);rewardPopup("POWER-UP ACQUIRED",dropCard(aids[kind].icon,"x1","rare"),`${aids[kind].label} +1 · Owned: <b class="owned-count">${ownedAids()[kind]}</b>`);animateOwned(document.querySelector(`[data-owned-aid="${kind}"]`),ownedAids()[kind]-1,ownedAids()[kind]);animateOwned(document.querySelector(".reward-celebration[open] .owned-count"),ownedAids()[kind]-1,ownedAids()[kind]);});
  modal.querySelectorAll<HTMLButtonElement>("[data-exchange]").forEach(b=>b.onclick=()=>{const c=coinOffers[Number(b.dataset.exchange)];if(!c||!spendGems(c.gems))return;progress.coins=(progress.coins??0)+c.coins;save();refreshWallet();openShop(tab);rewardPopup("COINS ACQUIRED",dropCard(uiIcon("coin"),"x"+c.coins,"gold"),"+"+c.coins+" Coins");});
  modal.querySelectorAll<HTMLButtonElement>("[data-chest]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.chest),c=chestOffers[i];if(!c||!spendGems(c.price))return;grantChest(i);save();refreshWallet(false);revealChest(i,()=>openShop("chests"));});
  bindDaily(modal,catalog,{
    pay:(cur,price)=>{if(cur==="gem")return spendGems(price);if((progress.coins??0)<price)return false;progress.coins=(progress.coins??0)-price;return true;},
    canGive:d=>d.kind==="coin"||(d.kind==="bug"?(bugKeys as readonly string[]).includes(d.id):catalog.beds.some(b=>b.id===d.id)&&!bedsOwned().includes(d.id as BedId)),
    give:d=>{
      const firstBug=d.kind==="bug"&&bugCount(d.id)===0;
      if(d.kind==="coin"){progress.coins=(progress.coins??0)+d.amount;progress.lifetimeCoins=(progress.lifetimeCoins??0)+d.amount;}
      else if(d.kind==="bug")recordBug(d.id as Kind,d.amount,false);
      else {bedsOwned().push(d.id as BedId);(progress.bedLevels??={})[d.id as BedId]=1;}
      save();
      const art=dropCard(d.kind==="coin"?uiIcon("coin"):`<img src="${d.art}" alt=""/>`,"x"+d.amount,d.kind==="bug"?rarityOf({key:d.id}):"gold");
      setTimeout(()=>rewardPopup(d.kind==="bed"?"NEW BED UNLOCKED!":firstBug?"NEW BUG UNLOCKED!":"DIDAPAT!",art,d.kind==="bed"?`${d.name} · Unlocked`:`+${d.amount} ${d.name}`),0);
    }
  },()=>{save();refreshWallet();openShop(tab);});
  $("#shop-back").onclick=()=>modal.close();
}
let nextLightning = Infinity;
function multiplier(){ return Math.min(10, 1 + Math.floor(run.seconds / 60)); }
function addScore(value:number){ score += value * multiplier(); }
function renderAidSlot(){
  document.querySelectorAll<HTMLButtonElement>("[data-use-aid]").forEach(button=>{
    const kind=button.dataset.useAid as Aid;
    const count=Math.min(loadoutRemaining[kind],aidStock[kind]+ownedAids()[kind]);
    button.disabled=count===0;
    button.innerHTML=`<span aria-hidden="true">${aids[kind].icon}</span><b>${aids[kind].label}</b><small>×${count}</small>`;
  });
}
type Weather = "clear" | "rain" | "wind" | "thunder" | "heat" | "cold";
type Aid = "nectar" | "fan" | "shield";
let weather: Weather = "clear", weatherUntil = 0, nextWeather = 22;
let shieldUntil = 0;
const aids: Record<Aid, { label: string; icon: string; description: string }> = {
  nectar: {label:"Dream Fruit",icon:uiIcon("dream-fruit"),description:"+18 Sleep"},
  fan: {label:"Leaf Fan",icon:uiIcon("leaf-fan"),description:"Usir semua gangguan"},
  shield: {label:"Silent Bubble",icon:uiIcon("bubble"),description:"Lindungi dari gangguan 8 detik"},
};
function resetEvents() {
  weather = "clear"; weatherUntil = 0; nextWeather = 22*MAP_TRAITS[progress.selectedMap??"forest"].weatherInterval;
  shieldUntil = 0; aidStock = {nectar:1,fan:1,shield:1}; loadoutRemaining={nectar:loadout().nectar??1,fan:loadout().fan??1,shield:loadout().shield??1}; nextLightning = Infinity;
  renderAidSlot();
  $("#shield-fx").hidden=true; $("#fan-fx").replaceChildren(); $("#fruit-fx").replaceChildren(); $("#sleep-fill").classList.remove("healing");
  $("#weather-effects").classList.remove("lightning");
  $("#weather-effects").dataset.weather = "clear";
  $("#weather-effects").classList.remove("frozen");
  $("#weather-status").hidden = true;
  $("#aid-status").hidden = true;
}
function updateEvents() {
  const t = run.seconds;
  if(activeChallenge){const nature=Object.keys(activeChallenge.weather) as Nature[];const w=nature.length?nature[Math.floor(t/15)%nature.length]!:"clear";weather=w;weatherUntil=Infinity;nextWeather=Infinity;$("#weather-effects").dataset.weather=weather;}
  if (weather !== "clear" && t >= weatherUntil) {
    weather = "clear"; $("#weather-effects").dataset.weather = weather;
    nextWeather = t + (22 + Math.random()*20)*MAP_TRAITS[progress.selectedMap??"forest"].weatherInterval;
  }
  if (weather === "clear" && t >= nextWeather) {
    const pool: Weather[] = MAP_TRAITS[progress.selectedMap??"forest"].weatherPool.filter(w=>t>=55||w!=="thunder");
    weather = pool[Math.floor(Math.random()*pool.length)];
    weatherUntil = t + 8 + Math.random()*5;
    nextLightning = weather === "thunder" ? t+1 : Infinity;
    $("#weather-effects").dataset.weather = weather;
    toast(weather === "rain" ? "Hujan! Sleep berkurang perlahan." : weather === "wind" ? "Angin kencang! Daun berdatangan." : "Badai! Jaga Gimiy tetap tenang.");
  }
  if (weather === "thunder" && t >= nextLightning) { nextLightning = t + 5 + Math.random()*3; if (!progress.reduced && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const fx = $("#weather-effects"); fx.classList.remove("lightning"); void fx.offsetWidth; fx.classList.add("lightning"); } }
  $("#weather-status").hidden = weather === "clear";
  $("#weather-status").textContent = weather === "rain" ? "🌧 Hujan" : weather === "wind" ? "🍃 Angin kencang" : weather === "thunder" ? "Badai" : weather==="heat"?"HEAT":weather==="cold"?"COLD":"";
  $("#shield-fx").hidden=t>=shieldUntil;
  const status = t < shieldUntil ? "🫧 Terlindungi" : "";
  $("#aid-status").hidden = !status; $("#aid-status").textContent = status;
}
function activateAid(kind: Aid) {
  if(practice.active)return;
  syncInputTime();
  if (state !== "playing" || loadoutRemaining[kind]<=0 || aidStock[kind]+ownedAids()[kind] <= 0) return;
  if (kind === "nectar" && run.sleep >= 100) { toast("Sleep Meter sudah penuh."); return; }
  loadoutRemaining[kind]--;if(aidStock[kind]>0) aidStock[kind]--; else {ownedAids()[kind]--;save();} renderAidSlot();
  if (kind === "nectar") {healSleep(18);const fx=$("#fruit-fx");fx.innerHTML='<span class="fruit-pop">'+uiIcon("dream-fruit")+'</span>'+Array.from({length:10},(_,i)=>`<i style="--angle:${i*36}deg;--delay:${i*35}ms">✦</i>`).join("");const fill=$("#sleep-fill");fill.classList.remove("healing");void fill.offsetWidth;fill.classList.add("healing");}
  if (kind === "fan") { const fx=$("#fan-fx");fx.innerHTML=Array.from({length:7},(_,i)=>`<i style="--row:${15+i*11}%;--delay:${i*42}ms"></i>`).join("");for(const e of [...entities]) if (isDisturbance(e.type) || e.type === "cricket") { const ghost=e.el.cloneNode(true) as HTMLElement;ghost.classList.add("fan-swept");fx.append(ghost);remove(e);cleared++;progress.totalCleared=(progress.totalCleared??0)+1;rewardBug(e.type,3,50);ghost.addEventListener("animationend",()=>ghost.remove(),{once:true}); } noise = Math.max(0,noise-30); }
  if (kind === "shield") {shieldUntil = run.seconds+8;$("#shield-fx").hidden=false;}
  toast(aids[kind].label+" · "+aids[kind].description); tone(660); updateEvents(); updateHUD();
}

let entities: Entity[] = [],
  drag: {
    entity: Entity;
    pointer: number;
    x: number;
    y: number;
    moved: boolean;
    began: number;
  } | null = null;
const format = (t: number) => {
  const n = Math.ceil(Math.max(0, t) - 1e-8);
  return `${Math.floor(n / 60)
    .toString()
    .padStart(2, "0")}:${(n % 60).toString().padStart(2, "0")}`;
};
$("#app").innerHTML = `<main id="shell">
 <div id="stage"><div class="forest-art"></div><img id="home-bed-layer" class="home-scene-layer" alt=""/><div class="mist"></div><div id="fireflies" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--y:${(i * 23) % 90}%;--delay:${i * 0.4}s"></i>`).join("")}</div><div id="character-anchor"><div class="gimmy-shadow"></div><canvas id="gimmy" aria-label="Gimiy si tarsius kecil"></canvas><div class="zzz" aria-hidden="true">z<span>z</span><small>z</small></div></div><img id="home-bed-foreground" class="home-scene-layer" alt=""/><div id="objects"></div><div id="power-effects" aria-hidden="true"><div id="shield-fx" hidden></div><div id="fan-fx"></div><div id="fruit-fx"></div></div><div id="weather-effects" data-weather="clear" aria-hidden="true"><div class="rain-lines"></div><div class="wind-lines"></div></div><img id="home-global-foreground" class="home-scene-layer" src="${rootAsset("Asset2_0000s_0000_Foreground.webp")}" alt=""/></div>
 <div class="edge-shade"></div>
 <header><a href="#" class="wordmark" aria-label="Beranda Gimiy">GIMIY<span>THE LITTLE TARSIUS</span></a><div id="coin-wallet" aria-label="Coin, Gem, Hammer">${walletMarkup()}</div><button id="settings" class="art-button" aria-label="Pengaturan"><img src="${uiSrc("settings")}" alt=""/></button></header>
 <button id="profile" aria-label="Buka profil pemain"><img id="profile-avatar" class="profile-avatar" src="${base}gimmy/ui/avatar/tarsius-merah.png" alt=""/><div><h2 id="profile-name">Gimiy</h2><strong id="level"></strong><small class="xp-display">${uiIcon("xp")}<span id="xp"></span></small><small id="profile-collections"></small><div class="xp-track"><i id="xpbar"></i><b id="xp-bar-value"></b></div></div></button>
 
 <section id="home"><img class="logo" src="${base}gimmy/logo.webp" alt="Gimiy: The Little Tarsius"/><div class="home-copy"><h1>Jaga mimpi kecilnya.</h1><p>Redakan riuh hutan. Bertahan selama mungkin.</p><button id="play" class="art-button" aria-label="Play" disabled><img src="${asset("play")}" alt="Play"/></button><small id="load-note" role="status">Menyiapkan Gimiy…</small><button id="level-choice" class="text-button">Pilih tantangan</button></div></section>
 <section id="hud" hidden><div class="chain-stack"><div id="run-points"><span>✦ Poin tersimpan</span><strong>0</strong><small id="earned">+0 sesi ini</small><small id="session-coins">+0 Coin</small></div></div>
 <div id="event-hud"><span id="weather-status" hidden></span><span id="aid-status" hidden></span></div><div id="aid-toolbar" aria-label="Power-up bawaan"><button data-use-aid="nectar" aria-label="Gunakan Dream Fruit"></button><button data-use-aid="fan" aria-label="Gunakan Leaf Fan"></button><button data-use-aid="shield" aria-label="Gunakan Silent Bubble"></button></div><button id="pause" class="round-button" aria-label="Jeda permainan">Ⅱ</button><div id="hint" role="status"></div><button id="branch" hidden>♧ Ketuk ranting <small>Alihkan katak</small></button><div class="sleep-panel"><div><span>☾ SLEEP METER</span><strong id="sleep-label">Cozy</strong></div><div class="sleep-track" role="progressbar" aria-label="Sleep Meter" aria-valuemin="0" aria-valuemax="100"><i id="sleep-fill"></i><b id="sleep-bar-value">80 / 100</b></div><small><span id="sleep-number">80</span> / 100 <span id="risk">Jaga mimpinya selama mungkin</span></small><img id="sleep-face" src="${base}gimmy/ui/sleep/cozy-01.png" alt="" /></div></section>
 <div id="home-left-panel"><button id="map-select" class="map-badge" aria-label="Forest, peta aktif"><img src="${asset("forest-card")}" alt=""/><span>Forest <small>AKTIF</small></span></button><aside id="mission-panel" aria-label="Misi"><div class="mission-heading"><h3 id="mission-open" role="button" tabindex="0">${assetUpdate.enabled?uiIcon("mission"):""}MISSIONS ›</h3>${assetUpdate.enabled?`<button id="daily-gift-open" aria-label="Daily Gift" title="Daily Gift">${uiIcon("daily-gift")}</button>`:""}</div><div id="mission-list"></div></aside></div><div id="custom-home-menu"><button id="shop-open" class="shop-entry" aria-label="Shop">${uiIcon("shop")}<span>SHOP</span></button><button id="inventory-open" class="inventory-entry" aria-label="Inventory">${uiIcon("inventory")}<span>INVENTORY</span></button><button id="night-open" class="night-entry" aria-label="Night Adventure">${uiIcon("night-adventure")}<span>NIGHT ADVENTURE</span></button><button id="achievement-open" class="achievement-entry" aria-label="Achievements">${uiIcon("achievement")}<span>ACHIEVEMENTS</span></button></div><nav id="home-nav"><button id="book" class="art-button collection-entry" aria-label="Bug Guide"><img src="${uiSrc("bugs")}" alt="Bug Guide"/></button><button id="my-bed" class="art-button collection-entry" aria-label="Bed Upgrade"><img src="${uiSrc("bed-upgrade")}" alt="Bed Upgrade"/></button><button id="skins" class="art-button collection-entry" aria-label="Skins Collection"><img src="${uiSrc("collection")}" alt="Skins Collection"/></button><button id="how" class="art-button" aria-label="Cara bermain"><img src="${uiSrc("info")}" alt="Info"/></button></nav>
 <div id="ready-cue" hidden aria-live="polite"></div><footer><span>GIMIY · SLEEP CHALLENGE</span><span id="best"></span></footer>
 </main><div id="toast" role="status"></div><dialog id="dialog" aria-labelledby="dialog-title"></dialog>`;
const modal = $<HTMLDialogElement>("#dialog");
// Warm up the next chest frame after the main UI is available; do not block gameplay.
const warmChests=new Map<string,HTMLImageElement>();
function warmChest(art:string){for(const name of [art,art+"-open"]){if(warmChests.has(name))continue;const img=new Image();img.src=uiSrc(name);warmChests.set(name,img);}}
let toastTimer = 0;
function toast(message: string) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(
    () => $("#toast").classList.remove("show"),
    2200,
  );
}
let audio: AudioContext | undefined;
function tone(freq = 440) {
  if (!progress.sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.025, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.35);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.35);
  } catch {}
}
function profileAvatarSrc(index:number){
  index=index===0||index===10?1:index;
  return index===0?base+"gimmy/character/Sleep%2001-Eat000.png":base+"gimmy/ui/avatar/"+["tarsius-merah","sakura","biru-langit","petualang","malam","kakek-tarsius","hijau","kuning","galaxy","nusantara"][index-1]+".png";
}
function profileStats(){return {skins:SKIN_CARDS.filter(([,file])=>skinsOwned().includes(file)).length,bugs:bugKeys.filter(k=>bugCount(k)>0).length};}
function updateProfileSummary(){
  const {skins,bugs}=profileStats();
  $("#profile-name").textContent=playerName(progress.playerName);
  $<HTMLImageElement>("#profile-avatar").src=profileAvatarSrc(avatarIndex(progress.playerAvatar));
  $("#profile-collections").textContent="Skins "+skins+"/"+SKIN_CARDS.length+" · Bugs "+bugs+"/"+bugKeys.length;
}
function openPlayerProfile(){
  if(state!=="home")return;
  const {skins,bugs}=profileStats(),level=levelFor(progress.xp),next=LEVELS[level],min=configFor(level).threshold;
  let avatar=avatarIndex(progress.playerAvatar);if(avatar===0||avatar===10)avatar=1;
  dialog("PLAYER PROFILE",`<section class="player-profile"><div class="player-profile-top"><img id="player-avatar-preview" src="${profileAvatarSrc(avatar)}" alt="Avatar Gimiy"/><div><label for="player-nickname">NICKNAME</label><input id="player-nickname" maxlength="20" autocomplete="off" placeholder="Gimiy"/><small>Gunakan nama panggilan, bukan nama lengkap.</small><b>LEVEL ${level} / 5 · ${progress.xp} XP</b><div class="mastery-track"><i style="width:${next?Math.max(0,Math.min(100,(progress.xp-min)/(next.threshold-min)*100)):100}%"></i></div><small>${next?next.threshold-progress.xp+" XP menuju level berikutnya":"MAX LEVEL"}</small></div></div><div class="player-stat-grid"><div><small>SKINS OWNED</small><strong>${skins}/${SKIN_CARDS.length}</strong></div><div><small>BUGS UNLOCKED</small><strong>${bugs}/${bugKeys.length}</strong></div><div><small>TOTAL XP</small><strong>${progress.xp.toLocaleString("en-US")}</strong></div></div><h3>CHOOSE AVATAR</h3><p class="avatar-note">Avatar profil gratis; tidak membuka skin gameplay.</p><div class="avatar-grid">${Array.from({length:SKIN_CARDS.length-1},(_,n)=>n+1).map(i=>`<button class="avatar-choice ${i===avatar?"selected":""}" data-avatar="${i}" aria-label="${i===0?"Default Gimiy":SKIN_CARDS[i-1][0]}" aria-pressed="${i===avatar}"><img src="${profileAvatarSrc(i)}" alt=""/><small>${i===0?"Default":SKIN_CARDS[i-1][0]}</small></button>`).join("")}</div><button class="primary" id="profile-save">SAVE PROFILE</button><button class="secondary" id="profile-level">PILIH TANTANGAN</button></section>`);
  const name=$<HTMLInputElement>("#player-nickname");name.value=playerName(progress.playerName);
  modal.querySelectorAll<HTMLButtonElement>("[data-avatar]").forEach(b=>b.onclick=()=>{
    avatar=avatarIndex(Number(b.dataset.avatar));
    $<HTMLImageElement>("#player-avatar-preview").src=profileAvatarSrc(avatar);
    modal.querySelectorAll<HTMLButtonElement>("[data-avatar]").forEach(x=>{const active=Number(x.dataset.avatar)===avatar;x.classList.toggle("selected",active);x.setAttribute("aria-pressed",String(active));});
  });
  function saveProfile(){progress.playerName=playerName(name.value);progress.playerAvatar=avatar;save();refreshProfile();}
  $("#profile-save").onclick=()=>{saveProfile();modal.close();toast("Profile saved!");};
  $("#profile-level").onclick=()=>{saveProfile();chooseLevel();};
}
function refreshProfile() {
  refreshWallet();
  if(state==="home")renderMissions();
  const unlocked = levelFor(progress.xp),
    active = state === "home" ? selected : run.level,
    next = LEVELS[unlocked];
  $("#level").textContent =
    `Lv. ${unlocked}/5 · ${state==="home"?"Player":"Stage "+active}`;
  $("#xp").textContent = next
    ? `${progress.xp}/${next.threshold} XP`
    : `${progress.xp} XP · MAX`;
  const min = configFor(unlocked).threshold;
  $("#xpbar").style.width = next
    ? `${((progress.xp - min) / (next.threshold - min)) * 100}%`
    : "100%";
  $("#xp-bar-value").textContent=next?`${progress.xp}/${next.threshold}`:"MAX";
  $("#best").textContent =
    `${progress.xp} POIN`;
  $("#level-choice").textContent =
    "🗺️ Peta Perjalanan ↗";
}
function bank(_points: number, milestone: number) {
  if(practice.active)return;
  const prev = levelFor(progress.xp);
  if (!credit(progress, runId, milestone)) return;
  if(milestone%2===0) earnCoins(20);
  if(milestone>=6) grantGems("survive180",3);
  if(milestone>=10) grantGems("survive300",5);
  if(milestone>=20) grantGems("survive600",10);
  save();
  refreshProfile();
  toast(
    levelFor(progress.xp) > prev
      ? `Level ${levelFor(progress.xp)} terbuka untuk sesi berikutnya!`
      : "+5 poin tersimpan",
  );
  tone(660);
}
function dialog(title: string, body: string) {
  modal.innerHTML = `<button class="close round-button" aria-label="Tutup">×</button><span class="eyebrow">GIMIY · THE LITTLE TARSIUS</span><h2 id="dialog-title">${title}</h2>${body}`;
  paintCurrency(modal);
  if(state==="home"&&!modal.classList.contains("night-dialog")){const wallet=document.createElement("div");wallet.className="dialog-wallet";wallet.innerHTML=walletMarkup(true);modal.querySelector("#dialog-title")?.after(wallet);}
  modal.querySelector(".close")!.addEventListener("click", () => modal.close());
  if (!modal.open) modal.showModal();
}
let stopNight:(()=>void)|undefined;
function closeNightRun(){stopNight?.();stopNight=undefined;modal.classList.remove("night-dialog");}
function openNightLevels(world=Math.floor(((progress.nightUnlocked??1)-1)/20)){
 if(state!=="home")return;closeNightRun();modal.classList.remove("collection-dialog");
 const unlocked=progress.nightUnlocked??1,claims=progress.nightClaims??=[];
 dialog("NIGHT ADVENTURE",`<p>🎟️ ${nightTickets()} tickets · Refill at midnight</p><p>Tarik Gimiy seperti ketapel, lepaskan untuk melompat. Peluk batang vertikal, hindari owl dan kelelawar, lalu pulang ke sarang di ujung track. 🔨 ${progress.hammers??0} Hammer</p><div class="store-tabs night-worlds">${NIGHT_WORLDS.map((w,i)=>`<button data-night-world="${i}" class="${world===i?"selected":""}">${w}</button>`).join("")}</div><div class="night-level-grid">${Array.from({length:20},(_,i)=>world*20+i+1).map(n=>`<button data-night-level="${n}" ${n>unlocked?'disabled class="item-locked"':""}><b>${n}</b><small>${n>unlocked?"":(claims.includes("finish-"+n)?1:0)+(claims.includes("hammer-"+n)?1:0)+"/2 🔨"}</small></button>`).join("")}</div><p>1 Hammer saat finish pertama, +1 Hammer jika dikumpulkan di lintasan. Hadiah tiap level hanya sekali.</p><button id="night-home" class="secondary">MAIN MENU</button>`);
 modal.querySelectorAll<HTMLButtonElement>("[data-night-world]").forEach(b=>b.onclick=()=>openNightLevels(Number(b.dataset.nightWorld)));
 modal.querySelectorAll<HTMLButtonElement>("[data-night-level]").forEach(b=>b.onclick=()=>nightLevelPreview(Number(b.dataset.nightLevel)));
 $("#night-home").onclick=()=>modal.close();
}
function nightLevelPreview(level:number){if(state!=="home"||level>(progress.nightUnlocked??1))return;const claims=progress.nightClaims??[];dialog("NIGHT ADVENTURE · LEVEL "+level,`<div class="night-ticket-preview"><h3>LEVEL ${level}</h3><p>Reach the nest and collect the rare Hammer.</p><p>🔨 Rewards: ${Number(claims.includes("finish-"+level))+Number(claims.includes("hammer-"+level))}/2 collected</p><p>🎟️ ${nightTickets()} tickets available</p><button class="primary" id="night-ticket-play" ${nightTickets()===0?"disabled":""}>🎟️ −1 · PLAY</button><button class="secondary" id="night-ticket-back">BACK TO LEVELS</button></div>`);$("#night-ticket-play").onclick=()=>startNight(level);$("#night-ticket-back").onclick=()=>openNightLevels(Math.floor((level-1)/20));}
function startNight(level:number){
 if(state!=="home"||level<1||level>(progress.nightUnlocked??1)||level>NIGHT_LEVELS)return;
 if(!spendNightTicket()){toast("No tickets left. Refill at midnight.");openNightLevels(Math.floor((level-1)/20));return;}refreshWallet(false);
 closeNightRun();modal.classList.add("night-dialog");
 dialog("NIGHT ADVENTURE · LEVEL "+level,`<div class="night-game"><canvas id="night-canvas" aria-label="Vertical trunk jumping adventure"></canvas><div id="night-status" role="status">Drag and release</div><button id="night-back" class="secondary">LEVELS</button></div>`);
 $("#night-back").onclick=()=>openNightLevels(Math.floor((level-1)/20));
 stopNight=mountNight($<HTMLCanvasElement>("#night-canvas"),$("#night-status"),{level,bonusClaimed:(progress.nightClaims??[]).includes("hammer-"+level),onFinish:found=>{
 const claims=progress.nightClaims??=[],earned=nightReward(level,found,claims);claims.push(...earned);progress.hammers=(progress.hammers??0)+earned.length;progress.nightUnlocked=Math.min(NIGHT_LEVELS,Math.max(progress.nightUnlocked??1,level+1));save();refreshWallet();closeNightRun();
 dialog("LEVEL COMPLETE",`<div class="night-result"><strong>🔨 +${earned.length}</strong><p>${earned.length?"Hammer added to inventory":"All available rewards already claimed."}</p></div>${level<NIGHT_LEVELS?'<button class="primary" id="night-next">NEXT LEVEL</button>':""}<button class="secondary" id="night-levels">LEVELS</button>`);
 const next=modal.querySelector<HTMLButtonElement>("#night-next");if(next)next.onclick=()=>nightLevelPreview(level+1);$("#night-levels").onclick=()=>openNightLevels(Math.floor((level-1)/20));
 },onRetry:()=>{closeNightRun();dialog("TRY AGAIN",'<p>Hammer belum disimpan. Capai finish untuk mendapatkannya.</p><button class="primary" id="night-retry">RETRY</button><button class="secondary" id="night-levels">LEVELS</button>');$("#night-retry").onclick=()=>nightLevelPreview(level);$("#night-levels").onclick=()=>openNightLevels(Math.floor((level-1)/20));}});
}
modal.addEventListener("close",closeNightRun);
type InventoryTab="skins"|"beds"|"accessories"|"bugs";
type AccessoryCategory="hat"|"blanket"|"pillow"|"outfit";
let accessoryCategory:AccessoryCategory="hat";
const SKIN_CATEGORIES=["all","classic","nature","adventure","nusantara","fantasy"] as const;
type SkinCategory=typeof SKIN_CATEGORIES[number];
let skinCategory:SkinCategory="all";
const originalSkinCategories:SkinCategory[]=["classic","nature","classic","adventure","classic","classic","nature","classic","fantasy","nusantara"];
const previewSkinCategories:SkinCategory[]=["nusantara","nature","nature","adventure","nature","nature","fantasy","nature","fantasy","adventure","adventure","fantasy","adventure","fantasy","fantasy","nusantara","adventure","nusantara","nusantara","nature"];
function inventoryTabs(active:InventoryTab){
 const tabs:readonly [InventoryTab,string,string][]=[["bugs","Bugs",uiSrc("bugs")],["skins","Skin",uiSrc("collection")],["beds","Bed",uiSrc("bed-upgrade")],["accessories","Accessories",base+"assets/accessories/hat/preview-hat-0000.png"]];
 return `<nav class="inventory-tabs" aria-label="Inventory collection">${tabs.map(([id,label,art])=>`<button type="button" data-inventory-tab="${id}" class="${active===id?"selected":""}" aria-label="${label}" aria-pressed="${active===id}"><img src="${art}" alt=""/>${active===id?`<span>${label.toUpperCase()}</span>`:""}</button>`).join("")}</nav>`;
}
function openInventory(tab:InventoryTab="bugs"){
 if(state!=="home")return;
 if(tab==="beds")chooseBed();else if(tab==="bugs")book();else skinsCollection(tab);
}
function collectionDialog(kind: "beds" | "skins" | "bugs", body: string, total: string, active:InventoryTab=kind) {
  const title = kind === "beds" ? "Asset2_0000s_0000_Beds-Collection.webp" : kind === "skins" ? "Asset2_0000s_0001_Skins-Collection.webp" : "Asset2_0000s_0002_Bugs-Guide-Collection.webp";
  modal.classList.add("collection-dialog");
  modal.innerHTML = `<div class="collection-bg"></div><img class="collection-panel" src="${base}gimmy/collection-ui/Asset2_0000s_0005_Panel.webp" alt=""/><img class="collection-title" src="${base}gimmy/collection-ui/${title}" alt=""/><div class="collection-total"><strong>${total}</strong></div><button class="collection-exit" aria-label="Kembali ke main menu"><img src="${base}gimmy/collection-ui/Asset2_0000s_0003_Exit.webp" alt="Exit"/></button><div class="collection-content inventory-collection">${inventoryTabs(active)}${body}</div>`;
  modal.querySelector(".collection-exit")!.addEventListener("click", () => modal.close());
  modal.querySelectorAll<HTMLButtonElement>("[data-inventory-tab]").forEach(b=>b.onclick=()=>openInventory(b.dataset.inventoryTab as InventoryTab));

  modal.addEventListener("close", () => modal.classList.remove("collection-dialog"), { once: true });
  if (!modal.open) modal.showModal();
}
function chooseLevel() {
  if(state!=="home"||!ready)return;
  modal.classList.remove("collection-dialog");
  dialog("Peta Perjalanan", roadHtml(base,roadBugCards,uiSrc("chest-small")));
  bindRoad(modal, (id)=>{
    progress.selectedMap=id;
    
    save();
    refreshWorld();
    chooseLevel();
  }, (gift, amount, map, batch) => {
    if(gift==="chest"){grantChest(0);save();refreshWallet(false);revealChest(0,chooseLevel);return;}
    if(gift==="bug"){
      const keys=ROAD_BUG_KEYS[map],ids=ROAD_PREVIEW_IDS[map].filter(i=>i<comingSoonArt.length);
      const part=(n:number)=>batch===0?Math.ceil(n/2):Math.ceil(n/2);
      const active=batch===0?keys.slice(0,part(keys.length)):keys.slice(part(keys.length));
      const selected=batch===0?ids.slice(0,part(ids.length)):ids.slice(part(ids.length));
      const newActive=active.filter(key=>bugCount(key)===0);
      for(const key of newActive)recordBug(key as typeof bugKeys[number],1,false);
      const unlocked=unlockAlbumCards(selected,comingSoonCount,comingSoonGroups,coins=>{progress.coins=(progress.coins??0)+coins;progress.lifetimeCoins=(progress.lifetimeCoins??0)+coins;});
      save();refreshWallet(false);chooseLevel();
      revealRoadBugs([...newActive.map(key=>({icon:`<img src="${bugPreviewSrc(key)}" alt=""/>`,name:"Bug unlocked",count:1,key})),...unlocked.map(i=>({icon:`<img src="${comingSoonArt[i]}" alt=""/>`,name:"Bug unlocked",count:1}))]);
      return;
    }
    if(gift==="coin"){progress.coins=(progress.coins??0)+amount;progress.lifetimeCoins=(progress.lifetimeCoins??0)+amount;}
    else progress.gems=(progress.gems??0)+amount;
    save();refreshWallet(false);chooseLevel();
    rewardPopup("HADIAH!",gift==="coin"?uiIcon("coin"):uiIcon("gem"),`+${amount}`);
  });
}
function settings(preSleep = false) {
  if (state === "playing" || state === "ready") freeze();
  dialog(
    preSleep ? "Sebelum terlelap" : "Pengaturan",
    `<p>${preSleep ? `Level ${selected} · jaga Sleep selama mungkin.` : "Sesuaikan kenyamanan dunia kecil Gimiy."}</p><label class="field">Kualitas visual<select id="quality"><option value="low">Ringan · ponsel / hemat daya</option><option value="medium">Seimbang</option><option value="high">Tinggi</option></select></label><label class="check"><input id="sound" type="checkbox" ${progress.sound ? "checked" : ""}/> Suara interaksi</label><label class="check"><input id="reduced" type="checkbox" ${progress.reduced ? "checked" : ""}/> Kurangi gerakan & zoom</label><div class="notice">Ketuk makanan. Ikuti petunjuk gesture pada setiap gangguan.</div><button id="confirm" class="primary">${preSleep ? "Mulai bermimpi" : "Simpan & lanjutkan"}</button>${state==="home"?'<button id="replay-tutorial" class="secondary">TUTORIAL</button><button id="reset-game" class="secondary">RESET PROGRESS</button>':""}`,
  );
  const tutorial=modal.querySelector<HTMLButtonElement>("#replay-tutorial");if(tutorial)tutorial.onclick=()=>{modal.close();startTutorial();};
  const reset=modal.querySelector<HTMLButtonElement>("#reset-game");if(reset)reset.onclick=()=>{if(confirm("Reset semua progres Gimiy di perangkat ini?")){const url=new URL(location.href);url.searchParams.set("fresh","1");location.assign(url);}};
  $<HTMLSelectElement>("#quality").value = progress.quality;
  $("#confirm").onclick = () => {
    progress.quality = $<HTMLSelectElement>("#quality").value as Quality;
    progress.sound = $<HTMLInputElement>("#sound").checked;
    progress.reduced = $<HTMLInputElement>("#reduced").checked;
    save();
    applyQuality();
    modal.close();
    if (preSleep) start();
  };
}
function applyQuality() {
  document.body.dataset.quality = progress.quality;
  document.body.classList.toggle("reduced", progress.reduced);
  if (scene) {
    scene.reduced = progress.reduced;
    scene.quality(progress.quality);
  }
}
function help() {
  dialog(
    "Endless Dream",
    `<ol><li><b>Tujuan:</b> jaga Sleep di atas nol selama mungkin. Gangguan makin cepat seiring waktu.</li><li><b>Makanan:</b> ketuk ngengat/kumbang/jangkrik atau seret ke sarang. Makanan menambah Sleep, bukan waktu.</li><li><b>Gangguan:</b> geser daun menjauh; ketuk ranting untuk mengalihkan katak. Jangkrik yang dibiarkan akan berbunyi.</li><li><b>Poin:</b> Poin bertambah selama bertahan dan tetap tersimpan jika gagal. Gunakan tiga bantuan bawaan di bawah layar: Dream Fruit, Leaf Fan, Silent Bubble. Masing-masing satu kali per sesi. Waspadai hujan, angin, dan badai.</li></ol><p>Level 2/3/4/5 terbuka pada 40/100/180/280 poin. Kesulitan meningkat selama permainan.</p><p class="muted">Klik atau geser objek. Esc menjeda. Gesture berlaku untuk mouse dan layar sentuh.</p>`,
  );
}
const bugFacts:Record<string,string> = {
grasshopper:"Belalang umumnya hidup di rerumputan dan memakan tumbuhan. Kaki belakangnya kuat untuk melompat.",
caterpillar:"Ulat adalah tahap larva kupu-kupu atau ngengat. Banyak jenis ulat memakan daun sebelum berubah menjadi kepompong.",
ant:"Semut hidup dalam koloni dan berkomunikasi antara lain melalui jejak kimia yang disebut feromon.",
termite:"Rayap hidup berkoloni dan banyak jenisnya memanfaatkan kayu atau bahan tumbuhan yang mengandung selulosa.",
spider:"Laba-laba adalah araknida berkaki delapan, bukan serangga. Banyak jenisnya menangkap mangsa dengan jaring.",
beetle:"Kumbang memiliki sayap depan keras yang melindungi sayap belakang dan tubuhnya.",
moth:"Banyak ngengat aktif pada malam hari. Beberapa jenis membantu penyerbukan bunga.",
cricket:"Jangkrik jantan pada banyak spesies menghasilkan suara dengan menggesekkan sayap depannya.",
cockroach:"Kecoak umumnya aktif pada malam hari dan banyak jenisnya membantu menguraikan bahan organik."
};
const newCollectionKeys=new Set<string>(["stag","snail","fly","mantis","mosquito","stinkbug","firefly","dragonfly","wasp","bee","frog","gecko"]);
Object.assign(bugFacts,{"stag":"Kumbang rusa jantan memiliki rahang besar yang menyerupai tanduk.","snail":"Siput bergerak menggunakan kaki berotot dan menghasilkan lendir.","fly":"Lalat memiliki sepasang sayap utama dan mata majemuk.","mantis":"Belalang sembah menggunakan kaki depan untuk menangkap mangsa.","mosquito":"Nyamuk berkembang dari larva yang hidup di air. Banyak nyamuk dewasa memakan nektar.","stinkbug":"Walang sangit dapat mengeluarkan bau khas dan sering ditemukan pada tanaman padi.","firefly":"Kunang-kunang menghasilkan cahaya melalui bioluminesensi.","dragonfly":"Capung adalah penerbang lincah dan larvanya hidup di air.","wasp":"Banyak tawon memangsa serangga lain atau membantu penyerbukan.","bee":"Lebah mengumpulkan nektar dan serbuk sari serta membantu penyerbukan.","frog":"Kodok adalah amfibi. Banyak jenisnya memakan serangga.","gecko":"Tokek adalah reptil yang umumnya aktif pada malam hari dan memakan serangga."});
function bugPreviewSrc(key:string){if(bugAnimations[key])return base+"gimmy/bug-frames/"+key+"/1.png";if(newCollectionKeys.has(key))return base+"gimmy/collection-bugs/"+key+".png";return bugAnimations[key]?base+"gimmy/bug-frames/"+key+"/1.png":base+"gimmy/bugs/"+key+".webp";}
function stinkEffect(){return `<span class="stink-preview" aria-hidden="true">${Array.from({length:6},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</span>`;}
function book() {
  const total=totalBugLevel(),claims=progress.masteryClaims??=[];
  const milestones=masteryMilestones.map(m=>`<button class="mastery-reward" data-mastery-claim="${m.level}" ${total<m.level||claims.includes(m.level)?"disabled":""}><b>Lv. ${m.level}</b><small>${m.label}</small><small>${claims.includes(m.level)?"Claimed":total>=m.level?"Claim":"Locked"}</small></button>`).join("");
  const rarity=(i:number)=>["common","rare","epic"][Math.min(2,Math.floor(i*3/bugKeys.length))]!;
  const meter=(key:string)=>{const n=bugCount(key),m=masteryFor(key);return `<span class="kx-meter ${m.canUpgrade?"ready":""}"><i style="width:${m.progress*100}%"></i><b>${m.next===null?"MAX":`${n}/${m.next}`}</b></span>`;};
  const found=(k:string)=>((progress.bugs as Record<string,number>)[k]??progress.extraBugs?.[k]??0)>0;
  const card=(k:(typeof bugKeys)[number],i:number)=>{const lv=masteryFor(k).level,has=found(k);return `<button class="kx-card kx-${rarity(i)} ${has?"":"kx-locked"}" data-bug-index="${i}" aria-label="${BUG_CARDS[i]![0]}"><span class="evo evo${stageOf(lv)}"><img loading="lazy" decoding="async" src="${bugPreviewSrc(k)}" alt=""/></span>${has?"":`<span class="bug-lock" aria-hidden="true"><img src="${base}gimmy/custom-ui/lock.png" alt=""/></span>`}<b>${has?`LEVEL ${lv}`:"LOCKED"}</b>${has?meter(k):""}</button>`;};
  const all=bugKeys.map((k,i)=>({k,i})).filter(x=>categoryOf(x.k)),mine=all.filter(x=>found(x.k));
  collectionDialog("bugs",`<div class="kx-filters" data-bug-filters>${["all","flyer","crawler","jumper","invader"].map((k,i)=>`<button data-bug-filter="${k}" class="${i===0?"picked":""}">${k.toUpperCase()}</button>`).join("")}</div>${["flyer","crawler","jumper","invader"].map(c=>{const group=all.filter(x=>categoryOf(x.k)===c);return `<section class="kx-group inventory-primary-group" data-bug-category="${c}"><h3>${c.toUpperCase()}</h3><div class="kx-grid">${group.map(x=>card(x.k,x.i)).join("")}</div></section>`;}).join("")}${lockedGroups(comingSoonCount,comingSoonGroups,comingSoonArt,true,comingSoonNames)}<section class="mastery-overview"><b>TOTAL BUG LEVEL · ${total}/${bugKeys.length*10}</b><div class="mastery-track labeled-track"><i style="width:${Math.min(100,total/(bugKeys.length*10)*100)}%"></i><em>${total}/${bugKeys.length*10}</em></div><div class="mastery-rewards">${milestones}</div></section>`,`${mine.length+Object.entries(album()).filter(([id,n])=>Number(id)<comingSoonCount&&n>=NEED).length}/${bugKeys.length+comingSoonCount}`);
  modal.querySelectorAll<HTMLButtonElement>("[data-bug-filter]").forEach(b=>b.onclick=()=>{const f=b.dataset.bugFilter;modal.querySelectorAll("[data-bug-filter]").forEach(x=>x.classList.toggle("picked",x===b));modal.querySelectorAll<HTMLElement>("[data-bug-category]").forEach(x=>x.hidden=f!=="all"&&x.dataset.bugCategory!==f);});
  modal.querySelectorAll<HTMLButtonElement>("[data-mastery-claim]").forEach(b=>b.onclick=()=>claimMastery(Number(b.dataset.masteryClaim)));
  modal.querySelectorAll<HTMLButtonElement>("[data-bug-index]").forEach(b=>b.onclick=()=>showBugPopup(Number(b.dataset.bugIndex)));
}
function showBugPopup(i:number){
  const key=bugKeys[i];if(!key)return;
  const [name]=BUG_CARDS[i];
  const popup=document.createElement("dialog");popup.className="bug-upgrade-popup";popup.setAttribute("aria-label",name+" upgrade");document.body.append(popup);
  let previewRaf=0;
  popup.addEventListener("close",()=>{cancelAnimationFrame(previewRaf);popup.remove();},{once:true});
  if(bugAnimations[key])loadBugFrames(key);
  function render(){
    const n=bugCount(key),m=masteryFor(key),wallet=progress.coins??0,available=m.canUpgrade&&m.cost!==null&&wallet>=m.cost;
    const rar=rarityOf({key}),have=m.progress*100;
    popup.classList.add("kxp-popup",`kxp-${rar}`);
    const road=[m.level,m.level+1,m.level+2].filter(l=>l<=10).map(l=>`<li class="${l===m.level?"done":""}"><span>${l===m.level?"Sekarang":l===4||l===7?"✨ Evolusi":"+10% koin"}</span><b>${l}</b></li>`).join("");
    const stat=(label:string,value:string,gain:string)=>`<div><small>${label}</small><b>${value}</b>${m.next===null?"":`<em>${gain}</em>`}</div>`;
    popup.innerHTML=`<button class="close round-button" data-popup-close aria-label="Tutup">×</button><div class="kxp ${progress.reduced?"kxp-calm":""}"><div class="kxp-left"><div class="kxp-stage ${n>0?"":"item-locked"}"><span class="evo evo${stageOf(m.level)}"><img class="bug-popup-art" src="${bugPreviewSrc(key)}" alt="${name}"/></span>${key==="stinkbug"?stinkEffect():""}</div><strong>LEVEL ${m.level}</strong><span class="kx-meter ${m.canUpgrade?"ready":""}"><i style="width:${have}%"></i><b>${m.next===null?"MAX":`${n} / ${m.next}`}</b></span></div><div class="kxp-right"><h2>${name}</h2><span class="kxp-tag">${rar.toUpperCase()}</span><p>${bugFacts[key]??""}</p><div class="kxp-stats">${stat("KOIN",`+${m.coinPercent}%`,"+10%")}${stat("SKOR",`+${m.scorePercent}%`,"+15%")}${stat("SLEEP",`+${m.sleep.toFixed(1)}`,"+0.2")}</div><ol class="kxp-road">${road}</ol>${m.cost===null?'<strong>MAX LEVEL</strong>':`<button id="bug-upgrade" class="primary" ${available?"":"disabled"}>UPGRADE · 🪙 ${m.cost.toLocaleString("en-US")}</button><small>${!m.canUpgrade?"Kurang "+Math.max(0,(m.next??0)-n)+" serangga lagi":wallet<m.cost?"Kurang "+(m.cost-wallet).toLocaleString("en-US")+" koin":"Siap di-upgrade!"} · Koin kamu ${wallet.toLocaleString("en-US")}</small>`}</div></div>`;
    popup.querySelector<HTMLElement>(".kxp-stage")!.onclick=e=>{if(!progress.reduced&&!matchMedia("(prefers-reduced-motion: reduce)").matches)(e.currentTarget as HTMLElement).animate([{translate:"0 0",scale:1},{translate:"0 -26px",scale:1.12,rotate:"-8deg"},{translate:"0 0",scale:.94,rotate:"6deg"},{translate:"0 0",scale:1}],{duration:550});tone(620);};
    popup.querySelector<HTMLButtonElement>("[data-popup-close]")!.onclick=()=>popup.close();
    const button=popup.querySelector<HTMLButtonElement>("#bug-upgrade");
    if(button)button.onclick=()=>{if(state!=="home")return;const purchase=purchaseBugUpgrade(bugCount(key),masteryFor(key).level,progress.coins??0);if(!purchase)return;progress.coins=purchase.coins;(progress.bugLevels??={})[key]=purchase.level;save();refreshWallet();book();render();if(stageOf(purchase.level)>stageOf(purchase.level-1))showEvolution(bugPreviewSrc(key),name,stageOf(purchase.level),!!progress.reduced);else rewardPopup("LEVEL UP",`<img src="${bugPreviewSrc(key)}" alt=""/>`,`${name} · <strong>LEVEL ${purchase.level}</strong>`);};
  }
  render();popup.showModal();
  const previewStart=performance.now();
  function animatePreview(now:number){
    if(!popup.open)return;
    const art=popup.querySelector<HTMLImageElement>(".bug-popup-art"),frames=animatedBugs.get(key),anim=bugAnimations[key];
    if(art&&frames?.length&&anim){const frame=frames[Math.floor((progress.reduced?0:(now-previewStart)/1000)*Math.min(anim.fps,8))%(key==="mosquito"?3:frames.length)];if(art.src!==frame.src)art.src=frame.src;}
    previewRaf=requestAnimationFrame(animatePreview);
  }
  if(bugAnimations[key])previewRaf=requestAnimationFrame(animatePreview);
}
function skinsCollection(tab:"skins"|"accessories"="skins") {
 const body=tab==="skins"?`<div class="kx-filters" role="group" aria-label="Skin category">${SKIN_CATEGORIES.map(c=>`<button data-skin-category="${c}" class="${skinCategory===c?"picked":""}" aria-pressed="${skinCategory===c}">${c.toUpperCase()}</button>`).join("")}</div><section class="kx-group inventory-primary-group"><h3>ORIGINAL SKINS</h3><div class="kx-grid">${SKIN_CARDS.map(([name,file],i)=>`<button ${skinCategory!=="all"&&originalSkinCategories[i]!==skinCategory?"hidden":""} class="kx-card kx-${["common","rare","epic"][Math.min(2,Math.floor(i*3/SKIN_CARDS.length))]} ${skinsOwned().includes(file)?"":"kx-locked"}" data-skin-index="${i}" aria-label="${name}"><span class="evo"><img loading="lazy" decoding="async" src="${skinArt(file)}" alt="${name}"/></span>${skinsOwned().includes(file)?"":`<span class="bug-lock"><img src="${base}gimmy/custom-ui/lock.png" alt=""/></span>`}<b>${progress.selectedSkin===file?"EQUIPPED":skinsOwned().includes(file)?"OWNED":"LOCKED"}</b></button>`).join("")}</div></section><p id="skin-status" role="status">Skin equip disimpan; animasi skin gameplay belum tersedia.</p>`:`<div class="accessory-categories"><div class="kx-filters" role="group" aria-label="Accessory category">${(["hat","blanket","pillow","outfit"] as const).map(slot=>`<button type="button" data-accessory-category="${slot}" class="${accessoryCategory===slot?"picked":""}" aria-pressed="${accessoryCategory===slot}">${slot.toUpperCase()}</button>`).join("")}</div>${[accessoryCategory].map(slot=>`<section class="kx-group inventory-primary-group"><h3>${slot.toUpperCase()}</h3><div class="kx-grid accessory-grid">${accessoryPreviews.filter(a=>a.slot===slot).sort((a,b)=>["common","rare","epic","gold"].indexOf(a.rarity)-["common","rare","epic","gold"].indexOf(b.rarity)).map(a=>`<button data-accessory-preview="${a.id}" class="kx-card kx-${a.rarity} ${accessoriesOwned().includes(a.id)?"":"kx-locked"}" aria-label="${a.name}"><span class="evo"><img class="accessory-card-art" loading="lazy" decoding="async" src="${base+a.art}" alt=""/></span>${accessoriesOwned().includes(a.id)?"":`<span class="bug-lock" aria-hidden="true"><img src="${base}gimmy/custom-ui/lock.png" alt=""/></span>`}<b>${equipped()[a.slot as Slot]===a.id?"EQUIPPED":accessoriesOwned().includes(a.id)?"OWNED":"LOCKED"}</b></button>`).join("")}</div></section>`).join("")}</div>`;
 const skinPreviewSections=tab==="skins"?lockedGroups(skinPreviews.length,SKIN_GROUPS,skinPreviews.map(s=>base+s.art),false,skinPreviews.map(s=>s.name)):"";
 collectionDialog("skins",body+skinPreviewSections,tab==="skins"?`${SKIN_CARDS.filter(([,file])=>skinsOwned().includes(file)).length}/${SKIN_CARDS.length}`:`${accessoryPreviews.filter(a=>accessoriesOwned().includes(a.id)).length}/${accessoryPreviews.length}`,tab);
 if(tab==="skins"){modal.querySelectorAll<HTMLButtonElement>("[data-skin-category]").forEach(b=>b.onclick=()=>{skinCategory=b.dataset.skinCategory as SkinCategory;skinsCollection("skins");});modal.querySelectorAll<HTMLElement>(".kx-soon[data-skin-preview=\"1\"]").forEach(card=>{const i=skinPreviews.findIndex(s=>s.name===card.dataset.name);card.hidden=skinCategory!=="all"&&previewSkinCategories[i]!==skinCategory;});modal.querySelectorAll<HTMLElement>(".kx-group").forEach(group=>{const cards=Array.from(group.querySelectorAll<HTMLElement>(".kx-card"));if(cards.length)group.hidden=cards.every(card=>card.hidden);});}
 modal.querySelectorAll<HTMLButtonElement>("[data-accessory-category]").forEach(b=>b.onclick=()=>{accessoryCategory=b.dataset.accessoryCategory as AccessoryCategory;skinsCollection("accessories");});
 modal.querySelectorAll<HTMLButtonElement>("[data-accessory-preview]").forEach(b=>b.onclick=()=>{const a=accessoryPreviews.find(x=>x.id===b.dataset.accessoryPreview);if(!a)return;const d=document.createElement("dialog");d.className="bug-upgrade-popup kxp-popup kxp-rare accessory-detail-popup";d.innerHTML=`<button class="close round-button" aria-label="Close">×</button><div class="kxp"><div class="kxp-left"><div class="kxp-stage accessory-detail-stage"><img src="${base+a.art}" alt="${a.name}"/></div><strong>${accessoriesOwned().includes(a.id)?"OWNED":"LOCKED"}</strong></div><div class="kxp-right"><h2>${a.name}</h2><span class="kxp-tag">${a.slot.toUpperCase()} · ${a.rarity.toUpperCase()}</span><div class="accessory-ability"><small>${ACCESSORY_POWER[a.id]!.category.toUpperCase()} · ${ACCESSORY_POWER[a.id]!.ability.toUpperCase()}</small><strong>${ACCESSORY_POWER[a.id]!.amount}%</strong></div><button class="primary" data-accessory-equip>${accessoriesOwned().includes(a.id)?equipped()[a.slot as Slot]===a.id?"UNEQUIP":"EQUIP":"UNLOCK · "+ACCESSORY_POWER[a.id]!.price+" COIN"}</button><small>Persistent equipment · active in every challenge.</small></div></div>`;document.body.append(d);d.querySelector("button")!.onclick=()=>d.close();d.querySelector<HTMLButtonElement>("[data-accessory-equip]")!.onclick=()=>{const spec=ACCESSORY_POWER[a.id]!;const newlyUnlocked=!accessoriesOwned().includes(a.id);if(newlyUnlocked){if((progress.coins??0)<spec.price)return;progress.coins=(progress.coins??0)-spec.price;accessoriesOwned().push(a.id);equipped()[a.slot as Slot]=a.id;}else if(equipped()[a.slot as Slot]===a.id)delete equipped()[a.slot as Slot];else equipped()[a.slot as Slot]=a.id;save();refreshWallet();d.close();skinsCollection("accessories");if(newlyUnlocked)rewardPopup("NEW ACCESSORY UNLOCKED!",dropCard(`<img src="${base+a.art}" alt=""/>`,"x1",a.rarity),a.name);};d.addEventListener("close",()=>d.remove(),{once:true});d.showModal();});
 modal.querySelectorAll<HTMLButtonElement>("[data-skin-index]").forEach(button=>button.onclick=()=>skinPopup(Number(button.dataset.skinIndex)));
}
function equipPulse(button:HTMLElement|null){if(button&&!progress.reduced)button.animate([{scale:"0.94"},{scale:"1.15"},{scale:"1"}],{duration:300,easing:"ease-out"});}
const SKIN_LORE=["Gimiy yang bersemangat, tapi tetap kesal kalau jam tidurnya diganggu.","Gimiy penyuka bunga dan suasana tenang di bawah kelopak sakura.","Gimiy yang suka angin sejuk dan mimpi di bawah langit cerah.","Penjelajah kecil yang mencari tempat tidur nyaman di setiap perjalanan.","Gimiy nokturnal yang betah menjelajah rimba saat malam tiba.","Gimiy bijak yang paling menghargai waktu istirahatnya.","Gimiy pencinta dedaunan yang nyaman bersembunyi di antara pepohonan.","Gimiy cerah yang selalu mencari sudut hangat untuk beristirahat.","Gimiy pemimpi yang membayangkan petualangan di antara bintang.","Gimiy yang membawa semangat dan kekayaan budaya Nusantara."];
function skinPopup(i:number){
 const entry=SKIN_CARDS[i];if(!entry)return;const [name,file]=entry;
 const popup=document.createElement("dialog");popup.className="bug-upgrade-popup kxp-popup kxp-rare skin-detail-popup";document.body.append(popup);popup.addEventListener("close",()=>popup.remove(),{once:true});
 function render(){
 const owned=skinsOwned().includes(file),active=progress.selectedSkin===file,price=skinPrices[i];
 popup.innerHTML=`<button class="close round-button" data-skin-close aria-label="Close">×</button><div class="kxp"><div class="kxp-left"><div class="kxp-stage"><span class="evo"><img class="bug-popup-art" src="${skinArt(file)}" alt="${name}"/></span></div><strong>${active?"EQUIPPED":owned?"OWNED":"LOCKED"}</strong></div><div class="kxp-right"><h2>${name}</h2><span class="kxp-tag">SKIN COLLECTION</span><p class="skin-lore">${SKIN_LORE[i]??"Gimiy dengan gaya baru untuk petualangan malam."}</p><p>💎 ${progress.gems??0}</p><button class="primary" data-skin-buy ${owned||(progress.gems??0)<price?"disabled":""}>${owned?"OWNED":"BUY · 💎 "+price}</button><button class="secondary" data-skin-equip ${!owned?"disabled":""}>${active?"EQUIPPED":"EQUIP"}</button></div></div>`;
 popup.querySelector<HTMLButtonElement>("[data-skin-close]")!.onclick=()=>popup.close();
 popup.querySelector<HTMLButtonElement>("[data-skin-buy]")!.onclick=()=>{if(skinsOwned().includes(file)||!spendGems(price))return;skinsOwned().push(file);save();refreshWallet();skinsCollection();render();rewardPopup("SKIN BARU!",popup.querySelector("img")?.outerHTML??"🎁","Berhasil didapat");};
 popup.querySelector<HTMLButtonElement>("[data-skin-equip]")!.onclick=()=>{if(!skinsOwned().includes(file))return;progress.selectedSkin=progress.selectedSkin===file?undefined:file;save();refreshWallet();skinsCollection();render();equipPulse(popup.querySelector("[data-skin-equip]"));};
 }
 render();popup.showModal();
}
function expressionCards(){return `<div class="equipment-grid expression-grid">${EXPRESSIONS.map(([id,name,icon])=>{const owned=(progress.expressions??[]).includes(id);return `<button class="equipment-card ${owned?"":"expression-locked"}" data-expression="${id}" ${owned?"":"disabled"}><span>${icon}</span><b>${owned?name:"???"}</b><small>${owned?"VIEW":"Discover during play"}</small></button>`;}).join("")}</div><p class="mastery-detail">Ekspresi terbuka saat animasi asli muncul.</p>`;}
function previewExpression(id:string){
 const e=EXPRESSIONS.find(x=>x[0]===id);if(!e||!(progress.expressions??[]).includes(id))return;
 const popup=document.createElement("dialog");popup.className="bug-upgrade-popup expression-preview";document.body.append(popup);
 popup.innerHTML=`<button class="close round-button" aria-label="Tutup">×</button><h2>${e[1]}</h2><canvas aria-label="${e[1]}"></canvas><p>Original Gimiy animation</p>`;
 popup.querySelector<HTMLButtonElement>("button")!.onclick=()=>popup.close();let raf=0;popup.addEventListener("close",()=>{cancelAnimationFrame(raf);popup.remove();},{once:true});popup.showModal();
 const name=e[0] as GimmyAnim;void loadGimmyAnim(name).then(img=>{if(!popup.open)return;const canvas=popup.querySelector("canvas")!,start=performance.now();function animate(now:number){if(!popup.open)return;const duration=animDuration(name);drawGimmyAnim(canvas,name,img,progress.reduced?duration*.5:((now-start)/1000)%duration,false);raf=requestAnimationFrame(animate);}raf=requestAnimationFrame(animate);}).catch(()=>{if(popup.open)popup.querySelector("p")!.textContent="Animasi gagal dimuat.";});
}
function discoverExpression(){
 if(practice.active)return;
 if(!scene?.spriteImage||scene.spriteName!==scene.decodedName)return;
 const id=scene.decodedName;if(!EXPRESSIONS.some(e=>e[0]===id))return;
 const owned=progress.expressions??=[];if(owned.includes(id))return;owned.push(id);save();
}
function challengeMilestoneClaims():number[]{try{const v=JSON.parse(localStorage.getItem("gimiy-challenge-claims")??"[]");return Array.isArray(v)?v.filter(x=>typeof x==="number"):[];}catch{return [];}}
function openAchievements(){
 if(state!=="home")return;modal.classList.remove("collection-dialog");syncAwards(progress);
 const earned=progress.achievements??=[],claimed=progress.achievementClaims??=[];
 dialog("ACHIEVEMENTS",`<section class="challenge-milestones"><h3>CHALLENGE MILESTONES</h3><div class="kx-filters">${MILESTONES.map(n=>`<button data-challenge-mile="${n}" ${milestoneAvailable(clearedChallenges(),challengeMilestoneClaims(),n)?"":"disabled"}>${n} <small>${challengeMilestoneClaims().includes(n)?"CLAIMED":Math.min(clearedChallenges().length,n)+"/"+n+" · "+n/5+" GEMS"}</small></button>`).join("")}</div></section><div class="shop-wallet">🏆 ${earned.length}/${AWARDS.length} · Claimed ${claimed.length}</div><div class="achievement-list">${activeAwards(progress).map(a=>{const done=earned.includes(a.id),got=claimed.includes(a.id),n=done?a.goal:Math.min(a.goal,awardValue(progress,a.metric));return `<div class="achievement-row ${done?"":"item-locked"}"><span>${done?"🏆":""}</span><div><b>${a.name}</b><small>${a.description} · ${n}/${a.goal}</small><div class="mastery-track labeled-track ${got?"claimed":done?"ready":""}"><i style="width:${n/a.goal*100}%"></i><em>${n}/${a.goal}</em></div></div><button data-achievement="${a.id}" ${!done||got?"disabled":""}>${got?"✓":(a.gem?"💎 ":"🪙 ")+a.reward+(done?" · CLAIM":"")}</button></div>`;}).join("")}</div><button id="achievement-back" class="secondary">MAIN MENU</button>`);
 modal.querySelectorAll<HTMLButtonElement>("[data-challenge-mile]").forEach(b=>b.onclick=()=>{const n=Number(b.dataset.challengeMile),claimed=challengeMilestoneClaims();if(!milestoneAvailable(clearedChallenges(),claimed,n))return;try{localStorage.setItem("gimiy-challenge-claims",JSON.stringify([...claimed,n]));}catch{return;}progress.gems=(progress.gems??0)+n/5;save();refreshWallet(false);openAchievements();rewardPopup("MILESTONE!",uiIcon("gem"),"+"+n/5);});
 modal.querySelectorAll<HTMLButtonElement>("[data-achievement]").forEach(b=>b.onclick=()=>{const a=AWARDS.find(x=>x.id===b.dataset.achievement);if(!a||!activeAwards(progress).some(x=>x.id===a.id)||!earned.includes(a.id)||claimed.includes(a.id))return;claimed.push(a.id);if(a.gem)progress.gems=(progress.gems??0)+a.reward;else progress.coins=(progress.coins??0)+a.reward;save();refreshWallet();openAchievements();});
 $("#achievement-back").onclick=()=>modal.close();
}
function accessoryPopup(id:string,back:()=>void){
 const a=ACCESSORIES.find(x=>x.id===id);if(!a)return;
 const popup=document.createElement("dialog");popup.className="bug-upgrade-popup";document.body.append(popup);popup.addEventListener("close",()=>popup.remove(),{once:true});
 function render(){
 const owned=accessoriesOwned().includes(id),active=equipped()[a!.slot]===id,coins=progress.coins??0;
 popup.innerHTML=`<button class="close round-button" id="accessory-close" aria-label="Tutup">×</button><div class="accessory-popup-art">${a!.icon}</div><h2>${a!.name}</h2><p>${a!.slot.toUpperCase()} · ${a!.effect}</p><small>🪙 ${coins}</small><button id="accessory-action" class="primary" ${!owned&&coins<a!.price?"disabled":""}>${owned?active?"UNEQUIP":"EQUIP":"BUY · 🪙 "+a!.price}</button>`;
 popup.querySelector<HTMLButtonElement>("#accessory-close")!.onclick=()=>popup.close();
 popup.querySelector<HTMLButtonElement>("#accessory-action")!.onclick=()=>{if(!accessoriesOwned().includes(id)){if((progress.coins??0)<a!.price)return;progress.coins=(progress.coins??0)-a!.price;accessoriesOwned().push(id);rewardPopup("ITEM BARU!",a!.icon,a!.name);}else if(equipped()[a!.slot]===id)delete equipped()[a!.slot];else equipped()[a!.slot]=id;save();refreshWallet();back();render();equipPulse(popup.querySelector("#accessory-action"));};
 }
 render();popup.showModal();
}
function openPowerups(){
 if(state!=="home")return;
 modal.classList.remove("collection-dialog");
 const itemRows=(Object.keys(aids) as Aid[]).map(k=>`<div class="shop-item"><span class="shop-icon">${aids[k].icon}</span><div><b>${aids[k].label}</b><small>Stock: ${ownedAids()[k]} + 1 gratis per run</small><small>${aids[k].description}</small></div><div class="loadout-stepper"><button data-aid-delta="${k}:-1" ${(loadout()[k]??1)<=0?"disabled":""}>−</button><b>${loadout()[k]??1}</b><button data-aid-delta="${k}:1" ${(loadout()[k]??1)>=Math.min(3,1+ownedAids()[k])?"disabled":""}>+</button></div></div>`).join("");
 dialog("POWER-UPS",`<div class="shop-wallet">🔨 ${progress.hammers??0} Hammer · Bed Upgrade</div>${itemRows}<p>Atur jumlah yang dibawa: 0–3 per jenis. Stock dibayar hanya saat dipakai.</p><button class="secondary" id="inv-shop">ITEM STORE</button><button class="primary" id="inv-back">BACK TO INVENTORY</button>`);
 $("#inv-shop").onclick=()=>openShop("items");$("#inv-back").onclick=()=>openInventory();
 modal.querySelectorAll<HTMLButtonElement>("[data-aid-delta]").forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.aidDelta!.split(":");const key=k as Aid;loadout()[key]=Math.max(0,Math.min(3,1+ownedAids()[key],(loadout()[key]??1)+Number(d)));save();openPowerups();});
}
function refreshWorld() {
  progress.selectedMap=currentRoadMap();
  const map = MAPS.find((m) => m.id === (progress.selectedMap ?? "forest"))!;
  $("#map-select").innerHTML =
    `<img src="${base}gimmy/maps/${map.id}.webp" alt=""/><span>${map.name}<small>AKTIF</small></span>`;
  $("#map-select").setAttribute("aria-label", `${map.name}, pilih peta`);
  $(".forest-art").style.backgroundImage =
    `url("${rootAsset(HOME_BACKGROUNDS[map.id])}")`;
  const bedId = progress.selectedBed ?? "daun";
  const bedLayer = $<HTMLImageElement>("#home-bed-layer");
  bedLayer.dataset.bed = bedId;
  bedLayer.src = rootAsset(HOME_BEDS[bedId]);
  const foreground = $<HTMLImageElement>("#home-bed-foreground");
  const bedForeground = HOME_BED_FOREGROUNDS[bedId];
  foreground.hidden = !bedForeground;
  if (bedForeground) foreground.src = rootAsset(bedForeground);
  else foreground.removeAttribute("src");
  $("#my-bed").title =
    `Bed ${BEDS.find((b) => b.id === bedId)!.name}`;
}
function collectionLoading(loading: boolean) {
  ready = !loading;
  $<HTMLButtonElement>("#play").disabled = loading;
  $<HTMLButtonElement>("#map-select").disabled = loading;
  $<HTMLButtonElement>("#my-bed").disabled = loading;
  $("#load-note").textContent = loading
    ? "Menyiapkan tempat mimpi…"
    : "Pilih kualitas visual sebelum bermain";
}
function chooseBed() {
 if(state!=="home"||!ready)return;
 const available=BEDS.filter(b=>b.id!=="hamok"),owned=available.filter(b=>bedsOwned().includes(b.id)).length;
 const previews=bedPreviewData as {name:string;art:string}[],lockedCount=Math.max(30-available.length,previews.length),bedTotal=available.length+lockedCount;
 collectionDialog("beds",`<div class="kx-filters">${["all","rain","wind","heat","cold","combo"].map((k,i)=>`<button data-bed-filter="${k}" class="${i===0?"picked":""}">${k.toUpperCase()}</button>`).join("")}</div><section class="kx-group inventory-primary-group"><h3>ORIGINAL BEDS · ${owned}/${available.length}</h3><div class="kx-grid">${available.map((b,i)=>{const has=bedsOwned().includes(b.id),lv=currentBedLevel(b.id);return `<button data-bed="${b.id}" aria-label="${b.name}" class="kx-card kx-${["common","rare","epic"][Math.floor(i/3)]??"epic"} ${has?"":"kx-locked"} ${progress.selectedBed===b.id?"picked":""}"><span class="evo"><img loading="lazy" decoding="async" src="${rootAsset(BED_CARDS[b.id]??BED_CARDS.daun!)}" alt=""/></span><b>${has?`LEVEL ${lv}`:"🔒 LOCKED"}</b>${has?`<span class="kx-meter"><i style="width:${lv*20}%"></i><b>${lv}/5</b></span>`:""}</button>`;}).join("")}</div></section>${lockedGroups(lockedCount,BED_GROUPS,previews.map(p=>base+p.art),false,previews.map(p=>p.name))}`,`${owned}/${bedTotal}`);
 modal.querySelectorAll<HTMLButtonElement>("[data-bed-filter]").forEach(b=>b.onclick=()=>{const f=b.dataset.bedFilter;modal.querySelectorAll("[data-bed-filter]").forEach(x=>x.classList.toggle("picked",x===b));modal.querySelectorAll<HTMLElement>("[data-bed]").forEach(x=>{const types=BED_DEFENSE[x.dataset.bed as BedId];x.hidden=f!=="all"&&(f==="combo"?types.length<2:!types.includes(f as Nature));});});
 modal.querySelectorAll<HTMLButtonElement>("[data-bed]").forEach(b=>b.onclick=()=>bedPopup(b.dataset.bed as BedId));
}
function bedPopup(id:BedId){
 const bed=BEDS.find(b=>b.id===id);if(!bed)return;
 const popup=document.createElement("dialog");popup.className="bug-upgrade-popup kxp-popup kxp-rare";document.body.append(popup);popup.addEventListener("close",()=>popup.remove(),{once:true});
 function render(){
  const owned=bedsOwned().includes(id),lv=currentBedLevel(id),cost=BED_COSTS[lv],coins=progress.coins??0,hammers=progress.hammers??0,hammerCost=HAMMER_COSTS[lv];
  popup.innerHTML=`<button class="close round-button" id="bed-close" aria-label="Tutup">×</button><div class="kxp"><div class="kxp-left"><div class="kxp-stage"><span class="evo"><img class="bug-popup-art" src="${rootAsset(BED_CARDS[id]??BED_CARDS.daun!)}" alt="${bed!.name}"/></span></div><strong>${owned?"LEVEL "+lv:"LOCKED"}</strong></div><div class="kxp-right"><h2>${bed!.name} · Lv. ${lv}/5</h2><p><b>NATURE DEFENSE:</b> ${BED_DEFENSE[id].map(n=>n.toUpperCase()).join(" + ")}</p><p>🪙 ${coins} · 🔨 ${hammers} · −${(lv-1)*5}% Sleep drain dari upgrade</p>${owned?`<button class="primary" id="bed-equip">${progress.selectedBed===id?"EQUIPPED":"EQUIP"}</button>${cost===undefined?"<p>MAX LEVEL</p>":`<button class="secondary" id="bed-upgrade" ${coins<cost||hammers<(hammerCost??0)?"disabled":""}>UPGRADE · 🪙 ${cost} + 🔨 ${hammerCost}</button><small>Hammer: ${hammers}/${hammerCost} · Coins: ${coins}/${cost}</small><small>−5% Sleep drain tambahan · Hammer dari Night Adventure</small>`}`:`<button class="primary" id="bed-buy" ${hammers<bedPrices[id]?"disabled":""}>UNLOCK · 🔨 ${bedPrices[id]}</button>`}</div></div>`;
  popup.querySelector<HTMLButtonElement>("#bed-close")!.onclick=()=>popup.close();
  const buy=popup.querySelector<HTMLButtonElement>("#bed-buy");if(buy)buy.onclick=()=>{if(bedsOwned().includes(id)||(progress.hammers??0)<bedPrices[id])return;progress.hammers=(progress.hammers??0)-bedPrices[id];bedsOwned().push(id);rewardPopup("BED BARU!",popup.querySelector("img")?.outerHTML??"🛏️","Penjaga baru terbuka");progress.selectedBed=id;refreshWorld();layoutScene();save();refreshWallet();chooseBed();render();};
  const equip=popup.querySelector<HTMLButtonElement>("#bed-equip");if(equip)equip.onclick=()=>{if(!bedsOwned().includes(id))return;progress.selectedBed=id;save();refreshWorld();layoutScene();chooseBed();render();equipPulse(popup.querySelector("#bed-equip"));};
  const upgrade=popup.querySelector<HTMLButtonElement>("#bed-upgrade");if(upgrade)upgrade.onclick=()=>{if(!bedsOwned().includes(id))return;const lv=currentBedLevel(id),cost=BED_COSTS[lv];if(cost===undefined)return;const result=hammerUpgrade(lv,progress.coins??0,progress.hammers??0,cost);if(!result)return;progress.coins=result.coins;progress.hammers=result.hammers;(progress.bedLevels??={})[id]=result.level;save();refreshWallet();chooseBed();render();rewardPopup("LEVEL UP",`<img src="${rootAsset(BED_CARDS[id]??BED_CARDS.daun!)}" alt=""/>`,`${bed!.name} · Level ${result.level}`);};
 }
 render();popup.showModal();
}
function chooseMap() { chooseLevel(); }
function remove(e: Entity) {
  e.used = true;
  document.querySelector(`[data-leaf-actions="${e.id}"]`)?.remove();
  e.el.remove();

  entities = entities.filter((x) => x !== e);
  if (drag?.entity === e) cancelDrag();
  if (e.type === "frog") $("#branch").hidden = true;
}
function clearEntities() {
  for (const e of [...entities]) remove(e);
  $("#objects").querySelectorAll(".fixed-side-branch,.branch-fall").forEach(el=>el.remove());
  drag = null;

}
function beginReady(seconds: number) {
  state = "ready";
  $("#weather-effects").classList.add("frozen");
  readyTime = seconds;
  $("#ready-cue").hidden = false;
  $("#ready-cue").textContent = Math.ceil(seconds).toString();
  last = performance.now();
}
let branchY=65;
let testBugCursor=0;

function start(level = selected) {
  if (!ready) return;
  clearTimeout(toastTimer);
  $("#toast").classList.remove("show");
  selected = 1; void level;
  progress.selectedMap=currentRoadMap();
  refreshWorld();
  clearEntities();
  runLoot={};newRunBugs.clear();challengeFeeds=0;repelReady=0;testBugCursor=0;branchY=32+Math.random()*36;
  for(const x of [18,82]){const b=document.createElement("span");b.className="fixed-side-branch";b.style.left=x+"%";b.style.top=(branchY+3)+"%";$("#objects").append(b);}
  runId = crypto.randomUUID();
  run = new CountdownRun(selected, bank, true);
  director = new ObstacleDirector(selected, Math.random, true);
  camera = new CameraDirector();
  idle = 0;
  wakeTime = 0;
  hitTimes = [];
  combo = 0; lastFeedAt = -100; calmCooldown = 0; noise = 0; feverUntil = 0; lastKinds = []; comboBar(0,false);
  caught = 0; cleared = 0; bestCombo = 0; score = 0; sessionCoins=0;
  resetEvents();
  document.body.classList.remove("awake");
  document.body.classList.add("in-game");
  $("#home").hidden = true;
  $("#home-nav").hidden = true;
  $("#custom-home-menu").hidden=true;
  $("#shop-open").hidden = true;
  $("#inventory-open").hidden=true;$("#night-open").hidden=true;$("#achievement-open").hidden=true;
  $("#mission-panel").hidden=true;
  $("#hud").hidden = false;
  $<HTMLButtonElement>("#profile").disabled = true;
  $<HTMLButtonElement>("#map-select").disabled = true;
  $("#hint").textContent = "Klik atau geser gangguan. Jaga Gimiy tetap tidur.";
  void scene?.startGameplay();
  if (!progress.reduced) { const warm = Object.keys(bugAnimations); warm.forEach((kind,i)=>window.setTimeout(()=>{if(state!=="home"&&!progress.reduced)loadBugFrames(kind);},i*160)); }
  beginReady(3);
  refreshProfile();
  updateHUD();
  tone(330);
}
let stopPractice:(()=>void)|undefined;
function home() {
  stopPractice?.();stopPractice=undefined;
  clearTimeout(toastTimer);
  $("#toast").classList.remove("show");
  state = "home";
  activeChallenge=undefined;
  resetEvents();
  modal.close();
  clearEntities();
  selected = levelFor(progress.xp);
  $("#ready-cue").hidden = true;
  $("#home").hidden = false;
  $("#home-nav").hidden = false;
  $("#custom-home-menu").hidden=false;
  $("#shop-open").hidden = false;
  $("#inventory-open").hidden=false;$("#night-open").hidden=false;$("#achievement-open").hidden=false;
  $("#mission-panel").hidden=false;
  $("#hud").hidden = true;
  $<HTMLButtonElement>("#profile").disabled = false;
  $<HTMLButtonElement>("#map-select").disabled = !ready;
  document.body.classList.remove("awake", "in-game");
  $("#stage").style.transform = "scale(1)";
  scene?.resetSleep();
  refreshProfile();
}
let pauseFrom: State = "playing";
function freeze() {
  pauseFrom = state;
  state = "paused";
  $("#weather-effects").classList.add("frozen");

  cancelDrag();
  $("#ready-cue").hidden = true;
}
function pause() {
  if (state !== "playing" && state !== "ready") return;
  freeze();
  dialog(
    "Mimpinya aman",
    `<p>Waktu, gangguan, dan Sleep dijeda sampai kamu melanjutkan.</p><button class="primary" id="resume">Lanjutkan mimpi</button><button class="secondary" id="leave">Kembali ke hutan</button>`,
  );
  $("#resume").onclick = () => modal.close();
  $("#leave").onclick = home;
}
modal.addEventListener("close", () => {
  if (modal.open) return;
  if (state === "paused") {
    idle = 0;
    beginReady(pauseFrom === "ready" ? Math.max(1, readyTime) : 1);
  } else if (state === "result") home();
});
function finish() {
  if (state !== "playing") return;
  clearEntities();
  resetEvents();
  if (run.outcome === "success") {
    progress.completed = [
      ...new Set([...(progress.completed ?? []), run.level]),
    ];
    save();
    tone(740);
    results();
    openAlbumChest(comingSoonCount,comingSoonGroups,n=>comingSoonArt[n]??"",coins=>{progress.coins=(progress.coins??0)+coins;progress.lifetimeCoins=(progress.lifetimeCoins??0)+coins;save();refreshWallet(false);});
  } else if (run.awake) {
    state = "waking";
    wakeTime = 0;
    document.body.classList.add("awake");
    scene?.startWake();
    $("#hint").textContent = "Gimiy bangun. Poin tetap tersimpan.";
    tone(220);
  }
}
function results() {
  if(state==="result")return;
  state = "result";
  const challenge=activeChallenge,passed=!!challenge&&challengePassed(challenge,run.seconds,run.sleep,Object.values(runLoot).reduce((a,b)=>a+b,0),challengeFeeds);
  if(challenge&&passed){const done=clearedChallenges();if(!done.includes(challenge.id)){done.push(challenge.id);try{localStorage.setItem("gimiy-challenge-clears",JSON.stringify(done));}catch{}progress.coins=(progress.coins??0)+challenge.reward;progress.lifetimeCoins=(progress.lifetimeCoins??0)+challenge.reward;sessionCoins+=challenge.reward;}}
  const finalScore = score + Math.floor(run.seconds)*10;
  const record = finalScore > (progress.bestScore ?? 0);
  if(finalScore>=10000)grantGems("score10000",5);
  if(finalScore>=50000)grantGems("score50000",20);
  progress.best = Math.max(progress.best, Math.floor(run.seconds));
  progress.bestScore = Math.max(progress.bestScore ?? 0, finalScore);
  progress.runsFinished=(progress.runsFinished??0)+1;progress.recordCombo=Math.max(progress.recordCombo??0,bestCombo);
  addPoints(finalScore);
  save();
  const stats = [{label:"Best Combo",value:bestCombo,prefix:"×"},{label:"XP",value:run.points,prefix:"+"},{label:"Coin",value:sessionCoins,prefix:"+"},{label:"Disturb",value:cleared,prefix:""}];
  dialog(challenge?(passed?"CHALLENGE COMPLETE":"TRY AGAIN"):"LET ME SLEEP!", `<div class="end-summary"><section class="end-score-panel"><p>${challenge?(passed?"Sweet dreams!":"Objective not completed."):"You woke up Gimiy."}</p><small>FINAL SCORE</small><strong class="final-score" data-count="${finalScore}">${finalScore.toLocaleString("en-US")}</strong><p class="result-time">Survival Time · ${format(run.seconds)}</p>${record?'<span class="new-record">NEW HIGH SCORE</span>':""}<div class="end-stats compact-end-stats">${stats.map(({label,value,prefix})=>`<div><small>${label}</small><strong data-count="${value}" data-prefix="${prefix}">${prefix}${value}</strong></div>`).join("")}</div><button id="again" class="primary">PLAY AGAIN</button><button id="back-home" class="secondary">MAIN MENU</button></section></div>`);
  const loot=document.createElement("section");loot.className="end-loot-section";loot.innerHTML=`<h3>ITEMS COLLECTED</h3><div class="run-loot">${Object.entries(runLoot).map(([key,count])=>`<div class="kx-card kx-${rarityOf({key})}"><span class="loot-art"><img src="${bugPreviewSrc(key)}" alt=""/><strong class="asset-count">x${count}</strong></span></div>`).join("")}<div class="kx-card kx-gold"><span class="loot-art">${uiIcon("coin")}<strong class="asset-count">x${sessionCoins}</strong></span></div></div>`;const summary=modal.querySelector<HTMLElement>(".end-summary")!;summary.append(loot);const cards=Array.from(loot.querySelectorAll<HTMLElement>(".run-loot>div"));const columns=Math.min(6,Math.max(3,Math.ceil(Math.sqrt(cards.length*1.6))));const rows=Math.ceil(cards.length/columns);const grid=loot.querySelector<HTMLElement>(".run-loot")!;grid.style.setProperty("--loot-cols",String(columns));grid.style.setProperty("--loot-rows",String(rows));
  if(!progress.reduced)cards.filter(card=>!card.hidden).forEach((card,i)=>{card.animate([{opacity:0,transform:"perspective(500px) rotateY(-90deg) scale(.8)"},{opacity:1,transform:"perspective(500px) rotateY(12deg) scale(1.06)",offset:.75},{opacity:1,transform:"perspective(500px) rotateY(0deg) scale(1)"}],{duration:450,delay:i*180,fill:"both",easing:"ease-out"});});
  if(!progress.reduced){const start=performance.now();const counters=Array.from(modal.querySelectorAll<HTMLElement>("[data-count]"));counters.forEach(el=>el.textContent=(el.dataset.prefix??"")+"0");function countFrame(now:number){if(!modal.open||state!=="result")return;const t=Math.min(1,(now-start)/1200),ease=1-Math.pow(1-t,3);for(const el of counters)el.textContent=(el.dataset.prefix??"")+Math.round(Number(el.dataset.count)*ease).toLocaleString("en-US");if(t<1)requestAnimationFrame(countFrame);}requestAnimationFrame(countFrame);}
  modal.classList.add("end-dialog");
  modal.addEventListener("close",()=>modal.classList.remove("end-dialog"),{once:true});
  $("#again").onclick = () => { modal.classList.remove("end-dialog"); home();openChallenges(); };
  $("#back-home").onclick = home;
  refreshProfile();
  if(newRunBugs.size){const keys=[...newRunBugs];newRunBugs.clear();revealRoadBugs(keys.map(key=>({icon:`<img src="${bugPreviewSrc(key)}" alt=""/>`,name:BUG_CARDS[bugKeys.indexOf(key as typeof bugKeys[number])]?.[0]??key,count:1,key})),"NEW BUG COLLECTED!");}
}
function updateHUD() {
  $("#sleep-label").textContent = sleepLabel(run.sleep);
  const face=$<HTMLImageElement>("#sleep-face"), stage=Math.min(5,Math.max(1,5-Math.ceil(run.sleep/20)+1)); const faceSrc=base+"gimmy/ui/sleep/cozy-0"+stage+".png"; if(face.getAttribute("src")!==faceSrc)face.src=faceSrc;
  $("#sleep-fill").style.width = `${run.sleep}%`;
  $("#sleep-fill").classList.toggle("danger", run.sleep < 25);
  $(".sleep-track").setAttribute(
    "aria-valuenow",
    Math.ceil(run.sleep).toString(),
  );
  $("#sleep-number").textContent = Math.ceil(run.sleep).toString();
  $("#sleep-bar-value").textContent = `${Math.ceil(run.sleep)} / 100`;
  $("#risk").textContent = activeChallenge?`${Math.ceil(Math.max(0,activeChallenge.duration-run.seconds))}s · ${activeChallenge.objective==="feed"?challengeFeeds+"/"+activeChallenge.target+" feed":activeChallenge.objective==="collect"?Object.values(runLoot).reduce((a,b)=>a+b,0)+"/"+activeChallenge.target+" bugs":activeChallenge.objective}`:noise > 70 ? "Hutan berisik! Tenangkan Gimiy." :
    run.sleep < 25
      ? "Gimiy gelisah. Cari makanan!"
      : "Jaga mimpinya selama mungkin";
  $("#run-points strong").textContent = progress.xp.toString();
  $("#earned").textContent = `+${run.points} sesi ini`;

}
function mosquitoLanded(e:Entity){return (run.seconds-e.born)/e.max>=.56;}
function spawn(type: Kind, lifetime = 6, lane = Math.floor(Math.random() * 3)) {
  if(type==="snail")lifetime*=2;else if(type==="stag")lifetime=Math.max(18,lifetime*3.4);
  const side=preferredSide(lane,entities),same=entities.filter(e=>(e.startX<50?-1:1)===side);
  const x=type==="gecko"?50:side<0?18:82;
  const nominalY=type==="spider"?16:type==="ant"||type==="termite"?78:type==="grasshopper"||type==="frog"?61:type==="caterpillar"?28:34;
  // Place the second visitor in a different vertical lane.
  const y=type==="gecko"?10:["ant","termite","caterpillar","snail"].includes(type)?branchY:type==="frog" ? 86 : type==="leaf" ? 15 + Math.random()*9 : same.length?(same[0].y<48?70:24):nominalY;
  const el = document.createElement("button");
  el.className = `entity ${type}`;
  if((bugKeys as readonly string[]).includes(type)){const st=stageOf(masteryFor(type).level);if(st>1)el.classList.add(`evo${st}`);}
  if(type==="leaf") el.style.setProperty("--leaf-size", (0.75 + Math.random()*0.65).toFixed(2));
  el.innerHTML = `${["ant","termite","caterpillar"].includes(type)?`<span class="branch-walkers">${Array.from({length:type==="caterpillar"?1:4},()=>bugArt(type,true)).join("")}</span>`:bugArt(type, true)}<span class="entity-time"></span><span class="gesture-cue">${type==="frog"||type==="gecko"?"0/"+PREDATORS[type].hunger+" · DRAG BUG":gestureLabels[gestureFor(type)]}</span>`;
  const e: Entity = {
    id: ++serial,
    type,
    x,
    y,
    startX: x,
    startY: y,
    born: run.seconds,
    due: run.seconds + lifetime,
    max: lifetime,
    el,
    used: false,
    armor: type === "beetle" ? 1 : 0,
  };
  el.setAttribute(
    "aria-label",
    type === "leaf"
      ? "Usir daun"
      : type === "frog"
        ? "Katak — ketuk ranting"
        : isDisturbance(type) ? `Usir ${EXTRA_BUG_NAMES[type]}` : `Beri makan ${bugNames[type]}`,
  );

  $("#objects").append(el);
  entities.push(e);
  if (type === "frog") $("#branch").hidden = true;
  $("#hint").textContent = `${EXTRA_BUG_NAMES[type] ?? (type === "frog" ? "Katak" : type === "leaf" ? "Daun" : bugNames[type as Bug])} · ${gestureLabels[gestureFor(type)]}`;
  el.onpointerdown = (ev) => {
    if (state !== "playing" || drag || type==="frog" || type==="gecko" || (practice.active&&practice.slash)) return;
    ev.preventDefault();
    idle = 0;
    drag = {
      entity: e,
      pointer: ev.pointerId,
      x: ev.clientX,
      y: ev.clientY,
      moved: false,
      began: performance.now(),
    };
    el.setPointerCapture(ev.pointerId);
    el.classList.add("held");
  };
  el.onpointermove = (ev) => {
    if (!drag || drag.entity !== e || drag.pointer !== ev.pointerId) return;
    if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 8)
      drag.moved = true;
    if (drag.moved && !["ant","termite","caterpillar"].includes(type)) {
      const r = $("#stage").getBoundingClientRect();
      e.x = ((ev.clientX - r.left) / r.width) * 100;
      e.y = ((ev.clientY - r.top) / r.height) * 100;
      position(e);
    }
  };
  el.onpointerup = (ev) => {
    syncInputTime();
    if (!drag || drag.entity !== e || drag.pointer !== ev.pointerId) return;
    const d = drag;
    drag = null;
    el.classList.remove("held");
    idle = 0;
    const gesture = gestureFor(type);
    const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
    const threshold = Math.max(28, Math.min(48, $("#shell").clientWidth * 0.045));
    const category=categoryOf(type),bounds=$("#stage").getBoundingClientRect();const px=(ev.clientX-bounds.left)/bounds.width*100,py=(ev.clientY-bounds.top)/bounds.height*100;
    const predator=category&&d.moved?entities.find(v=>(v.type==="frog"||v.type==="gecko")&&!v.used&&PREDATORS[v.type].eats.includes(category)&&Math.hypot(px-v.x,py-v.y)<20):undefined;
    if(predator){if(practice.active){remove(e);remove(predator);return;}remove(e);rewardBug(type,2,80);challengeFeeds++;const key=predator.type as keyof typeof PREDATORS,n=(predatorMeals.get(predator)??0)+1;predatorMeals.set(predator,n);if(n>=PREDATORS[key].hunger){remove(predator);healSleep(5);addScore(150);toast("Predator kenyang!");}else{predator.due=Math.max(predator.due,run.seconds+8);const cue=predator.el.querySelector(".gesture-cue");if(cue)cue.textContent=n+"/"+PREDATORS[key].hunger;toast(n+"/"+PREDATORS[key].hunger+" Feeding");}updateHUD();return;}
    if(type==="frog"||type==="gecko"){toast("Drag a bug to feed");position(e);return;}
    if (["ant","termite","caterpillar"].includes(type)?Math.hypot(dx,dy)>=threshold:gestureMatches(gesture, dx, dy, performance.now()-d.began, threshold)) resolve(e, true);
    else { toast(gestureLabels[gesture]); position(e); }

  };
  el.onpointercancel = cancelDrag;
  el.onlostpointercapture = () => {
    if (drag?.entity === e) cancelDrag();
  };
  el.onclick = (ev) => {
    syncInputTime();
    if (ev.detail === 0 && state === "playing") {
      if(type==="frog"||type==="gecko")return;
      if (gestureFor(type) === "tap" || gestureFor(type) === "double") resolve(e, true);
      else toast(gestureLabels[gestureFor(type)]);
    }
  };
  position(e);
  return e;
}
function syncInputTime() {
  if (landscapeBlocked()) return;
  if (state === "playing") {
    const now = performance.now(),
      dt = (now - last) / 1000;
    last = now;
    if (dt > 2) pause();
    else if (dt > 0) simulate(dt);
  }
}

function position(e: Entity) {
  e.el.classList.toggle("faces-right", e.type !== "leaf" && e.x < 50);
  for(const sprite of e.el.querySelectorAll<HTMLImageElement>("[data-bug-animation]")) {
  const type = sprite?.dataset.bugAnimation;
  if (sprite && type) {
    if (!progress.reduced && (!animatedBugs.has(type) || bugRetryAt.has(type))) loadBugFrames(type);
    const frames = animatedBugs.get(type);
    const anim = bugAnimations[type];
    if (frames?.length && anim) {
      const elapsed = progress.reduced ? 0 : Math.max(0, run.seconds - e.born);
      const frame = frames[type==="mosquito"?(mosquitoLanded(e)?3:Math.floor(elapsed*anim.fps)%3):Math.floor(elapsed * anim.fps) % frames.length];
      if (sprite.src !== frame.src) sprite.src = frame.src;
    }
  }
  }
  e.el.classList.toggle("over-character",drag?.entity===e&&obscuresCharacter(e.x,e.y));
  e.el.style.left = `${e.x}%`;
  e.el.style.top = `${e.y}%`;
  e.el.style.setProperty(
    "--life",
    `${Math.max(0, (e.due - run.seconds) / e.max) * 100}%`,
  );
  e.el.classList.toggle("imminent", e.due - run.seconds < 1.3);
}
function cancelDrag() {
  if (drag) {
    drag.entity.el.classList.remove("held");
    drag = null;
  }
}
function resolve(e: Entity, success: boolean) {
  if (e.used || state !== "playing" || (success&&(e.type==="frog"||e.type==="gecko"||e.type==="fly"||(e.type==="mosquito"&&!mosquitoLanded(e))))) return;
  if(practice.active){if(!success)return;if(e.armor){e.armor--;e.el.classList.add("cracked");return;}remove(e);return;}
  if (success && e.armor) {
    e.armor--;
    e.el.classList.add("cracked");
    toast(isDisturbance(e.type) ? `Klik lagi ${e.armor + 1} kali untuk mengusir!` : "Kumbang terbalik! Tangkap sekali lagi.");
    tone(310);
    return;
  }
  if(success&&["ant","termite","caterpillar"].includes(e.type)&&!progress.reduced){const layer=$("#objects"),bounds=layer.getBoundingClientRect();e.el.querySelectorAll<HTMLImageElement>(".branch-walkers img").forEach((img,i)=>{const rect=img.getBoundingClientRect(),ghost=img.cloneNode(true) as HTMLImageElement;ghost.className="individual-bug-fall";Object.assign(ghost.style,{position:"absolute",left:(rect.left-bounds.left)+"px",top:(rect.top-bounds.top)+"px",width:rect.width+"px",height:rect.height+"px",pointerEvents:"none",zIndex:"20"});layer.append(ghost);const anim=ghost.animate([{transform:"translateY(0)",opacity:1},{transform:"translateY(160px) rotate(50deg)",opacity:0}],{duration:550,delay:i*110,fill:"both"});anim.onfinish=()=>ghost.remove();});}
  remove(e);
  if (success) {
    if (isDisturbance(e.type)) {
      cleared++; progress.totalCleared=(progress.totalCleared??0)+1;rewardBug(e.type,3,50);
      tone(330);
      $("#hint").textContent = "Mimpinya aman. Tetap perhatikan hutan.";
    } else {
      const fx = document.createElement("img");
      fx.className = "feeding-bug";
      fx.src = `${base}gimmy/bugs/${e.type}.webp`;
      fx.style.left = `${e.x}%`;
      fx.style.top = `${e.y}%`;
      $("#objects").append(fx);
      if (!progress.reduced)
        requestAnimationFrame(() => {
          const r = $("#character-anchor").getBoundingClientRect(),
            s = $("#stage").getBoundingClientRect();
          fx.style.transform = `translate(${r.left + r.width / 2 - (s.left + (s.width * e.x) / 100)}px,${r.top + r.height * 0.55 - (s.top + (s.height * e.y) / 100)}px) scale(.25)`;
          fx.style.opacity = "0";
        });
      window.setTimeout(() => fx.remove(), 300);
      combo = run.seconds - lastFeedAt <= 7 ? combo + 1 : 1;
      lastFeedAt = run.seconds;
      caught++; const masterySleep=rewardBug(e.type,2,100+Math.min(combo,20)*10,combo%5===0?10:0); bestCombo = Math.max(bestCombo, combo);
      bedPower(e.type);
      if(combo%8===0){feverUntil=Math.max(feverUntil,run.seconds+8);tone(990);}else tone(440+Math.min(combo,16)*35);
      comboBar(combo,run.seconds<feverUntil);
      const bonus = combo >= 3 ? 3 : 0;
      healSleep((foodValue[e.type] + bonus) * 0.5*(1+accessoryEffect(equipped().pillow,accessoriesOwned(),categoryOf(e.type),"recovery")));
      noise = Math.max(0, noise - 5);
      if (bonus) { toast(`Sweet Dream Combo ×${combo} · +${bonus} bonus!`); tone(760); }
      scene?.feed();
      save();
      toast(bonus ? `Sweet Dream Combo ×${combo}!` : `${bugNames[e.type]} · +${((foodValue[e.type] * 0.5+masterySleep)*sleepStats().heal).toFixed(1)} Sleep`);
      tone(520);
    }
  }
  updateHUD();
}
// Advance to each impact timestamp before banking a checkpoint or completing the run.
function simulate(dt: number) {
  let remaining = dt;
  if(practice.active){run.sleep=100;updateHUD();return;}
  while (remaining > 1e-8 && state === "playing") {
    updateEvents();
    const stats=sleepStats();
    for (const req of director.update(run.seconds, entities)) {
      if(activeChallenge?.id==="forest-1"&&entities.length)continue;
      const pool=activeChallenge?.bugs??unlockedMapBugs(progress.selectedMap??"forest",clearedChallenges());const type:Kind=activeChallenge?pickChallengeBug(activeChallenge):pool[testBugCursor++ % pool.length]!;
      spawn(type, (activeChallenge?.id==="forest-1"?Math.max(9,req.lifetime):req.lifetime) * stats.reaction*(1+accessoryEffect(equipped().hat,accessoriesOwned(),categoryOf(type),"reaction")), req.lane);
    }
    const visitor=activeChallenge?.predator??(!activeChallenge?MAP_PREDATOR[progress.selectedMap??"forest"]:undefined);if(visitor&&run.seconds>=3&&challengeFeeds<(activeChallenge?.target??5)&&!entities.some(e=>e.type===visitor))spawn(visitor,24,1);
    const due = Math.min(run.duration,activeChallenge?.duration??Infinity, ...entities.map((e) => e.due));
    const step = Math.max(
      0,
      Math.min(remaining, 1 / 60, due - run.seconds, run.remaining),
    );
    const picked=progress.selectedBed??"daun",bed=bedsOwned().includes(picked)?picked:"daun";
    const outfit=equipped().outfit;if(run.seconds>=repelReady){const x=entities.find(e=>e.due-run.seconds<1&&accessoryEffect(outfit,accessoriesOwned(),categoryOf(e.type),"repel")>0);if(x){repelReady=run.seconds+18;repelFx("✦",x.el,!!progress.reduced);remove(x);}}
    const end = run.seconds + step;
    const impacts = entities.filter((e) => e.due <= end + 1e-8);
    const damage = impacts.reduce(
      (sum, e) =>
        sum +
        bugDamage(e.type,e.type in damageFor ? damageFor[e.type as keyof typeof damageFor] : isDisturbance(e.type)?10:0,ownedBugLevels())*(1-accessoryEffect(equipped().blanket,accessoriesOwned(),categoryOf(e.type),"shield")),
      0,
    );

    for (const e of impacts) remove(e);
    const protectedNow = run.seconds < shieldUntil;
    const weatherDamage = (weather === "rain" ? 1.2 : weather === "thunder" ? 2.6 : weather==="wind"?.8:weather==="heat"?1.4:weather==="cold"?1.3:0)*(activeChallenge&&weather!=="clear"&&weather!=="thunder"?INTENSITY[activeChallenge.weather[weather]??"none"]:1);
    run.step(step, protectedNow ? 0 : damage*stats.damage + step*((activeChallenge?challengeNatureDamage(activeChallenge,bed,currentBedLevel(bed)):weatherDamage*weatherFactor(bed,currentBedLevel(bed),weather)) + (noise > 70 ? 0.9 : 0)),stats.drain);

    remaining -= step;
    idle += step;
    noise = Math.max(0, noise - step * 1.7);
    calmCooldown = Math.max(0, calmCooldown - step);
    if (damage && !protectedNow) {
      hurtFx(!!progress.reduced);
      combo = 0;
      noise = Math.min(100, noise + damage * 1.2);
      hitTimes = hitTimes.filter((t) => run.seconds - t <= 1);
      hitTimes.push(run.seconds);
      if (hitTimes.length >= 2)
        director.nextThreat = Math.max(director.nextThreat, run.seconds + 0.8);
      toast(`Hutan berisik · −${(damage * stats.damage * (run.seconds < 30 ? 0.20 : 0.36)).toFixed(1)} Sleep`);
    }
    for (const e of entities) {
      if (drag?.entity !== e) {
        const t = Math.min(1, (run.seconds - e.born) / e.max);
        if (e.type === "leaf") {
          const wave = t * Math.PI * (2 + e.id % 3) + e.id * 0.7;
          const sway = 4.5 + (e.id % 3);
          e.x = e.startX + Math.sin(wave) * sway;
          e.y = e.startY + (76-e.startY)*t*0.45;
          const art = e.el.querySelector<HTMLImageElement>(".falling-leaf-art");
          if (art && !progress.reduced) {
            const flip = Math.cos(wave) < 0 ? -1 : 1;
            art.style.transform = `rotate(${Math.sin(wave) * 34}deg) scaleX(${flip})`;
          }
        } else if (e.type === "spider") {
          e.y = e.startY + (Math.min(70,e.startY+18)-e.startY)*t;
        } else if (e.type === "ant") {
          e.x = e.startX + (e.startX<50?7:-7)*t; e.y = e.startY;
        } else if (e.type === "termite") {
          e.x = e.startX + (e.startX<50?7:-7)*t; e.y = e.startY;
        } else if (e.type === "caterpillar") {
          e.x = e.startX + (e.startX<50?7:-7)*t; e.y = e.startY;
        } else if (e.type === "grasshopper") {
          e.x = e.startX + (e.startX<50?7:-7)*t; e.y = e.startY - Math.abs(Math.sin(t * Math.PI * 4)) * 8;
        } else if(e.type==="mosquito"){if(mosquitoLanded(e)){e.x=50;e.y=52;}else{const p=t/.56;e.x=e.startX+(50-e.startX)*p+Math.sin(t*53)*9*(1-p);e.y=e.startY+(52-e.startY)*p+Math.sin(t*77)*8*(1-p);}} else if(e.type==="gecko"){e.x=50;e.y=10+Math.min(1,t*4)*12;} else if(e.type==="snail"){e.x=e.startX+(e.startX<50?1:-1)*t*3;e.y=branchY;} else if(e.type==="stag"){const creep=Math.min(1,Math.floor(t*45)/44);e.x=e.startX+(50-e.startX)*creep;e.y=e.startY+(55-e.startY)*creep+Math.sin(t*90)*.35;} else if(e.type==="fly"){const s=run.seconds-e.born;e.x=50+Math.sin(s*4.6+Math.sin(s*2.1))*29;e.y=39+Math.cos(s*6.1)*17;} else if(e.type==="bee"){const s=run.seconds-e.born;e.x=e.startX+(e.startX<50?1:-1)*Math.min(20,s*3)+Math.sin(s*5)*3;e.y=e.startY+Math.sin(s*7)*3+Math.cos(s*2)*4;} else if(e.type==="wasp"){const s=run.seconds-e.born;e.x=e.startX+(e.startX<50?1:-1)*12+Math.sin(s*2.8)*10;e.y=e.startY+Math.sin(s*5.3)*5;} else if(e.type==="dragonfly"){const s=run.seconds-e.born;const p=(s*.58)%2;const glide=p<1?p:2-p;e.x=14+72*glide;e.y=e.startY+Math.sin(s*1.7)*4;} else if(e.type==="firefly"){const s=run.seconds-e.born;e.x=e.startX+Math.sin(s*1.4)*7;e.y=e.startY+Math.cos(s*1.1)*6;e.el.style.opacity=String(.7+.3*Math.sin(s*3)**2);} else if (e.type === "cricket" || e.type === "stinkbug") {
          e.x = e.startX;
          e.y = e.startY;
        } else if (e.type !== "frog")
          e.x = e.startX + Math.sin((run.seconds - e.born) * Math.min(7, 1.5 + run.seconds / 35) + e.id) * 3;
      }
      if(drag?.entity!==e){if(!["mosquito","gecko","fly","stag","bee","wasp","dragonfly","firefly"].includes(e.type))e.x=peripheralX(e.startX<50?-1:1,e.x);e.y=Math.max(10,Math.min(e.type==="frog"?86:76,e.y));}e.el.classList.toggle("mosquito-landed",e.type==="mosquito"&&mosquitoLanded(e));
      position(e);
    }
    if(activeChallenge&&run.seconds>=activeChallenge.duration&&run.sleep>0){clearEntities();results();break;}
    if (run.outcome !== "playing") {
      updateHUD();
      finish();
      break;
    }
    if (step === 0 && !impacts.length) break;
  }
  updateHUD();
}
function layoutScene() {
  const w = $("#shell").clientWidth,
    h = $("#shell").clientHeight,
    scale = Math.max(w / 976, h / 1098),
    bw = 976 * scale,
    bh = 1098 * scale;
  const focal = 0.5,
    left = (w - bw) * focal,
    top = (h - bh) * 0.5;
  const x = left + bw * 0.5,
    y = h * 0.56;
  const a = $("#character-anchor");
  const ch = Math.min(h * 0.42, 400),
    cw = Math.min(w * 0.8, ch * 2.1);
  a.style.cssText = `left:${x}px;top:${y}px;width:${cw}px;height:${ch}px`;
  $("#stage").style.transformOrigin = `${x}px ${y}px`;
  scene?.resize();
}
const mobileScreen=matchMedia("(pointer: coarse), (any-pointer: coarse)");
const portraitScreen=matchMedia("(orientation: portrait)");
function landscapeBlocked(){return mobileScreen.matches&&portraitScreen.matches;}
async function requestLandscape(fullscreen:boolean){
  if(!mobileScreen.matches)return;
  const orientation=screen.orientation as (ScreenOrientation & {lock?:(mode:"landscape")=>Promise<void>})|undefined;
  if(fullscreen&&!document.fullscreenElement&&document.documentElement.requestFullscreen){
    try{await document.documentElement.requestFullscreen();}catch{}
  }
  try{await orientation?.lock?.("landscape");}catch{}
  syncLandscape();
}
function syncLandscape(){
  const blocked=landscapeBlocked();
  $("#landscape-gate").hidden=!blocked;
  document.body.classList.toggle("landscape-blocked",blocked);
  if(blocked)cancelDrag();
  last=performance.now();
  layoutScene();
}
$("#landscape-enter").onclick=()=>{void requestLandscape(true);};
portraitScreen.addEventListener("change",syncLandscape);
mobileScreen.addEventListener("change",syncLandscape);
document.addEventListener("fullscreenchange",syncLandscape);
$("#play").onclick = () => {if(landscapeBlocked()){void requestLandscape(true);return;}openChallenges();};
type TutorialStep={target:string;title:string;body:string};
const TUTORIAL_STEPS:TutorialStep[]=[
 {target:"#home",title:"WELCOME TO GIMIY",body:"Gimiy adalah tarsius kecil yang ingin tidur nyenyak. Bantu dia menghadapi serangga dan gangguan alam."},
 {target:"#profile",title:"PLAYER PROFILE",body:"Lihat nama, avatar, level dan XP. XP bertambah saat bermain."},
 {target:"#coin-wallet",title:"YOUR WALLET",body:"Coin untuk upgrade Bugs dan unlock Accessories. Gem untuk hadiah atau item di Shop. Hammer untuk Bed. Ticket untuk Night Adventure."},
 {target:"#map-select",title:"JOURNEY MAP",body:"Kumpulkan score untuk membuka hadiah, Bugs dan lokasi baru. Setiap lokasi punya serangga yang berbeda."},
 {target:"#mission-open",title:"MISSIONS",body:"Selesaikan misi harian dan seasonal untuk mendapatkan Coin, Gem dan hadiah tambahan."},
 {target:"#daily-gift-open",title:"DAILY GIFT",body:"Ambil hadiah harian gratis ketika tersedia. Kembali lagi saat periode hadiah berikutnya."},
 {target:"#inventory-open",title:"BUGS COLLECTION",body:"Koleksi Bugs dengan menangani serangga saat bermain. Upgrade kartu duplikat untuk menambah Defense Power Flyer, Crawler, Jumper dan Invader."},
 {target:"#inventory-open",title:"BED COLLECTION",body:"Bed melindungi Gimiy dari Rain, Wind, Heat dan Cold. Pilih Bed sesuai tantangan, gunakan Hammer dan Coin untuk upgrade."},
 {target:"#inventory-open",title:"ACCESSORIES & SKIN",body:"Hat memperpanjang waktu reaksi, Blanket mengurangi damage, Pillow membantu pemulihan, Outfit menghalau Bugs. Skin untuk tampilan. Equipment tetap dipakai hingga diganti."},
 {target:"#shop-open",title:"SHOP",body:"Gunakan mata uang game untuk membeli item, Chest dan bantuan. Kamu juga bisa menemukan Daily Deals."},
 {target:"#night-open",title:"NIGHT ADVENTURE",body:"Mode petualangan malam. Tarik dan lepaskan Gimiy untuk melompat antarbatang, capai sarang dan kumpulkan Hammer."},
 {target:"#achievement-open",title:"ACHIEVEMENTS",body:"Selesaikan target jangka panjang dan milestone Challenge. Klaim hadiah ketika target tercapai."},
 {target:"#settings",title:"SETTINGS",body:"Atur kualitas grafis, suara, reduced motion, atau reset progres. Tutorial bisa diputar kembali di sini."},
 {target:"#play",title:"HOW TO PLAY",body:"Tekan Play, baca tantangan dan pilih satu Bed. Ketuk atau geser Bugs sesuai petunjuk. Jaga Sleep Meter di atas nol sampai objective selesai."},
 {target:"#play",title:"READY TO DREAM?",body:"Seret Bugs ke katak atau tokek untuk memberi makan. Gunakan Dream Fruit untuk memulihkan Sleep, Leaf Fan untuk menghalau gangguan dan Silent Bubble untuk perlindungan sementara. Bugs baru akan muncul bertahap dan kartu pertama dirayakan setelah bermain."}
];
function tutorialDone(){try{return localStorage.getItem("gimiy-tutorial-v1")==="done";}catch{return false;}}
let tutorialActive=false;
function startTutorial(){
 if(tutorialActive||state!=="home"||!ready)return;
 tutorialActive=true;modal.close();
 const overlay=document.createElement("div");overlay.className="tutorial-overlay";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
 overlay.innerHTML='<div class="tutorial-spot"></div><section class="tutorial-coach"><small class="tutorial-progress"></small><h2></h2><p></p><button class="secondary tutorial-prev">BACK</button><button class="primary tutorial-next">NEXT</button></section>';
 document.body.append(overlay);
 const coach=overlay.querySelector<HTMLElement>(".tutorial-coach")!,spot=overlay.querySelector<HTMLElement>(".tutorial-spot")!,next=overlay.querySelector<HTMLButtonElement>(".tutorial-next")!,prev=overlay.querySelector<HTMLButtonElement>(".tutorial-prev")!;
 let i=0;const app=$("#app");app.inert=true;
 const positionCoach=()=>{const target=document.querySelector<HTMLElement>(TUTORIAL_STEPS[i]!.target);const r=target?.getBoundingClientRect();const visible=!!r&&r.width>0&&r.height>0;spot.hidden=!visible;if(visible&&r){const pad=5;Object.assign(spot.style,{left:Math.max(0,r.left-pad)+"px",top:Math.max(0,r.top-pad)+"px",width:Math.min(innerWidth-Math.max(0,r.left-pad),r.width+pad*2)+"px",height:Math.min(innerHeight-Math.max(0,r.top-pad),r.height+pad*2)+"px"});const leftSide=r.left+r.width/2>innerWidth/2;coach.style.left=leftSide?"4vw":"auto";coach.style.right=leftSide?"auto":"4vw";}else{coach.style.left="50%";coach.style.right="auto";}coach.classList.toggle("centered",!visible);};
 const renderStep=()=>{const step=TUTORIAL_STEPS[i]!;overlay.querySelector(".tutorial-progress")!.textContent=(i+1)+" / "+TUTORIAL_STEPS.length+" · GETTING STARTED";coach.querySelector("h2")!.textContent=step.title;coach.querySelector("p")!.textContent=step.body;prev.disabled=i===0;next.textContent=i===TUTORIAL_STEPS.length-1?"LET'S PLAY":"NEXT";positionCoach();next.focus();};
 const finish=()=>{tutorialActive=false;app.inert=false;overlay.remove();window.removeEventListener("resize",positionCoach);startPractice();};
 prev.onclick=()=>{if(i>0){i--;renderStep();}};next.onclick=()=>{if(i<TUTORIAL_STEPS.length-1){i++;renderStep();}else finish();};window.addEventListener("resize",positionCoach);renderStep();
}
let slashPointer:number|null=null,slashX=0,slashY=0;
$("#stage").addEventListener("pointerdown",ev=>{if(!practice.active||!practice.slash||state!=="playing"||(ev.target as Element).closest(".entity"))return;slashPointer=ev.pointerId;slashX=ev.clientX;slashY=ev.clientY;});
window.addEventListener("pointermove",ev=>{if(!practice.active||!practice.slash||slashPointer!==ev.pointerId||state!=="playing")return;const dx=ev.clientX-slashX,dy=ev.clientY-slashY,len=dx*dx+dy*dy;if(len>0)for(const e of [...entities]){const r=e.el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,u=Math.max(0,Math.min(1,((x-slashX)*dx+(y-slashY)*dy)/len));if(Math.hypot(x-slashX-u*dx,y-slashY-u*dy)<Math.max(24,Math.min(r.width,r.height)/2))resolve(e,true);}slashX=ev.clientX;slashY=ev.clientY;});
window.addEventListener("pointerup",()=>slashPointer=null);window.addEventListener("pointercancel",()=>slashPointer=null);
function startPractice(){activeChallenge=undefined;start();practice.active=true;state="playing";$("#ready-cue").hidden=true;last=performance.now();stopPractice=runTutorial({entities:()=>entities.filter(e=>!e.used),spawn:(type,lane)=>{spawn(type as Kind,120,lane);},playing:()=>state==="playing",finish:()=>{stopPractice=undefined;try{localStorage.setItem("gimiy-tutorial-v1","done");localStorage.setItem("gimiy-tutorial-done","1");}catch{}home();openChallenges();}});}
function openChallenges(){if(state!=="home"||!ready)return;if(!tutorialDone()&&progress.xp===0&&(progress.runsFinished??0)===0){startTutorial();return;}modal.classList.remove("collection-dialog","end-dialog");const list=CHALLENGES.filter(c=>c.map===currentRoadMap()),done=clearedChallenges(),next=list.find(c=>!done.includes(c.id))??list[list.length-1];if(next)previewChallenge(next);}
function previewChallenge(c:Challenge){const owned=BEDS.filter(b=>bedsOwned().includes(b.id)||b.id==="daun"),rank=recommendBeds(owned.map(b=>({id:b.id,level:currentBedLevel(b.id)})),c.weather);let selectedBed=owned.find(b=>b.id===progress.selectedBed)?.id??rank[0]?.id??"daun";dialog(c.name,`<div class="challenge-preview compact-challenge"><section class="challenge-threats"><small>${c.map.toUpperCase()} · CHALLENGE ${c.id.split("-").pop()}</small><p>${c.story}</p>${c.id==="forest-1"?`<div class="tutorial-note"><b>TAP THE BUG</b><p>Ketuk jangkrik sebelum waktunya habis. Jaga Sleep Meter di atas 0.</p></div>`:c.id==="forest-3"?`<div class="tutorial-note"><b>SWIPE LEFT / RIGHT</b><p>Geser semut ke samping.</p></div>`:c.id==="forest-5"?`<div class="tutorial-note"><b>SWIPE UP</b><p>Geser belalang ke atas.</p></div>`:""}<b>${c.duration}s · ${c.objective.toUpperCase()} ${c.target||""}</b><h3>BUGS</h3><div class="challenge-composition">${Object.entries(bugComposition(c)).map(([k,v])=>`<span class="threat-${k}">${k.toUpperCase()} <b>${v}%</b></span>`).join("")}</div><div class="challenge-bugs">${[...new Set(c.bugs)].map(k=>`<img src="${bugPreviewSrc(k)}" alt="${k}"/>`).join("")}</div><p>NATURE: ${Object.entries(c.weather).map(([k,v])=>k.toUpperCase()+" "+v).join(" · ")||"NONE"}</p><p>PREDATOR: ${c.predator??"NONE"} · ${uiIcon("coin")} ${c.reward} first clear</p></section><section class="challenge-bed-choice"><h3>SELECT BED</h3><small>Recommended: ${rank[0]?.id??"daun"}</small><div class="challenge-bed-grid">${owned.map(b=>`<button data-challenge-bed="${b.id}" class="${b.id===selectedBed?"picked":""}"><img src="${rootAsset(BED_CARDS[b.id]??BED_CARDS.daun!)}" alt=""/><b>${b.name}</b><small>${BED_DEFENSE[b.id].join(" + ")}</small><small class="bed-match">${!Object.keys(c.weather).length?"ANY":(rank.find(x=>x.id===b.id)?.score??0)>=.4?"EXCELLENT":(rank.find(x=>x.id===b.id)?.score??0)>=.25?"GOOD":(rank.find(x=>x.id===b.id)?.score??0)>0?"FAIR":"POOR"}</small></button>`).join("")}</div><button class="primary" id="challenge-play">PLAY</button><button class="secondary" id="endless-play">ENDLESS DREAM</button></section></div>`);modal.querySelectorAll<HTMLButtonElement>("[data-challenge-bed]").forEach(b=>b.onclick=()=>{selectedBed=b.dataset.challengeBed as BedId;modal.querySelectorAll("[data-challenge-bed]").forEach(x=>x.classList.toggle("picked",x===b));});function play(challenge:Challenge|undefined){progress.selectedBed=selectedBed;save();activeChallenge=challenge;modal.close();void requestLandscape(true);start();}$("#challenge-play").onclick=()=>play(c);$("#endless-play").onclick=()=>play(undefined);}

$("#profile").onclick = openPlayerProfile;
$("#level-choice").onclick = chooseLevel;
$("#settings").onclick = () => {
  if (state !== "waking" && state !== "result") settings();
};
$("#map-select").onclick = chooseMap;
$("#my-bed").onclick = chooseBed;
$("#book").onclick = ()=>book();
$("#skins").onclick = ()=>skinsCollection();
$("#how").onclick = help;
$("#pause").onclick = pause;
$("#shop-open").onclick=()=>openShop();
$("#inventory-open").onclick=()=>openInventory();
$("#night-open").onclick=()=>openNightLevels();
$("#mission-open").onclick=()=>openMissionPanel();
const dailyGiftButton=document.querySelector<HTMLButtonElement>("#daily-gift-open");if(dailyGiftButton)dailyGiftButton.onclick=()=>{openShop();modal.querySelector(".kx-green-box")?.scrollIntoView({block:"nearest"});};
$("#mission-open").onkeydown=e=>{if(e.key==="Enter"||e.key===" ")openMissionPanel();};
setInterval(()=>{const clock=document.querySelector("#mission-clock");if(clock)clock.textContent=missionClock();document.querySelectorAll("[data-night-tickets]").forEach(el=>el.textContent=String(nightTickets()));checkMissionNotices();},1000);
$("#achievement-open").onclick=()=>openAchievements();
document.querySelectorAll<HTMLButtonElement>("[data-use-aid]").forEach(button=>{button.onclick=()=>activateAid(button.dataset.useAid as Aid);});
renderAidSlot();
initSwipe($("#stage"),{
  playing:()=>state==="playing"&&!landscapeBlocked(),
  reduced:()=>progress.reduced,
  targets:()=>entities.filter(e=>!e.used&&e.type!=="frog"&&e.type!=="fly"&&(e.type!=="mosquito"||mosquitoLanded(e))),
  hit:e=>{syncInputTime();if(state!=="playing"||e.used)return false;idle=0;if(e.type==="bee"){healSleep(-10);combo=0;hurtFx(!!progress.reduced);remove(e);toast("Lebah jangan disabet!");return false;}resolve(e,true);return e.used;},
  done:n=>{if(state==="playing"&&n>=3){earnCoins(n*2);toast(`Sabetan ${n}x! +${n*2} koin`);}},
});
$("#character-anchor").addEventListener("pointerdown", (ev) => {
  if (state !== "playing" || calmCooldown > 0 || (ev.target as HTMLElement).closest("button")) return;
  calmCooldown = 9;
  noise = Math.max(0, noise - 20);
  healSleep(2);
  toast("Ssst… Gimiy lebih tenang · Noise −20");
  tone(390);
  updateHUD();
});
$("#branch").onclick = () => {
  syncInputTime();
  toast("Tahan katak sebentar untuk mengusirnya.");
};
$(".wordmark").onclick = (ev) => {
  ev.preventDefault();
  if (state === "playing" || state === "ready") pause();
  else if (state === "home") home();
};
// Dismiss only the topmost native dialog on a genuine backdrop tap.
// A pointer that starts inside and ends outside (e.g. scrolling) must not close it.
let backdropPress: {dialog:HTMLDialogElement;pointer:number;x:number;y:number}|undefined;
function outsideDialog(d:HTMLDialogElement,x:number,y:number){const r=d.getBoundingClientRect();return x<r.left||x>r.right||y<r.top||y>r.bottom;}
document.addEventListener("pointerdown",ev=>{
  backdropPress=undefined;
  const d=ev.target;
  if(d instanceof HTMLDialogElement&&d.open&&outsideDialog(d,ev.clientX,ev.clientY)&&ev.button===0)
    backdropPress={dialog:d,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY};
},true);
document.addEventListener("pointercancel",()=>{backdropPress=undefined;},true);
document.addEventListener("click",ev=>{
  const p=backdropPress;backdropPress=undefined;
  if(!p||!p.dialog.open||ev.target!==p.dialog||!outsideDialog(p.dialog,ev.clientX,ev.clientY)||Math.hypot(ev.clientX-p.x,ev.clientY-p.y)>16)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  p.dialog.close();
},true);
modal.addEventListener("cancel", (e) => {
  if (state === "result") {
    e.preventDefault();
    home();
  }
});
document.addEventListener("pointerdown", () => (idle = 0));
document.addEventListener("keydown", (ev) => {
  idle = 0;

  if (
    ev.code === "Escape" &&
    !modal.open &&
    (state === "playing" || state === "ready")
  ) {
    ev.preventDefault();
    pause();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("blur", pause);
window.addEventListener("resize", layoutScene);
syncLandscape();
void requestLandscape(false);
function tick(now: number) {
  let dt = Math.max(0, (now - last) / 1000);
  last = now;
  requestAnimationFrame(tick);
  if (document.hidden || landscapeBlocked()) return;
  if (dt > 2 && (state === "playing" || state === "ready")) {
    pause();
    dt = 0;
  }
  if (state === "ready") {
    readyTime -= dt;
    $("#ready-cue").textContent = Math.max(1, Math.ceil(readyTime)).toString();
    if (readyTime <= 0) {
      $("#ready-cue").hidden = true;
      state = "playing";
      $("#weather-effects").classList.remove("frozen");
      tone(500);
    }
  } else if (state === "playing") {
    simulate(dt);
    if (state === "playing") scene?.setSleep(run.sleep);
  } else if (state === "waking") {
    wakeTime += Math.min(dt, 0.15);
    if (scene?.wakeComplete || !scene || wakeTime > 16) results();
  }
  if (state === "playing" || state === "waking")
    $("#stage").style.transform =
      `scale(${camera.update(run.sleep, idle, !!drag, Math.min(dt, 0.1), progress.reduced)})`;
  frame += dt;
  const interval = progress.quality === "high" ? 1 / 60 : 1 / 24;
  if (frame >= interval) {
    if(state==="home"&&modal.open){frame=0;return;}
    scene?.render(
      Math.min(frame, 0.15),
      state !== "paused" && state !== "result",
    );
    if(state==="playing"||state==="waking"||state==="home")discoverExpression();
    frame = 0;
  }
}

refreshProfile();
refreshWorld();
applyQuality();
layoutScene();
save();
async function load() {
  const retry = $<HTMLButtonElement>("#startup-retry");
  const status = $("#startup-status");
  retry.hidden = true;
  status.textContent = "Memuat aset Gimiy…";
  function showProgress(percent: number) {
    $<HTMLProgressElement>("#startup-bar").value = percent;
    $("#startup-percent").textContent = `${percent}%`;
  }
  try {
    await preloadAssets(
      startupAssets(),
      (done, total) => {
        showProgress(Math.floor((95 * done) / total));
      },
    );
    status.textContent = "Menyiapkan tempat mimpi…";
    await document.fonts.ready;
    scene ??= new GimmyScene($<HTMLCanvasElement>("#gimmy"), progress.quality);
    scene.reduced = progress.reduced;
    await scene.load(progress.selectedBed ?? "daun");
    layoutScene();
    collectionLoading(false);
    showProgress(100);
    $("#app").inert = false;
    $("#startup").hidden = true;
    if(!tutorialDone()&&progress.xp===0&&(progress.runsFinished??0)===0)startTutorial();
  } catch (e) {
    console.error("Gimiy startup failed",e);
    status.textContent = "Sebagian aset gagal dimuat: "+(e instanceof Error?e.message:String(e));
    retry.hidden = false;
  }
}
$("#startup-retry").onclick = () => void load();


void load();
requestAnimationFrame(tick);
if (import.meta.env.DEV)
  Object.assign(window, {
    __gimmy: {
      get snapshot() {
        return {
          state,
          ready,
          bed: progress.selectedBed,
          map: progress.selectedMap,
          sleepState: scene?.sleepLevel,
          sprite: scene?.decodedName,
          sleep: run.sleep,
          seconds: run.seconds,
          remaining: run.remaining,
          outcome: run.outcome,
          points: run.points,
          xp: progress.xp,
          level: levelFor(progress.xp),
          runLevel: run.level,
          zoom: camera.zoom,
          drag: !!drag,
          entities: entities.map((e) => ({
            id: e.id,
            type: e.type,
            due: e.due,
          })),
        };
      },
      start,
      home,
      spawn,
      feed() {
        run.change(100);
      },
      setSleep(n: number) {
        run.sleep = n;
      },
      setIdle(n: number) {
        idle = n;
      },
      step(seconds: number, perfect = false) {
        while (seconds > 0 && state === "playing") {
          if (perfect) {
            run.change(100);
            for (const e of [...entities]) resolve(e, true);
          }
          simulate(Math.min(0.1, seconds));
          seconds -= 0.1;
        }
      },
      skipReady() {
        if (state === "ready") {
          state = "playing";
          $("#ready-cue").hidden = true;
        }
      },
      setPoints(n: number) {
        progress.xp = n;
        selected = levelFor(n);
        save();
        refreshProfile();
      },
      wake() {
        run.change(-100);
        finish();
      },
    },
  });

// Warm animation frames after startup without blocking the game.
// Bug frames load only when needed.
