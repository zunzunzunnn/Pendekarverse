// Interactive practice adapted from gimiy-tutorial.zip; separate from campaign rewards.
type Step={text:string;spawn:string[];hint:"tap"|"double"|"side"|"down"|"up"|"drag"|"slash"};
export const STEPS:Step[]=[
 {text:"KETUK ngengat buat nangkep",spawn:["moth"],hint:"tap"},
 {text:"GESER ke SAMPING buat ngusir semut",spawn:["ant"],hint:"side"},
 {text:"GESER ke BAWAH buat ngusir laba-laba",spawn:["spider"],hint:"down"},
 {text:"GESER ke ATAS pas belalang datang",spawn:["grasshopper"],hint:"up"},
 {text:"Kumbang bandel: KETUK 2 KALI",spawn:["beetle"],hint:"double"},
 {text:"Katak lapar! SERET ngengat ke katak",spawn:["frog","moth"],hint:"drag"},
 {text:"Jurus sabet: mulai dari area KOSONG, geser melewati semua semut",spawn:["ant","ant","ant"],hint:"slash"}
];
type Target={type:string;el:HTMLElement};
export const practice={active:false,slash:false};
export function runTutorial(game:{entities:()=>Target[];spawn:(type:string,lane:number)=>void;playing:()=>boolean;finish:()=>void}){
 practice.active=true;let index=0,waiting=false,timeout=0;
 const box=document.createElement("div"),hand=document.createElement("div");
 box.className="tut-box";hand.className="tut-hand";hand.textContent="👆";document.body.append(box,hand);
 const cleanup=()=>{clearInterval(timer);clearTimeout(timeout);box.remove();hand.remove();practice.active=practice.slash=false;};
 const show=()=>{const step=STEPS[index]!;box.textContent=(index+1)+"/"+STEPS.length+" · "+step.text;practice.slash=step.hint==="slash";step.spawn.forEach((type,i)=>game.spawn(type,step.spawn.length===1?1:i%3));};
 const timer=window.setInterval(()=>{
  if(!game.playing()||waiting)return;
  const step=STEPS[index]!,list=game.entities(),from=list.find(e=>e.type===step.spawn[step.hint==="drag"?1:0]);
  if(from){hand.hidden=false;const a=from.el.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2,frog=list.find(e=>e.type==="frog")?.el.getBoundingClientRect(),v={tap:[0,0],double:[0,0],side:[90,0],down:[0,90],up:[0,-90],slash:[220,0],drag:frog?[frog.left+frog.width/2-x,frog.top+frog.height/2-y]:[0,0]}[step.hint];const f=(performance.now()%1200)/1200;const start=step.hint==="slash"?x-110:x;const scale=step.hint==="tap"||step.hint==="double"?1-.25*Math.abs(Math.sin(f*Math.PI*(step.hint==="double"?4:2))):1;hand.style.transform="translate("+(start+v[0]!*f)+"px,"+(y+v[1]!*f)+"px) scale("+scale+")";}else hand.hidden=true;
  if(list.some(e=>e.type===step.spawn[0])){if(step.hint==="drag"&&!list.some(e=>e.type==="moth"))game.spawn("moth",1);return;}
  waiting=true;hand.hidden=true;box.textContent="Mantap!";timeout=window.setTimeout(()=>{if(!practice.active)return;if(++index<STEPS.length){waiting=false;show();return;}box.textContent="Selesai! Jaga Sleep Meter di atas nol.";timeout=window.setTimeout(()=>{cleanup();game.finish();},1200);},650);
 },40);show();return cleanup;
}
