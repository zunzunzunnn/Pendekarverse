export const NIGHT_LEVELS=100;
export const HAMMER_COSTS=[0,1,3,5,10] as const;
export const NIGHT_WORLDS=["Moonlight Forest","Rainy Jungle","Sleeping Village","High Canopy","Dream Valley"] as const;
export type Branch={x:number;y:number;w:number;height:number;kind:"normal"|"moving"|"fragile";phase:number};
export type Hazard={x:number;y:number;kind:"web"|"thorn"|"owl"|"bat";phase:number;range:number};
export const VIEW_WIDTH=1000,VIEW_HEIGHT=480,JUMP_GRAVITY=760,CLING_RADIUS=18;
export function nightLevel(n:number){
 const level=Math.max(1,Math.min(NIGHT_LEVELS,Math.floor(n))),world=Math.floor((level-1)/20);
 let seed=level*9239+99;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const count=10+Math.floor((level-1)/10),branches:Branch[]=[{x:190,y:245,w:34,height:270,kind:"normal",phase:0}];
 for(let i=1;i<count;i++){
 const end=i===count-1,kind=end||i%4===0?"normal":level>=4&&i%5===2?"fragile":level>=3&&i%4===3?"moving":"normal";
 const gap=190+Math.round(random()*55)+Math.floor(level/20)*5;
 branches.push({x:branches[i-1].x+gap,y:Math.round(215+random()*50),w:kind==="normal"?34:26,height:end?280:230+Math.round(random()*40),kind,phase:random()*6});
 }
 const hazards:Hazard[]=[];
 for(let i=1;i<count-2;i++){
 const a=branches[i],b=branches[i+1],x=(a.x+b.x)/2;
 if(level>=2&&i%4===1)hazards.push({x,y:133+random()*25,kind:"owl",phase:random()*6,range:54});
 if(level>=3&&i%4===3)hazards.push({x,y:325+random()*18,kind:"bat",phase:random()*6,range:52});
 if(level>=5&&i%5===0)hazards.push({x,y:405,kind:"thorn",phase:0,range:0});
 if(level>=8&&i%5===2)hazards.push({x,y:105,kind:"web",phase:0,range:0});
 }
 const mid=branches[Math.floor(count*.58)],prev=branches[Math.floor(count*.58)-1];
 return {level,world,branches,hazards,length:branches[count-1].x+190,hammer:{x:(mid.x+prev.x)/2,y:173}};
}
export function launchVector(dx:number,dy:number){const len=Math.hypot(dx,dy),scale=len>120?120/len:1;return {x:dx*scale*5.2,y:dy*scale*5.2};}
export function trunkPosition(b:Branch,time:number){return {x:b.x+(b.kind==="moving"?Math.sin(time*1.25+b.phase)*22:0),y:b.y+(b.kind==="moving"?Math.sin(time*1.5+b.phase)*18:0)};}
export function hazardPosition(h:Hazard,time:number){return {x:h.x+Math.sin(time*(h.kind==="bat"?2.8:1.45)+h.phase)*h.range,y:h.y+(h.kind==="bat"?Math.sin(time*4+h.phase)*22:h.kind==="owl"?Math.sin(time*1.8+h.phase)*16:0)};}
export function clingContact(x:number,y:number,b:Branch,time:number){const p=trunkPosition(b,time);return Math.abs(x-p.x)<=b.w/2+CLING_RADIUS+3&&Math.abs(y-p.y)<=b.height/2+8;}
export function nightReward(level:number,found:boolean,claims:readonly string[]){if(!Number.isInteger(level)||level<1||level>NIGHT_LEVELS)return [];return [`finish-${level}`,...(found?[`hammer-${level}`]:[])].filter(id=>!claims.includes(id));}
export function hammerUpgrade(level:number,coins:number,hammers:number,coinCost:number){const cost=HAMMER_COSTS[level];return cost===undefined||level<1||coins<coinCost||hammers<cost?null:{level:level+1,coins:coins-coinCost,hammers:hammers-cost};}
type Options={level:number;bonusClaimed:boolean;onFinish:(found:boolean)=>void;onRetry:()=>void};
export function mountNight(canvas:HTMLCanvasElement,status:HTMLElement,opts:Options){
 const ctx=canvas.getContext("2d");if(!ctx)return ()=>{};
 const hammerArt=new Image();hammerArt.src=import.meta.env.BASE_URL+"gimmy/custom-ui/hammer.png";
 const data=nightLevel(opts.level),W=VIEW_WIDTH,H=VIEW_HEIGHT,R=CLING_RADIUS,G=JUMP_GRAVITY,branches=data.branches;
 canvas.width=W;canvas.height=H;
 let x=branches[0].x+branches[0].w/2+R,y=branches[0].y,vx=0,vy=0,landed=0,checkpoint=0,side=1,offsetY=0,flight=false,launchFrom=-1,departed=false,aim:{dx:number;dy:number}|null=null,origin:{x:number;y:number}|null=null,pointer=-1,found=false,lives=3,elapsed=0,onBranch=0,finished=false,raf=0,last=performance.now(),camera=0;
 const maxCamera=data.length-W;
 function attach(i:number,newSide:number,hitY:number){const b=branches[i],p=trunkPosition(b,elapsed);landed=i;side=newSide;offsetY=Math.max(-b.height/2+22,Math.min(b.height/2-22,hitY-p.y));x=p.x+side*(b.w/2+R);y=p.y+offsetY;flight=false;vx=vy=0;onBranch=0;if(b.kind==="normal"&&i>checkpoint)checkpoint=i;}
 function reset(){aim=null;origin=null;pointer=-1;attach(checkpoint,1,branches[checkpoint].y);camera=Math.max(0,Math.min(maxCamera,x-260));}
 function miss(){lives--;if(lives<=0){finished=true;return;}reset();}
 function point(e:PointerEvent){const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};}
 const down=(e:PointerEvent)=>{if(flight||finished||pointer!==-1)return;const p=point(e);if(Math.hypot(p.x-(x-camera),p.y-y)>70)return;pointer=e.pointerId;origin=p;aim={dx:0,dy:0};canvas.setPointerCapture(pointer);};
 const move=(e:PointerEvent)=>{if(pointer===e.pointerId&&origin){const p=point(e);aim={dx:origin.x-p.x,dy:origin.y-p.y};}};
 const up=(e:PointerEvent)=>{if(e.pointerId!==pointer||!origin)return;const p=point(e),dx=origin.x-p.x,dy=origin.y-p.y;aim=null;origin=null;pointer=-1;if(Math.hypot(dx,dy)<12)return;const v=launchVector(dx,dy);vx=v.x;vy=v.y;flight=true;launchFrom=landed;departed=false;};
 const cancel=()=>{aim=null;origin=null;pointer=-1;};
 canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",cancel);
 function step(dt:number){
 elapsed+=dt;if(finished)return;
 if(!flight){const b=branches[landed],p=trunkPosition(b,elapsed);x=p.x+side*(b.w/2+R);y=p.y+offsetY;onBranch+=dt;if(b.kind==="fragile"&&onBranch>4)miss();return;}
 const oldX=x;vy+=G*dt;x+=vx*dt;y+=vy*dt;
 if(!opts.bonusClaimed&&!found&&Math.hypot(x-data.hammer.x,y-data.hammer.y)<44)found=true;
 for(const h of data.hazards){const p=hazardPosition(h,elapsed);if(Math.hypot(x-p.x,y-p.y)<(h.kind==="bat"?29:38)){miss();return;}}
 if(!departed&&!clingContact(x,y,branches[launchFrom],elapsed))departed=true;
 for(let i=0;i<branches.length;i++){
 if(i===launchFrom&&!departed)continue;
 const b=branches[i],p=trunkPosition(b,elapsed);
 if(clingContact(x,y,b,elapsed)){attach(i,oldX<=p.x?-1:1,y);if(i===branches.length-1){finished=true;opts.onFinish(found);}return;}
 }
 if(x<0||x>data.length||y>H+50||y< -180)miss();
 }
 const colors=[["#10233b","#31495a"],["#0d2639","#244b53"],["#272139","#65506a"],["#112d40","#39605c"],["#252041","#514b80"]];
 function circle(cx:number,cy:number,r:number,fill:string){ctx!.beginPath();ctx!.arc(cx,cy,r,0,Math.PI*2);ctx!.fillStyle=fill;ctx!.fill();}
 function line(x1:number,y1:number,x2:number,y2:number,w:number,color:string){ctx!.strokeStyle=color;ctx!.lineWidth=w;ctx!.lineCap="round";ctx!.beginPath();ctx!.moveTo(x1,y1);ctx!.lineTo(x2,y2);ctx!.stroke();}
 function draw(){
 const c=ctx!,[a,b]=colors[data.world],grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,a);grad.addColorStop(1,b);c.fillStyle=grad;c.fillRect(0,0,W,H);circle(840-camera*.035,65,38,"#ffe7b0");
 for(let i=0;i<45;i++){const sx=((i*173+13-camera*.12)%W+W)%W;circle(sx,18+(i*59)%190,1+(i%3)*.4,"#cddbc9");}
 for(let i=-1;i<15;i++){const sx=i*86-(camera*.32%86);c.fillStyle=i%2?"#142a36":"#1b3540";c.fillRect(sx,80+((i+1)*37)%90,18+((i+1)%3)*10,H);circle(sx,90+((i+1)*37)%90,48,c.fillStyle);}
 c.save();c.translate(-camera,0);
 for(let i=0;i<branches.length;i++){const p=branches[i],t=trunkPosition(p,elapsed);if(t.x<camera-60||t.x>camera+W+60)continue;const top=t.y-p.height/2,bottom=t.y+p.height/2;
 line(t.x,top,t.x,bottom,p.w,p.kind==="fragile"?"#9f8066":p.kind==="moving"?"#9f9c70":"#79583d");line(t.x-6,top+10,t.x-6,bottom-10,4,"#aa8a61");line(t.x+8,top+18,t.x+8,bottom-18,3,"#503d30");
 for(let j=0;j<4;j++){const yy=top+20+j*55;line(t.x,yy,t.x+(j%2?15:-15),yy-14,5,"#6f8a59");}
 if(p.kind==="fragile"){line(t.x-11,t.y-12,t.x+5,t.y+3,3,"#3d322a");line(t.x+5,t.y+3,t.x-7,t.y+20,3,"#3d322a");}
 c.font="13px sans-serif";c.textAlign="center";c.fillStyle="#e7d6b0";if(p.kind!=="normal")c.fillText(p.kind==="fragile"?"FRAGILE":"MOVING",t.x,bottom+25);
 if(i%4===0&&i>0&&i<branches.length-1){circle(t.x,top-24,7,"#d0cf8a");c.fillText("CHECKPOINT",t.x,top-38);}
 }
 // Fireflies guide the route, without adding another collectible.
 for(let i=0;i<branches.length-1;i++){const a=branches[i],b=branches[i+1];if(b.x<camera||a.x>camera+W)continue;for(let j=1;j<=3;j++){const t=j/4,xx=a.x+(b.x-a.x)*t+Math.sin(elapsed*1.7+j+i)*9,yy=195+Math.sin(elapsed*1.6+j*1.4+i)*12;circle(xx,yy,8,"#d9eb8a22");circle(xx,yy,2.8,"#e6f5a4");}}
 for(const h of data.hazards){const p=hazardPosition(h,elapsed);if(p.x<camera-55||p.x>camera+W+55)continue;if(h.kind==="owl"||h.kind==="bat"){const wing=Math.sin(elapsed*(h.kind==="bat"?12:7)+h.phase)*9;c.fillStyle=h.kind==="owl"?"#927b69":"#6f698e";c.beginPath();c.ellipse(p.x-17,p.y+wing,18,8,wing*.04,0,Math.PI*2);c.ellipse(p.x+17,p.y+wing,18,8,-wing*.04,0,Math.PI*2);c.fill();circle(p.x,p.y,14,h.kind==="owl"?"#9e856f":"#625a82");for(const dx of [-6,6]){circle(p.x+dx,p.y-4,5,"#f5df9e");circle(p.x+dx,p.y-4,2.5,"#2c2635");}}else{c.font="30px sans-serif";c.textAlign="center";c.fillText(h.kind==="web"?"🕸️":"🌵",p.x,p.y+9);}}
 if(!found&&!opts.bonusClaimed){circle(data.hammer.x,data.hammer.y,27,"#f1d38c45");if(hammerArt.complete&&hammerArt.naturalWidth)c.drawImage(hammerArt,data.hammer.x-23,data.hammer.y-23,46,46);else{c.font="34px sans-serif";c.textAlign="center";c.fillText("🔨",data.hammer.x,data.hammer.y+11);}}
 const end=branches[branches.length-1];circle(end.x,end.y,25,"#302d2d");c.strokeStyle="#d7b578";c.lineWidth=4;c.beginPath();c.ellipse(end.x,end.y,25,31,0,0,Math.PI*2);c.stroke();c.fillStyle="#f5dfa8";c.font="bold 15px sans-serif";c.textAlign="center";c.fillText("HOME · FINISH",end.x,end.y-45);
 if(aim&&!flight){const v=launchVector(aim.dx,aim.dy);for(let i=1;i<30;i++){const t=i*.055,px=x+v.x*t,py=y+v.y*t+.5*G*t*t;if(py>H||py<0||px<camera||px>camera+W)break;circle(px,py,3,"#fff0bc");}const len=Math.hypot(aim.dx,aim.dy),factor=len>120?120/len:1;line(x,y,x-aim.dx*factor,y-aim.dy*factor,2,"#f7d59d");}
 // Placeholder character hugs the side of the trunk; rotate during flight.
 c.save();c.translate(x,y);if(flight)c.rotate(Math.max(-.55,Math.min(.55,vx/900)));else c.scale(side===1?-1:1,1);
 c.strokeStyle="#a3866b";c.lineWidth=6;c.lineCap="round";c.beginPath();c.moveTo(-7,14);c.quadraticCurveTo(-48,38,-48,-9);c.stroke();circle(0,12,13,"#ae8a68");
 line(5,4,flight?20:28,flight?-8:-7,6,"#b79876");line(5,18,flight?18:28,flight?30:22,6,"#b79876");
 circle(-14,-11,9,"#c8a887");circle(14,-11,9,"#c8a887");circle(0,-6,20,"#b99b79");circle(0,-25,7,"#b99b79");for(const dx of [-9,9]){circle(dx,-8,9,"#eed2a2");circle(dx,-8,6,"#a47d40");circle(dx,-8,4,"#22222d");circle(dx-1,-10,1.6,"#fff1d6");}circle(0,2,3,"#654e41");c.restore();
 c.restore();
 // Progress indicator is screen-fixed.
 c.fillStyle="#14283bcc";c.fillRect(18,15,235,36);c.fillStyle="#57736a";c.fillRect(30,37,210,5);c.fillStyle="#f4d185";c.fillRect(30,37,210*Math.max(0,Math.min(1,(x-branches[0].x)/(end.x-branches[0].x))),5);c.font="13px sans-serif";c.textAlign="left";c.fillText("TRACK · "+Math.round(100*Math.max(0,Math.min(1,(x-branches[0].x)/(end.x-branches[0].x))))+"%",30,30);
 }
 function loop(now:number){const delta=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(!document.hidden&&!document.body.classList.contains("landscape-blocked")&&!finished){let left=delta;while(left>0&&!finished){const dt=Math.min(left,1/120);step(dt);left-=dt;}if(!aim){const target=Math.max(0,Math.min(maxCamera,x-265));camera+=(target-camera)*Math.min(1,delta*8);}}
 if(!finished){status.textContent="Attempts: "+lives+" · 🔨 "+(opts.bonusClaimed?"Bonus collected":found?"1 found":"0/1")+" · "+(flight?"Jumping":branches[landed].kind==="fragile"?"Fragile trunk! Jump again":"Drag opposite direction, release to jump");draw();raf=requestAnimationFrame(loop);}else if(lives<=0)opts.onRetry();}
 attach(0,1,branches[0].y);draw();raf=requestAnimationFrame(loop);
 return ()=>{finished=true;cancelAnimationFrame(raf);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",cancel);};
}
