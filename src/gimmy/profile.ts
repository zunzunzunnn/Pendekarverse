export function playerName(value:unknown):string {
  if(typeof value!=="string")return "Gimiy";
  return Array.from(value.replace(/[\u0000-\u001f\u007f]/g," ").trim()).slice(0,20).join("").trim()||"Gimiy";
}
export function avatarIndex(value:unknown):number {
  return typeof value==="number"&&Number.isInteger(value)&&value>=0&&value<=10?value:0;
}
