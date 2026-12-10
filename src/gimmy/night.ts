export const NIGHT_LEVELS=100;
export const HAMMER_COSTS=[0,1,3,5,10] as const;
export const NIGHT_WORLDS=["Moonlight Forest","Rainy Jungle","Sleeping Village","High Canopy","Dream Valley"] as const;
type Branch={x:number;y:number;w:number;kind:"normal"|"moving"|"fragile";phase:number};
type Hazard={x:number;y:number;kind:"web"|"thorn"};
export function nightLevel(n:number){
 const level=Math.max(1,Math.min(NIGHT_LEVELS,Math.floor(n))),world=Math.floor((level-1)/20);
 let seed=level*9239+99;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const count=level<5?5:6,branches:Branch[]=[{x:75,y:390,w:110,kind:"normal",phase:0}];
 for(let i=1;i<count-1;i++)branches.push({x:75+i*850/(count-1),y:310+Math.round(random()*80)-40*(i%2),w:Math.max(80,122-Math.floor(level/12)*4),kind:level>7&&i%3===0?"moving":level>3&&i%3===1?"fragile":"normal",phase:random()*6});
 branches.push({x:925,y:320,w:110,kind:"normal",phase:0});
 const mid=branches[2],prev=branches[1],hazards:Hazard[]=level===1?[]:[{x:(prev.x+mid.x)/2,y:Math.min(prev.y,mid.y)-100,kind:level%2?"web":"thorn"}];
 if(level>20){const a=branches[count-3],b=branches[count-2];hazards.push({x:(a.x+b.x)/2,y:Math.min(a.y,b.y)-115,kind:"web"});}
 return {level,world,branches,hazards,hammer:{x:mid.x,y:mid.y-48}};
}
export function launchVector(dx:number,dy:number){const len=Math.hypot(dx,dy),scale=len>120?120/len:1;return {x:dx*scale*5.2,y:dy*scale*5.2};}
export function nightReward(level:number,found:boolean,claims:readonly string[]){if(!Number.isInteger(level)||level<1||level>NIGHT_LEVELS)return [];return [`finish-${level}`,...(found?[`hammer-${level}`]:[])].filter(id=>!claims.includes(id));}
export function hammerUpgrade(level:number,coins:number,hammers:number,coinCost:number){const cost=HAMMER_COSTS[level];return cost===undefined||level<1||coins<coinCost||hammers<cost?null:{level:level+1,coins:coins-coinCost,hammers:hammers-cost};}
type Options={level:number;bonusClaimed:boolean;onFinish:(found:boolean)=>void;onRetry:()=>void};
export function mountNight(canvas:HTMLCanvasElement,status:HTMLElement,opts:Options){
 const ctx=canvas.getContext("2d");if(!ctx)return ()=>{};
 const data=nightLevel(opts.level),W=1000,H=480,R=18,G=830;
 canvas.width=W;canvas.height=H;
 let x=data.branches[0].x,y=data.branches[0].y-R,vx=0,vy=0,landed=0,checkpoint=0,flight=false,aim:{x:number;y:number}|null=null,pointer=-1,found=false,lives=3,elapsed=0,onBranch=0,finished=false,raf=0,last=performance.now();
 const branchY=(i:number)=>data.branches[i].y+(data.branches[i].kind==="moving"?Math.sin(elapsed*1.5+data.branches[i].phase)*22:0);
 const miss=()=>{lives--;if(lives<=0){finished=true;return;}flight=false;aim=null;pointer=-1;landed=checkpoint;x=data.branches[landed].x;y=branchY(landed)-R;vx=vy=0;onBranch=0;};
 function point(e:PointerEvent){const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};}
 const down=(e:PointerEvent)=>{if(flight||finished||pointer!==-1)return;const p=point(e);if(Math.hypot(p.x-x,p.y-y)>65)return;pointer=e.pointerId;aim=p;canvas.setPointerCapture(pointer);};
 const move=(e:PointerEvent)=>{if(pointer===e.pointerId)aim=point(e);};
 const up=(e:PointerEvent)=>{if(e.pointerId!==pointer||!aim)return;const p=point(e),dx=x-p.x,dy=y-p.y;aim=null;pointer=-1;if(Math.hypot(dx,dy)<12)return;const v=launchVector(dx,dy);vx=v.x;vy=v.y;flight=true;};
 const cancel=()=>{aim=null;pointer=-1;};
 canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",cancel);
 function step(dt:number){
 elapsed+=dt;if(finished)return;
 if(!flight){y=branchY(landed)-R;onBranch+=dt;if(data.branches[landed].kind==="fragile"&&onBranch>4)miss();return;}
 const oldY=y;vy+=G*dt;x+=vx*dt;y+=vy*dt;
 if(!opts.bonusClaimed&&!found&&Math.hypot(x-data.hammer.x,y-data.hammer.y)<42)found=true;
 for(const h of data.hazards)if(Math.hypot(x-h.x,y-h.y)<38){miss();return;}
 if(vy>0)for(let i=0;i<data.branches.length;i++){const b=data.branches[i],by=branchY(i);if(oldY+R<=by&&y+R>=by&&Math.abs(x-b.x)<=b.w/2+8){landed=i;flight=false;x=Math.max(b.x-b.w/2+8,Math.min(b.x+b.w/2-8,x));y=by-R;onBranch=0;if(b.kind!=="fragile")checkpoint=i;if(i===data.branches.length-1){finished=true;opts.onFinish(found);}return;}}
 if(x< -40||x>W+40||y>H+40)miss();
 }
 const colors=[["#10233b","#31495a"],["#0d2639","#244b53"],["#272139","#65506a"],["#112d40","#39605c"],["#252041","#514b80"]];
 function circle(cx:number,cy:number,r:number,fill:string){ctx!.beginPath();ctx!.arc(cx,cy,r,0,Math.PI*2);ctx!.fillStyle=fill;ctx!.fill();}
 function draw(){
 const [a,b]=colors[data.world],grad=ctx!.createLinearGradient(0,0,0,H);grad.addColorStop(0,a);grad.addColorStop(1,b);ctx!.fillStyle=grad;ctx!.fillRect(0,0,W,H);circle(850,70,39,"#ffe7b0");
 for(let i=0;i<45;i++)circle((i*173+13)%W,18+(i*59)%190,1+(i%3)*.4,"#cddbc9");
 for(let i=0;i<13;i++){ctx!.fillStyle=i%2?"#142a36":"#1b3540";ctx!.fillRect(i*84-15,80+(i*37)%90,18+(i%3)*10,H);circle(i*84,90+(i*37)%90,47,ctx!.fillStyle);}
 for(let i=0;i<data.branches.length;i++){const p=data.branches[i],py=branchY(i);ctx!.lineCap="round";ctx!.lineWidth=14;ctx!.strokeStyle=p.kind==="fragile"?"#a8896b":p.kind==="moving"?"#a3a17b":"#896748";ctx!.beginPath();ctx!.moveTo(p.x-p.w/2,py);ctx!.lineTo(p.x+p.w/2,py);ctx!.stroke();ctx!.lineWidth=4;ctx!.strokeStyle="#a5ad73";ctx!.beginPath();ctx!.moveTo(p.x-p.w/2+4,py-6);ctx!.lineTo(p.x+p.w/2-4,py-6);ctx!.stroke();if(p.kind!=="normal"){ctx!.fillStyle="#ffe8b1";ctx!.font="12px sans-serif";ctx!.textAlign="center";ctx!.fillText(p.kind==="fragile"?"FRAGILE":"MOVING",p.x,py+25);}}
 for(const h of data.hazards){circle(h.x,h.y,20,"#9b6581");ctx!.font="25px sans-serif";ctx!.textAlign="center";ctx!.fillText(h.kind==="web"?"🕸️":"🌵",h.x,h.y+8);}
 if(!found&&!opts.bonusClaimed){circle(data.hammer.x,data.hammer.y,24,"#f1d38c45");ctx!.font="30px sans-serif";ctx!.textAlign="center";ctx!.fillText("🔨",data.hammer.x,data.hammer.y+10);}
 const end=data.branches[data.branches.length-1];ctx!.strokeStyle="#f6d8a2";ctx!.lineWidth=4;ctx!.beginPath();ctx!.moveTo(end.x+20,end.y-8);ctx!.lineTo(end.x+20,end.y-65);ctx!.stroke();ctx!.fillStyle="#f4cd7e";ctx!.fillRect(end.x+20,end.y-65,31,22);
 if(aim&&!flight){const v=launchVector(x-aim.x,y-aim.y);for(let i=1;i<24;i++){const t=i*.055,px=x+v.x*t,py=y+v.y*t+.5*G*t*t;if(py>H||px<0||px>W)break;circle(px,py,3,"#fff0bc");}ctx!.strokeStyle="#f7d59d";ctx!.lineWidth=2;ctx!.beginPath();ctx!.moveTo(x,y);ctx!.lineTo(aim.x,aim.y);ctx!.stroke();}
 ctx!.strokeStyle="#a3866b";ctx!.lineWidth=6;ctx!.lineCap="round";ctx!.beginPath();ctx!.moveTo(x-12,y+8);ctx!.quadraticCurveTo(x-55,y+22,x-44,y-18);ctx!.stroke();circle(x,y+8,13,"#ae8a68");circle(x-15,y-11,9,"#c8a887");circle(x+15,y-11,9,"#c8a887");circle(x,y-6,20,"#b99b79");circle(x,y-25,7,"#b99b79");for(const dx of [-9,9]){circle(x+dx,y-8,9,"#eed2a2");circle(x+dx,y-8,6,"#a47d40");circle(x+dx,y-8,4,"#22222d");circle(x+dx-1,y-10,1.6,"#fff1d6");}circle(x,y+2,3,"#654e41");
 ctx!.fillStyle="#fff0c8";ctx!.font="15px sans-serif";ctx!.textAlign="left";ctx!.fillText("START",20,430);ctx!.textAlign="right";ctx!.fillText("FINISH",985,370);
 }
 function loop(now:number){const delta=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(!document.hidden&&!document.body.classList.contains("landscape-blocked")&&!finished){let left=delta;while(left>0&&!finished){const dt=Math.min(left,1/120);step(dt);left-=dt;}}if(!finished){status.textContent="Attempts: "+lives+" · 🔨 "+(opts.bonusClaimed?"Bonus collected":found?"1 found":"0/1")+" · "+(flight?"Jumping":data.branches[landed].kind==="fragile"?"Fragile! Jump again":"Drag Gimiy down/back, then release");draw();raf=requestAnimationFrame(loop);}else if(lives<=0)opts.onRetry();}
 draw();raf=requestAnimationFrame(loop);return ()=>{finished=true;cancelAnimationFrame(raf);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",cancel);};
}
