import { writeFile } from "node:fs/promises";
import worker from "./index.js";

const root = new URL(".", import.meta.url);
const backend = "https://combat-space-echpochmaks.timurfazullin.chatgpt.site";
let html = await (await worker.fetch(new Request("https://local.example/"), {})).text();
html = html.replace("<head>", '<head><script>window.PAGE_BACKEND='+JSON.stringify(backend)+';</script>');
html = html.replaceAll('src="/avatar/', 'src="./avatar-');
html = html.replace(/src="\.\/avatar-([0-7])\.webp"/g, 'src="./avatar-$1.webp"');
for (const name of ["logo.webp", "pastry.webp", "qr.svg", "space-riddle.mp3", "plair-studio.webp", "favicon.png", "favicon.ico"]) {
  html = html.replaceAll('src="/'+name+'"', 'src="./'+name+'"');
  html = html.replaceAll('href="/'+name+'"', 'href="./'+name+'"');
}
html = html.replaceAll("pastry.src='/pastry.webp'", "pastry.src='./pastry.webp'");
html = html.replace("fetch('/api/state", "fetch(window.PAGE_BACKEND+'/api/state");
html = html.replace("fetch(path,{method:'POST'", "fetch(window.PAGE_BACKEND+path,{method:'POST'");
html = html.replace("function imageFor(p)", "function assetPhoto(src){let m=/^\\/avatar\\/([0-7])\\.webp$/.exec(src||'');return m?'./avatar-'+m[1]+'.webp':src} function imageFor(p)");
html = html.replace("img.src=p.photo;", "img.src=assetPhoto(p.photo);");
html = html.replace("alt=\"Выбранный аватар\" src=\"'+photo+'\">", "alt=\"Выбранный аватар\" src=\"'+assetPhoto(photo)+'\">");
if (html.includes('src="/') || html.includes("fetch('/api/state") || !html.includes("assetPhoto(photo)")) throw Error("Unconverted paths");
await writeFile(new URL("index.html", root), html);
for (const name of ["logo.webp","pastry.webp","space-riddle.mp3","plair-studio.webp","favicon.png","favicon.ico",...Array.from({length:8},(_,i)=>"avatar-"+i+".webp")]) {
  const path = name.startsWith("avatar-") ? "/avatar/"+name.slice(7,8)+".webp" : "/"+name;
  const response = await worker.fetch(new Request("https://local.example"+path), {});
  if (!response.ok) throw Error(path);
  await writeFile(new URL(name,root),new Uint8Array(await response.arrayBuffer()));
}
console.log("GitHub Pages files generated");

