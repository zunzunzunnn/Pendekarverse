import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const source = "art-source/gimiy";
const publicDir = "public/gimmy";
async function render(input, output, size) {
  const dest = path.join(publicDir, output);
  await fs.mkdir(path.dirname(dest), {recursive:true});
  await sharp(input).resize({width:size,height:size,fit:"inside",withoutEnlargement:true}).webp({quality:92,alphaQuality:100}).toFile(dest);
}
const parts = await Promise.all([1,2,3].map(i => fs.readFile(path.join(source,"goa-"+i+".b64"),"utf8")));
await render(Buffer.from(parts.join(""),"base64"),"beds/cave-icon.webp",768);
await render(path.join(source,"wood-bed.png"),"beds/wood-bed-icon.webp",768);
await Promise.all([1,2,3,4].map(i=>render(path.join(source,"leaf-"+i+".png"),"leaf-variants/"+i+".webp",512)));
