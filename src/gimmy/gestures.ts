export type Gesture = "tap" | "double" | "down" | "up" | "side" | "hold";
export const gestureLabels: Record<Gesture,string> = {tap:"TAP",double:"TAP ×2",down:"↓ SWIPE",up:"↑ SWIPE",side:"↔ SWIPE",hold:"HOLD"};
export function gestureFor(type:string):Gesture {
  switch(type){
    case "spider": return "down";
    case "termite": case "grasshopper": return "up";
    case "leaf": case "caterpillar": return "side";
    case "frog": return "hold";
    case "ant": case "beetle": return "double";
    default: return "tap";
  }
}
export function gestureMatches(g:Gesture,dx:number,dy:number,ms:number,threshold=40):boolean {
  const distance=Math.hypot(dx,dy);
  switch(g){
    case "down": return dy>=threshold && dy>=Math.abs(dx)*1.25;
    case "up": return -dy>=threshold && -dy>=Math.abs(dx)*1.25;
    case "side": return Math.abs(dx)>=threshold && Math.abs(dx)>=Math.abs(dy)*1.25;
    case "hold": return distance<Math.min(15,threshold/2) && ms>=850;
    default: return distance<Math.min(15,threshold/2) && ms<850;
  }
}