export function activeLimit(seconds:number){return seconds<45?3:4;}
export function preferredSide(lane:number,active:readonly {startX:number}[]){
 const left=active.filter(e=>e.startX<50).length,right=active.length-left;
 return left===right?(lane===1?1:-1):left<right?-1:1;
}
// Keep the middle of the stage clear for the original character sprite.
export function peripheralX(side:number,x:number){return side<0?Math.max(13,Math.min(27,x)):Math.max(73,Math.min(87,x));}
export function obscuresCharacter(x:number,y:number){return x>28&&x<72&&y>22&&y<82;}
