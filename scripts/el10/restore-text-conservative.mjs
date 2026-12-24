// Conservative typography restoration. Original artwork remains the base.
// Every resulting poster is a QA candidate; this script does not publish or map it.
import fs from 'node:fs';
import path from 'node:path';
const [dir,widthArg,heightArg] = process.argv.slice(2);
const W=+widthArg,H=+heightArg;
if(!dir||!W||!H)throw new Error('Usage: node restore-text.mjs <workdir> <originalWidth> <originalHeight>');
const raw=fs.readFileSync(path.join(dir,'source.rgb'));if(raw.length!==W*H*3)throw Error('source raster mismatch');
const rows=fs.readFileSync(path.join(dir,'ocr-alt.tsv'),'utf8').trim().split('\n').slice(1).map(l=>l.split('\t'));
const corroboration=fs.readFileSync(path.join(dir,'ocr.tsv'),'utf8').trim().split('\n').slice(1).map(l=>l.split('\t')).filter(r=>r[0]==='5'&&+r[10]>=89&&r[11]?.trim());
const groups=new Map();
for(const row of rows){if(row[0]!=='5'||!row[11]?.trim())continue;const k=row.slice(2,5).join(',');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(row)}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const hex=a=>'#'+a.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
function pix(x,y){x=Math.max(0,Math.min(W-1,Math.round(x)));y=Math.max(0,Math.min(H-1,Math.round(y)));const i=(y*W+x)*3;return [raw[i],raw[i+1],raw[i+2]]}
const lum=a=>a[0]*.2126+a[1]*.7152+a[2]*.0722;
const dist=(a,b)=>Math.sqrt(a.reduce((s,i,j)=>s+(i-b[j])**2,0));
function median(a){return [0,1,2].map(k=>a.map(p=>p[k]).sort((a,b)=>a-b)[Math.floor(a.length/2)])}
const patches=[], glyphs=[], qa=[];
const overrides=fs.existsSync(path.join(dir,'overrides.json'))?JSON.parse(fs.readFileSync(path.join(dir,'overrides.json'))):{};
const manual=fs.existsSync(path.join(dir,"manual.json"))?JSON.parse(fs.readFileSync(path.join(dir,"manual.json"))):[];
let i=0;
for(const words of groups.values()){
 const n=i++;const x=Math.min(...words.map(r=>+r[6]))/2,y=Math.min(...words.map(r=>+r[7]))/2,w=Math.max(...words.map(r=>+r[6]+ +r[8]))/2-x,h=Math.max(...words.map(r=>+r[7]+ +r[9]))/2-y;
 let t=words.map(r=>r[11]).join(' '), min=Math.min(...words.map(r=>+r[10]));
 let skipReason='';
 const o=overrides[String(n)]||{};
 // Reject icon OCR, short fragments, merged columns, uncertain text and oversized box detection.
 if(min<92)skipReason='low-confidence';
 // Confirm the exact recognized token and its position in an independent page segmentation.
 if(min<97&&words.some(r=>!corroboration.some(q=>q[11]===r[11]&&Math.abs(+q[6]-+r[6])<10&&Math.abs(+q[7]-+r[7])<10&&Math.abs(+q[8]-+r[8])<12)))skipReason='not-corroborated';
 if(t.length<4||!/[A-Za-z]{2}/.test(t)||/^[&%#|~<>{}^©]+/.test(t)||/[©®™]/.test(t))skipReason='fragment';
 if(w<12||h<7||h>72||x<3||y<3||x+w>W-4||y+h>H-4)skipReason='geometry';
 for(let k=1;k<words.length;k++)if((+words[k][6]-(+words[k-1][6]+ +words[k-1][8]))/2>h*1.75)skipReason='wide-gaps';
 if(words.some(r=>+r[9]/2>h*1.9))skipReason='variable-height';
 if(o.skip)skipReason='review-excluded';
 if(manual.some(([mx,my,mw,mh])=>Math.min(x+w,mx+mw)-Math.max(x,mx)>0&&Math.min(y+h,my+mh)-Math.max(y,my)>0))skipReason='manual-overlay';
 if(o.text){t=o.text;if(!o.skip)skipReason=''}
 if(skipReason){qa.push({n,t,x,y,w,h,confidence:min,restored:false,reason:skipReason});continue}
 const border=[];const padX=1.9,padY=1.6,extra=1.2;
 for(let xx=x-padX-1;xx<=x+w+padX+extra+1;xx+=1){border.push(pix(xx,y-padY-1),pix(xx,y+h+padY+1))}
 for(let yy=y-padY-1;yy<=y+h+padY+1;yy+=1){border.push(pix(x-padX-1,yy),pix(x+w+padX+extra+1,yy))}
 const bg=median(border);
 if(border.filter(p=>dist(p,bg)>24).length>border.length*.10){qa.push({n,t,x,y,w,h,confidence:min,restored:false,reason:'nonuniform-background'});continue}
 // Keep gradient header artwork intact. Only restore text on mostly flat surfaces.
 let inner=[];for(let iy=Math.ceil(y);iy<=y+h;iy++)for(let ix=Math.ceil(x);ix<=x+w;ix++){let p=pix(ix,iy);if(dist(p,bg)>50)inner.push(p)}
 inner.sort((a,b)=>dist(b,bg)-dist(a,bg));
 if(inner.length<8){qa.push({n,t,x,y,w,h,confidence:min,restored:false,reason:'weak-contrast'});continue}
 const fg=median(inner.slice(0,Math.max(4,Math.floor(inner.length*.25))));
 if(dist(bg,fg)<110){qa.push({n,t,x,y,w,h,confidence:min,restored:false,reason:'weak-contrast'});continue}
 const desc=/[gjpqyQ,]/.test(t);
 const baseline=y+h*(desc?.84:.96), font=h*(desc?1.08:1.25);
 const bold=lum(bg)<120||h>=16||((fg[2]>fg[0]+36||fg[1]>fg[0]+35)&&h>=12);
 
 patches.push('<rect x="'+(x-padX)+'" y="'+(y-padY)+'" width="'+(w+2*padX+extra)+'" height="'+(h+2*padY)+'" fill="'+hex(bg)+'"/>');
 glyphs.push('<text x="'+x+'" y="'+baseline+'" font-family="Inter" font-weight="'+(bold?'700':'400')+'" font-size="'+font+'" fill="'+hex(fg)+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs" xml:space="preserve">'+esc(t)+'</text>');
 qa.push({n,t,x,y,w,h,confidence:min,restored:true});
}
for(const [x,y,w,h,t,b] of manual){
 let border=[];for(let i=0;i<16;i++){const xx=x+w*i/15;border.push(pix(xx,y-2),pix(xx,y+h+2));}
 const bg=median(border),inside=[];for(let iy=y;iy<=y+h;iy++)for(let ix=x;ix<=x+w;ix++){const p=pix(ix,iy);if(dist(p,bg)>50)inside.push(p);}
 inside.sort((a,b)=>dist(b,bg)-dist(a,bg));const fg=inside.length?median(inside.slice(0,Math.max(4,Math.floor(inside.length*.25)))):[20,30,70];
 const desc=/[gjpqyQ,]/.test(t),base=y+h*(desc?.84:.96),font=h*(desc?1.08:1.25);
 patches.push('<rect x="'+(x-1.8)+'" y="'+(y-1.3)+'" width="'+(w+5.6)+'" height="'+(h+2.6)+'" fill="'+hex(bg)+'"/>');
 glyphs.push('<text x="'+x+'" y="'+base+'" font-family="Inter" font-weight="'+(b?'700':'400')+'" font-size="'+font+'" fill="'+hex(fg)+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs">'+esc(t)+'</text>');
 qa.push({t,x,y,w,h,restored:true,manual:true});
}
fs.writeFileSync(path.join(dir,'overlay.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none">'+patches.join('\n')+glyphs.join('\n')+'</svg>');
fs.writeFileSync(path.join(dir,'qa.json'),JSON.stringify(qa,null,2));
console.log(path.basename(dir), 'restored',glyphs.length,'of',qa.length,'detected lines (remaining kept original)');
