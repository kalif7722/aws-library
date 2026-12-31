import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const raw=fs.readFileSync(process.argv[2]);const SW=3840,SH=2160;
let out=[];const navy='#081d50',blue='#086de7',green='#168536',pur='#650bda',orange='#f86b14',red='#ed1b59',teal='#009697',head='#032e62',white='#fff';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function rect(x,y,w,h,fill='#fff',r=3,stroke='none',sw=.7){out.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>')}
function path(d,c=blue,w=1.5,fill='none'){out.push('<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round" stroke-linecap="round"/>')}
function circle(x,y,r,c){out.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>')}

// Measure the actual installed font's advance widths, not a per-label character heuristic.
const fonts={};let sec=0,sectionHeader=false;let textRecords=[];let roleOverride=null;
function face(font,bold){let key=font+bold;if(fonts[key])return fonts[key];let p=font==='Nimbus Sans Narrow'?'/usr/share/fonts/opentype/urw-base35/NimbusSansNarrow-'+(bold?'Bold':'Regular')+'.otf':spawnSync('fc-match',['-f','%{file}',font+(bold?':style=Bold':':style=Regular')],{encoding:'utf8'}).stdout.trim();let z=fs.readFileSync(p),tabs={},nt=z.readUInt16BE(4);for(let i=0;i<nt;i++){let a=12+16*i;tabs[z.toString('ascii',a,a+4)]=z.readUInt32BE(a+8)}let u=z.readUInt16BE(tabs.head+18),nh=z.readUInt16BE(tabs.hhea+34),c=tabs.cmap,cs=z.readUInt16BE(c+2),fmt4=null,fmt12=null;for(let i=0;i<cs;i++){let p=c+z.readUInt32BE(c+4+8*i+4),f=z.readUInt16BE(p);if(f===4)fmt4=p;if(f===12)fmt12=p}
function glyph(cp){if(fmt12){let n=z.readUInt32BE(fmt12+12),lo=0,hi=n-1;while(lo<=hi){let m=(lo+hi)>>1,q=fmt12+16+m*12,a=z.readUInt32BE(q),b=z.readUInt32BE(q+4);if(cp<a)hi=m-1;else if(cp>b)lo=m+1;else return z.readUInt32BE(q+8)+cp-a}}if(fmt4&&cp<=65535){let n=z.readUInt16BE(fmt4+6)/2,e=fmt4+14,st=e+2*n+2,d=st+2*n,ro=d+2*n;for(let j=0;j<n;j++){let E=z.readUInt16BE(e+j*2),S=z.readUInt16BE(st+j*2);if(cp>=S&&cp<=E){let delta=z.readInt16BE(d+j*2),off=z.readUInt16BE(ro+j*2);if(!off)return (cp+delta)&65535;let g=z.readUInt16BE(ro+j*2+off+(cp-S)*2);return g?(g+delta)&65535:0}}}return 0}
let result={measure:t=>[...t].reduce((a,ch)=>a+z.readUInt16BE(tabs.hmtx+Math.min(glyph(ch.codePointAt(0)),nh-1)*4)/u,0)};return fonts[key]=result}
function text(x,y,w,ls,s=11,c=navy,b=400,align='start',lh=s*1.17){if(!Array.isArray(ls))ls=[ls];let family=roleOverride&&(/code|command/.test(roleOverride))?'Liberation Mono':'Liberation Sans';let measure=face(family,b>=600).measure;let sx=sec&&!sectionHeader?0.89:1;let fit=Math.min(s,...ls.map(t=>(w-1)/Math.max(measure(t)*sx,.01)));let role=(!sec||sectionHeader)?null:(b>=600?(s>=14?'section-subheading':s<11.3&&ls.length===1&&/^\d+$/.test(ls[0])?'step-number':'emphasis'):'body');if(roleOverride)role=roleOverride;if(sectionHeader||!sec)role=null;let rec={x,y,w,ls,s,c,b,align,lh,family,fit,sx,group:role?sec+':'+role:null};let i=textRecords.length;textRecords.push(rec);out.push('@@TEXT'+i+'@@')}
function finalText(){let groups={};textRecords.forEach(r=>{if(r.group)groups[r.group]=Math.min(groups[r.group]??Infinity,r.fit)});return out.join('').replace(/@@TEXT(\d+)@@/g,(_,i)=>{let r=textRecords[+i],sz=r.group?groups[r.group]:r.fit;return r.ls.map((t,j)=>'<text transform="translate('+(r.align==='middle'?r.x+r.w/2:r.x)+' '+(r.y+j*r.lh)+') scale('+r.sx+' 1)" x="0" y="0" font-family="'+r.family+'" font-weight="'+(r.b>=600?700:400)+'" font-size="'+sz.toFixed(2)+'" text-anchor="'+r.align+'" fill="'+r.c+'" xml:space="preserve">'+esc(t)+'</text>').join('')})}
function center(x,y,w,t,s=11,c=navy,b=500,lh=s*1.17){text(x,y,w,t,s,c,b,'middle',lh)}
function trace(src,c,mode='color',dx=src[0],dy=src[1],dw=src[2],dh=src[3]){let [x,y,w,h]=src,xx=Math.round(x*2.4),yy=Math.round(y*2.4),ww=Math.round(w*2.4),hh=Math.round(h*2.4);let stride=Math.ceil(ww/8),bits=Buffer.alloc(stride*hh);let rgb=c.slice(1).match(/../g).map(v=>parseInt(v,16));if(c==='#fff')rgb=[255,255,255];for(let j=0;j<hh;j++)for(let i=0;i<ww;i++){let k=((yy+j)*SW+xx+i)*3;let q=[raw[k],raw[k+1],raw[k+2]],max=Math.max(...q),min=Math.min(...q);let ink=mode==='wline'?min>125&&max-min<105:mode==='white'?min>175&&max-min<65:mode==='dark'?max<190:((max-min>41)&&(255-min>72)&&q.reduce((a,z,l)=>a+(z-rgb[l])**2,0)<30000);if(ink)bits[j*stride+(i>>3)]|=128>>(i&7)}
let pbm=Buffer.concat([Buffer.from('P4\n'+ww+' '+hh+'\n'),bits]);let p=spawnSync('potrace',['-s','-o','-','--turdsize','1','--alphamax','1','--opttolerance','0.25'],{input:pbm,encoding:'utf8'});if(p.status!==0)throw Error(p.stderr);let g=p.stdout.match(/<g[\s\S]*<\/g>/)?.[0];if(g)out.push('<svg x="'+dx+'" y="'+dy+'" width="'+dw+'" height="'+dh+'" viewBox="0 0 '+ww+' '+hh+'" preserveAspectRatio="none">'+g.replace(/fill="#000000"/g,'fill="'+c+'"')+'</svg>')}


function exactDoc(box,c,seal=false,filled=false){let [x,y,w,h]=box;if(filled){rect(x,y,w,h,c,Math.min(w,h)*.09);x+=w*.22;y+=h*.15;w*=.56;h*=.70;c=white}out.push('<g transform="translate('+x+' '+y+') scale('+w/30+' '+h/40+')">');path('M4 2.8H19.4L27.3 10.7V35.6H4Q2.5 35.6 2.5 34V4.4Q2.5 2.8 4 2.8Z',c,2.85);path('M19.3 3v8h7.7',c,2.5);rect(7,15,15,2.8,c,.5);rect(7,20.8,15,2.8,c,.5);rect(7,26.6,8.5,2.8,c,.5);if(seal){let bg=filled?pur:'#faf5ff';path('M20.4 32.7l-3 7.3 5.4-2.4 4.2 2.4-1.4-7.3',c,2.3,bg);circle(23,29.1,7.4,c);circle(23,29.1,4.8,bg)}out.push('</g>')}
function exactGear(box,c){let [x,y,w,h]=box;out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');let coords=[];for(let i=0;i<8;i++){let a=i*Math.PI/4;let q=(r,k)=>[20+r*Math.cos(a+k),20+r*Math.sin(a+k)];for(let [r,k] of [[15.4,-.38],[15.4,-.21],[19.2,-.18],[19.2,.18],[15.4,.21],[15.4,.38]])coords.push(q(r,k).join(','))}path('M'+coords.join('L')+'Z',c,.65,c);circle(20,20,7.4,'#fbfdff');out.push('</g>')}
function exactBucket(box,c){let [x,y,w,h]=box;let id='bg'+x+'_'+y;out.push('<defs><linearGradient id="'+id+'" x2=".2" y2="1"><stop stop-color="#129b42"/><stop offset="1" stop-color="'+c+'"/></linearGradient></defs>');rect(x,y,w,h,'url(#'+id+')',Math.min(w,h)*.11);out.push('<g transform="translate('+x+' '+y+') scale('+w/46+' '+h/48+')">');out.push('<ellipse cx="23" cy="13.5" rx="14.5" ry="5.3" stroke="white" stroke-width="1.9" fill="none"/>');path('M8.5 13.5l3.6 23q10.9 7.5 21.8 0l3.6-23',white,1.9);path('M22.6 24.7q7 3.7 14 1.4',white,1.9);out.push('<circle cx="23" cy="29.4" r="2.3" stroke="white" stroke-width="1.7" fill="none"/>');out.push('</g>')}
function sourceIcon(box,c,mode='color'){let [x,y,w,h]=box,xx=Math.round(x*2.4),yy=Math.round(y*2.4),ww=Math.round(w*2.4),hh=Math.round(h*2.4),stride=Math.ceil(ww/8),bits=Buffer.alloc(stride*hh),rgb=c.slice(1).match(/../g).map(v=>parseInt(v,16)),votes=[],top=[],bottom=[];
function hue(a){let [r,g,b]=a,M=Math.max(...a),m=Math.min(...a),d=M-m;if(!d)return 0;let t=M===r?(g-b)/d:M===g?(b-r)/d+2:(r-g)/d+4;return (t*60+360)%360}
let target=hue(rgb);for(let j=0;j<hh;j++)for(let i=0;i<ww;i++){let k=((yy+j)*SW+xx+i)*3,q=[raw[k],raw[k+1],raw[k+2]],max=Math.max(...q),min=Math.min(...q),H=hue(q),diff=Math.min(Math.abs(H-target),360-Math.abs(H-target));let on=mode==='dark'?max<170:((max-min)>44 && min<182 && diff<28);if(on){bits[j*stride+(i>>3)]|=128>>(i&7);if((max-min)>78&&min<137){votes.push(q);(j<hh/2?top:bottom).push(q)}}}
let pbm=Buffer.concat([Buffer.from('P4\n'+ww+' '+hh+'\n'),bits]);let p=spawnSync('potrace',['-s','-o','-','--turdsize','2','--alphamax','.9','--opttolerance','.24'],{input:pbm,encoding:'utf8'});if(p.status!==0)throw Error(p.stderr);let g=p.stdout.match(/<g[\s\S]*<\/g>/)?.[0];let med=(vs)=>vs.length?('#'+[0,1,2].map(k=>vs.map(q=>q[k]).sort((a,b)=>a-b)[Math.floor(vs.length/2)].toString(16).padStart(2,'0')).join('')):c;let color=med(votes),a=med(top),b=med(bottom),id='src'+x+'_'+y+'_'+c.replace('#',''),gradient=top.length>10&&bottom.length>10&&a!==b;let def=gradient?'<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>':'';if(g)out.push('<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+ww+' '+hh+'" preserveAspectRatio="none">'+def+g.replace(/fill="#000000"/g,'fill="'+(gradient?'url(#'+id+')':color)+'"')+'</svg>')}

const B='#066fd4',G='#00805b',P='#8430d7',O='#f9700c',R='#da1e30',D='#102747', T='#031f88', W='#fff';
function tx(x,y,w,t,s=13,c=D,b=400){text(x,y,w,t,s,c,b,'start',s*1.12)}
function ct(x,y,w,t,s=13,c=D,b=700){center(x,y,w,t,s,c,b,s*1.12)}
function card(x,y,w,h,n,t,co=B){sec=n;sectionHeader=true;rect(x,y,w,h,'#f6fcfd',8,'#d2e9ee',1);rect(x+3,y+2,34,28,co,5);ct(x+4,y+23,32,String(n),21,W);tx(x+44,y+22,w-49,t,15.5,co===G?'#09432e':co===R?'#a21320':co===O?'#a94102':T,700);sectionHeader=false}
function bullet(x,y,w,items,s=12.4,step=3){let yy=y;for(let a of items){a=Array.isArray(a)?a:[a];circle(x+2,yy-4,2,D);tx(x+12,yy,w-12,a,s);yy+=a.length*s*1.12+step}}
function strip(x,y,w,h,t,co=B,bg='#d8edf9',s=12){rect(x,y,w,h,bg,5);let ar=Array.isArray(t)?t:[t];ct(x+5,y+(h-ar.length*s*1.12)/2+s,w-10,ar,s,co,700)}
function ico(x,y,w,h,name){const raw=fs.readFileSync(process.argv[4]+'/'+name+'.svg');out.push('<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" href="data:image/svg+xml;base64,'+raw.toString('base64')+'"/>')}
function sym(box,c){sourceIcon(box,c,c==='#141414'?'dark':'color')}
function ar(x,y,x2,y2=y,c=B){path('M'+x+' '+y+'L'+x2+' '+y2,c,2);let a=Math.atan2(y2-y,x2-x);path('M'+(x2-7*Math.cos(a-.45))+' '+(y2-7*Math.sin(a-.45))+'L'+x2+' '+y2+'L'+(x2-7*Math.cos(a+.45))+' '+(y2-7*Math.sin(a+.45)),c,2)}
function step(x,y,n,arr,w=126){circle(x+12,y-4,12,B);ct(x+2,y+1,20,String(n),14,W);tx(x+29,y-4,w-29,arr,11.1)}

function box(x,y,w,h,n,t,c=B){sec=n;sectionHeader=true;rect(x,y,w,h,'#f5fbfd',4,'#cfe4ec',.9);rect(x,y,w,27,'#075c91',4);circle(x+17,y+13.5,13,c);ct(x+4,y+20,26,String(n),18,W);tx(x+40,y+19,w-45,t,15,W,700);sectionHeader=false}
function iconRows(x,y,w,rows,s=11.4,st=37){rows.forEach(([b,c,a],i)=>{let yy=y+i*st;sym(b,c);let ar=Array.isArray(a)?a:[a];tx(x+44,yy,w-44,ar[0],s,D,700);if(ar.length>1)tx(x+44,yy+s*1.05,w-44,ar.slice(1),s,D,400)})}
function checks(x,y,w,a,s=12,st=22){a.forEach((q,i)=>{let yy=y+st*i;circle(x+6,yy-4,7,G);path('M'+(x+2)+' '+(yy-4)+'l3 3 5-6',W,1.4);tx(x+17,yy,w-17,q,s)})}
function tab(x,y,w,h,rows){let cols=[.19,.38,.43];rows.forEach((row,i)=>{let xx=x;row.forEach((a,j)=>{let ww=w*cols[j];rect(xx,y+i*h,ww,h,i===0?'#0879b2':'#f0f8fc',0,'#c4e1ec',.55);tx(xx+3,y+i*h+h*.77,ww-6,a,9.7,i===0?W:D,i===0||j===0?700:400);xx+=ww})})}

const TE='#008ea9',PU='#8837a5',PI='#d239a4',OR='#ed731d',GR='#32964c',RD='#dc3142';
function section(x,y,w,h,n,t,c){sec=n;sectionHeader=true;let hh=n>=19?21:28;rect(x,y,w,h,'#fbfdfe',4,'#d5e7ee',.85);rect(x,y,w,hh,c,4);circle(x+15,y+hh/2,hh/2-1,W);ct(x+2,y+hh/2+5.5,26,String(n),n>=19?15:19,c);tx(x+40,y+hh/2+5.4,w-45,t,n>=19?13.5:15.5,W,700);sectionHeader=false}
function azure(x,y,w,h){out.push('<g transform="translate('+x+' '+y+') scale('+w/82+' '+h/66+')">');path('M28 0H55L18 62H0Z','none',0,'#66c9ef');path('M55 0L82 66H31L48 53 38 31Z','none',0,'#168bd8');path('M48 53L31 66H82L62 37Z','none',0,'#1eadea');out.push('</g>')}
function cloud(x,y,w,h,c=B){out.push('<g transform="translate('+x+' '+y+') scale('+w/50+' '+h/42+')">');path('M9 38C-3 36 0 19 12 17C12 5 25 0 33 10C38 9 46 15 45 23C53 26 51 38 41 38Z','none',0,c);out.push('</g>')}
function globe(x,y,w,h,c){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')"><circle cx="20" cy="20" r="17.5" fill="none" stroke="'+c+'" stroke-width="1.8"/><ellipse cx="20" cy="20" rx="8.3" ry="17.5" fill="none" stroke="'+c+'" stroke-width="1.6"/></g>');path('M'+(x+w*.06)+' '+(y+h*.5)+'h'+w*.88+' M'+(x+w*.13)+' '+(y+h*.28)+'h'+w*.74+' M'+(x+w*.13)+' '+(y+h*.72)+'h'+w*.74,c,1.2)}
function rows(x,y,w,items,st=35,s=11.6){for(let i=0;i<items.length;i++){let [b,c,a,d]=items[i];if(c==='globe')globe(...b,B);else sym(b,c);tx(x,y+i*st,w,a,s,D,400);if(d)tx(x,y+i*st+s*1.1,w,d,s,D)}}
function db(x,y,w,h){out.push('<g transform="translate('+x+' '+y+') scale('+w/75+' '+h/80+')">');path('M3 18L38 0L72 18V26L38 44L3 26V39L38 57L72 39V50L38 68L3 50V61L38 79L72 61V50','#e53536',3.5);out.push('</g>')}
function originalArt(x,y,w,h){const argv=[String(Math.round(x*SW/1600)),String(Math.round(y*SH/900)),String(Math.round((x+w)*SW/1600)),String(Math.round((y+h)*SH/900))];let p=spawnSync('python3',['-c','from PIL import Image; import sys,io; im=Image.frombytes("RGB",(3840,2160),open(sys.argv[1],"rb").read()); b=io.BytesIO(); im.crop(tuple(map(int,sys.argv[2:]))).save(b,format="PNG"); sys.stdout.buffer.write(b.getvalue())',process.argv[2],...argv],{maxBuffer:2000000});if(p.status!==0)throw Error(p.stderr.toString());out.push('<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" href="data:image/png;base64,'+p.stdout.toString('base64')+'"/>')}
const H='#07599d',C='#f5fbfd',CY='#1299b2',MAG='#d53e8a',VIO='#9257bc',GRN='#25a16a',ORNG='#f9771a';
function panel(x,y,w,h,n,t,c){sec=n;sectionHeader=true;rect(x,y,w,h,C,5,'#d4e7ec',1);let hh=n>=17?27:31;rect(x,y,w,hh,c,5);circle(x+17,y+hh/2,11.5,W);ct(x+6,y+hh/2+5.5,22,String(n),17,c);tx(x+43,y+hh/2+5.5,w-47,t,16,W,700);sectionHeader=false}
function list(x,y,w,items,s=11.5,step=17,c=B,mark='check'){let yy=y;for(let a of items){a=Array.isArray(a)?a:[a];if(mark==='check')path('M'+x+' '+(yy-5)+'l3 3 5-6',c,2);else if(mark==='square'){rect(x,yy-9,9,9,c,1);path('M'+(x+1.5)+' '+(yy-5)+'l2.2 2 4-4',W,1)}else {out.push('<circle cx="'+(x+4)+'" cy="'+(yy-4)+'" r="3" fill="none" stroke="'+c+'" stroke-width="2"/>')}tx(x+15,yy,w-15,a,s);yy+=step+(a.length-1)*s*1.12}}
function rich(x,y,w,label,body,s=11.8){let a=face('Liberation Sans',true).measure(label)*s*.89;tx(x,y,a+3,label,s,D,700);tx(x+a+4,y,w-a-4,body,s,D)}
function blobIcon(b){let [x,y,w,h]=b;out.push('<g transform="translate('+x+' '+y+') scale('+w/24+' '+h/24+')">');path('M3 7l3-5h12l3 5Z','none',0,'#0968b9');path('M2 9H22L20 19 16 22H7L4 19Z','none',0,'#087acb');path('M6 12h12m-11 4h9m-8 3h6',W,1.5);out.push('</g>')}
function lakeIcon(b){let [x,y,w,h]=b;out.push('<g transform="translate('+x+' '+y+') scale('+w/24+' '+h/24+')">');path('M2 5V21H22V7H12L9 3H4Z','none',0,'#788c8f');rect(2,7,20,15,'#15a8bf',2);rect(2,6,12,16,'#163a52',2);out.push('<ellipse cx="8" cy="5.8" rx="6" ry="3" fill="#334f61"/>');path('M14 8l3 1h5v1H14Z','none',0,'#e3d9a1');out.push('</g>')}
function sourceRow(x,y,w,box,label,body=null,c=B,s=11.4){if(box[0]===1105&&box[1]===130)blobIcon(box);else sym(box,c);tx(x,y,w,label,s,D,body?700:400);if(body)tx(x,y+s*1.12,w,body,s,D)}

const PUR='#7933dc',PNK='#e527a0',GN='#12ad4b',RED='#ed192b',TEAL='#009cb9',ORANGE='#fa7214';
function bar(x,y,w,h,n,t,c){sec=n;sectionHeader=true;rect(x,y,w,h,'#f5fbff',4,'#d3e7ed',1);rect(x,y,w,29,c,4);circle(x+15,y+14.5,12,W);ct(x+3,y+20,24,String(n),18,c);tx(x+38,y+20,w-43,t,15.8,W,700);sectionHeader=false}
function foot(x,y,w,h,a,bg='#d9effa',c=T){rect(x,y,w,h,bg,4);let l=Array.isArray(a)?a:[a];ct(x+3,y+(h-l.length*13)/2+12,w-6,l,12,c,500)}
function rlist(x,y,w,rows,step=20,s=12,color=B){rows.forEach((a,i)=>{let [b,q]=a;sym(b,color);tx(x,y+i*step,w,q,s,D)})}
function checkGreen(x,y,w,rows){let yy=y;rows.forEach(a=>{let l=Array.isArray(a)?a:[a];circle(x+7,yy-4,8,'#078e36');path('M'+(x+3)+' '+(yy-4)+'l3 3 5-6',W,1.5);tx(x+19,yy,w-19,l,11.6,D);yy+=18.3+(l.length-1)*12})}

const NB='#072f86',NN='#141d2d',LL='#0564df',PV='#8955ed',LG='#e6f4fc';function nsec(x,y,w,h,n,title){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfdff',8,'#cce5f1',1);rect(x+10,y+6,24,24,'#075fdb',4);ct(x+12,y+23,20,String(n),16,W);tx(x+46,y+22,w-51,title,15.2,NB,700);sectionHeader=false}
function light(x,y,w,h,t,s=12){rect(x,y,w,h,'#e7f4fc',5);let ar=Array.isArray(t)?t:[t];ct(x+6,y+(h-ar.length*s*1.2)/2+s,w-12,ar,s,NN,400)}
function tick(x,y,w,a,s=12,step=22,c=LL){let yy=y;for(let q of a){let l=Array.isArray(q)?q:[q];let rr=Math.min(7,step*.37);circle(x+rr,yy-4,rr,c);path('M'+(x+rr*.45)+' '+(yy-4)+'l'+rr*.38+' '+rr*.38+' '+rr*.72+' '+(-rr*.85),W,Math.max(1,rr*.22));let indent=rr<5?12:20;tx(x+indent,yy,w-indent,l,s,NN);yy+=step+(l.length-1)*s*1.1}}
function lab(x,y,w,t,s=12,b=700){ct(x,y,w,t,s,NN,b)}
function grad(id,x,y,w,h){out.push('<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a64ee"/><stop offset="1" stop-color="#31b7e4"/></linearGradient></defs>');rect(x,y,w,h,'url(#'+id+')',10)}
function sample(x,y,w,a,s=10,step=12){let fit=Math.min(s,...a.map(q=>(w-1)/Math.max(1,(Array.isArray(q)?q[0]:q).length)/.61));a.forEach((q,i)=>{let [str,c]=Array.isArray(q)?q:[q,NN];out.push('<text x="'+x+'" y="'+(y+i*step)+'" font-family="Liberation Mono" font-size="'+fit+'" fill="'+c+'" xml:space="preserve">'+esc(str)+'</text>')})}
function iconLabel(x,y,w,q,ico,c=LL){sym(ico,c);tx(x,y,w,q,11.8,NN)}
function miniFoundry(x,y,w,h){out.push('<g transform="translate('+x+' '+y+') scale('+w/24+' '+h/27+')">');path('M13 2h7v20h-8Z','none',0,'#8a55e6');path('M16 8h8v9h-8Z','none',0,'#0c94dd');path('M9 2h9L12 25H1Z','none',0,'#226be9');out.push('</g>')}

const TR='#086dd4',TD='#0a1b3d';
function tsec(x,y,w,h,n,title){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfdff',7,'#d5ebf5',.8);circle(x+26,y+22,15,TR);ct(x+17,y+29,18,String(n),21,W);tx(x+53,y+28,w-60,title,18,TD,700);sectionHeader=false}
function trText(x,y,w,a,s=13,b=400){tx(x,y,w,a,s,TD,b)}
function lines(x,w,rows,s=12.4){for(const [yy,box,title,desc] of rows){if(box)sym(box,TR);trText(x,yy,w,title,s,700);if(desc)trText(x,yy+s*1.18*(Array.isArray(title)?title.length:1),w,desc,s,400)}}
function twocol(x,y,w,h){rect(x,y,w,h,'#e5f3fb',5)}
function tmark(x,y,w,h,c=TR){out.push('<g transform="translate('+x+' '+y+') scale('+w/78+' '+h/70+')">');rect(1,1,40,39,'#0d9fdd',5);path('M9 14h23m-12-8v8M13 15q4 13 18 17m-4-17Q21 28 10 33',W,3.6);rect(32,30,44,38,'#0862b3',5);path('M42 59l11-20 11 20m-18-7h15',W,4);path('M47 8q19 2 24 14m-6-4 6 5 2-8M26 61Q8 57 7 45m-3 6 3-7 6 5','#5d93bc',3.1);out.push('</g>')}
function translateSymbol(x,y,w,h,c=TR){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M3 10h17m-8-6v6M6 13q4 11 14 12m-4-12Q11 21 4 25',c,2.6);path('M23 34l7-16 7 16m-11-5h8',c,2.8);path('M22 4h13v11m-5-5 5 5 5-5M18 36H4V26',c,1.8);out.push('</g>')}
function outlineMonitor(b,c=TR){let [x,y,w,h]=b;out.push('<g transform="translate('+x+' '+y+') scale('+w/32+' '+h/28+')">');rect(2,1,28,19,'none',1,c,2.5);rect(5,4,22,13,'#dceffc',0);path('M16 20v5m-8 1h16',c,2);out.push('</g>')}
function userI(b,c=TR){let [x,y,w,h]=b;circle(x+w/2,y+h*.27,w*.22,c);path('M'+(x+w*.1)+' '+(y+h*.95)+'v-'+(h*.17)+'q'+(w*.4)+' -'+(h*.52)+' '+(w*.8)+' 0v'+(h*.17)+'Z','none',0,c)}
function arrowBoth(x,y,x2,y2,c=TR,dash=false){if(dash){out.push('<path d="M'+x+' '+y+'L'+x2+' '+y2+'" fill="none" stroke="'+c+'" stroke-width="1.2" stroke-dasharray="5 3"/>');path('M'+(x+9)+' '+(y-5)+'L'+x+' '+y+'l9 5M'+(x2-9)+' '+(y2-5)+'L'+x2+' '+y2+'l-9 5',c,1.7)}else{ar(x,y,x2,y2,c);ar(x2,y2,x,y,c)}}


const FB='#0875db',FD='#142b4b',FP='#7943de',FC='#079caa';
function fsPanel(x,y,w,h,n,t){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',6,'#b6dff0',1);rect(x+1,y+1,w-2,32,'#f4faff',5);circle(x+24,y+18,15,FB);ct(x+11,y+24,26,String(n),19,W);tx(x+49,y+24,w-54,t,16,NB,700);sectionHeader=false}
function fr(x,y,w,t,desc,box,c=FB,kind='trace'){if(kind==='gear')exactGear(box,c);else if(kind==='doc')exactDoc(box,c,false,true);else if(kind==='db'){let [bx,by,bw,bh]=box;out.push('<g transform="translate('+bx+' '+by+') scale('+bw/30+' '+bh/35+')">');path('M2 5v24q13 9 26 0V5Z','none',0,c);out.push('<ellipse cx="15" cy="5" rx="13" ry="5" fill="'+c+'" stroke="white" stroke-width="1"/>');path('M2 14q13 8 26 0M2 22q13 8 26 0',W,1.4);out.push('</g>')}else sym(box,c);tx(x,y,w,t,12.5,FD,desc?700:400);if(desc)tx(x,y+15,w,desc,12.1,FD)}
function fTick(x,y,w,rows,s=12.4,step=25){let yy=y;for(let a of rows){let l=Array.isArray(a)?a:[a];let rr=Math.min(9,step*.34);circle(x+rr,yy-4,rr,FB);path('M'+(x+rr*.45)+' '+(yy-4)+'l'+rr*.4+' '+rr*.4+' '+rr*.8+' '+(-rr*.84),W,Math.max(1,rr*.2));tx(x+rr*2+7,yy,w-rr*2-7,l,s,FD);yy+=step+(l.length-1)*s*1.13}}
function fShield(x,y,w,h){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/48+')">');path('M20 1L39 8V24Q39 38 20 47Q1 38 1 24V8Z','none',0,FB);path('M20 1v46q19-9 19-23V8Z','none',0,'#0759b7');out.push('</g>')}
function fCube(x,y,w,h,c=FP){out.push('<g transform="translate('+x+' '+y+') scale('+w/30+' '+h/35+')">');path('M15 0L30 8 15 17 0 8Z','none',0,'#a17bf0');path('M0 8L15 17V35L0 26Z','none',0,c);path('M15 17L30 8V26L15 35Z','none',0,'#6537cb');path('M0 8l15 9L30 8M15 17v18',W,1.1);out.push('</g>')}
function fGraph(x,y,w,h,c=FB){out.push('<g transform="translate('+x+' '+y+') scale('+w/35+' '+h/35+')">');path('M17 4L4 16l13 16 14-16-14-12m0 0v28M4 16h27',c,2);[[17,4],[4,16],[31,16],[17,32]].forEach(([xx,yy])=>circle(xx,yy,4,c));out.push('</g>')}
function fStar(x,y,w,h,c=FP){let cx=x+w/2,cy=y+h/2;path('M'+cx+' '+y+'Q'+(cx+w*.13)+' '+(cy-h*.12)+' '+(x+w)+' '+cy+'Q'+(cx+w*.13)+' '+(cy+h*.12)+' '+cx+' '+(y+h)+'Q'+(cx-w*.13)+' '+(cy+h*.12)+' '+x+' '+cy+'Q'+(cx-w*.13)+' '+(cy-h*.12)+' '+cx+' '+y+'Z','none',0,c)}
function foundryMark(x,y,w,h){let id='fm'+x+'_'+y;out.push('<defs><linearGradient id="'+id+'a" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#2ed0ed"/><stop offset=".6" stop-color="#087ee5"/><stop offset="1" stop-color="#0056c5"/></linearGradient><linearGradient id="'+id+'b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ed5ad3"/><stop offset=".53" stop-color="#6b38c8"/><stop offset="1" stop-color="#144fa6"/></linearGradient></defs><g transform="translate('+x+' '+y+') scale('+w/49+' '+h/56+')">');path('M32 15H47Q50 28 44 33Q42 35 30 35Z','none',0,'url(#'+id+'b)');path('M16 4Q17 0 22 0H35Q39 0 37 6L26 48Q24 56 17 56H1Q-1 56 1 51Z','none',0,'url(#'+id+'a)');path('M35 0Q39 0 37 6L26 48Q24 56 17 56H15L30 0Z','none',0,'url(#'+id+'b)');out.push('</g>')}
function fRich(x,y,w,q,s=12){tx(x,y,w,q,s,FD)}

const OB='#0874cf',OD='#142c43',OT='#0a398e',OG='#0ca9b3',OP='#783adc';
function obp(x,y,w,h,n,t){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',6,'#cce6f0',1);rect(x+1,y+1,w-2,31,'#eff9fe',5);rect(x+12,y+5,26,25,OB,5);ct(x+13,y+24,24,String(n),18,W);tx(x+55,y+24,w-60,t,16,OT,700);sectionHeader=false}
function obGlyph(x,y,w,h,k,c=OB){out.push('<g transform="translate('+x+' '+y+') scale('+w/30+' '+h/30+')">');if(k==='bars'){[8,16,25].forEach((v,i)=>rect(2+i*9,29-v,6,v,c,1))}else if(k==='shield'){path('M15 1l13 5v10Q28 24 15 29Q2 24 2 16V6Z','none',0,c);path('M8 14l5 5 9-11',W,2.4)}else if(k==='check'){rect(2,2,26,26,c,4);path('M7 15l5 5 11-12',W,2.6)}else if(k==='db'){[7,14,21].forEach(yy=>{path('M3 '+yy+'v5q12 7 24 0v-5','none',0,c);out.push('<ellipse cx="15" cy="'+yy+'" rx="12" ry="4" fill="'+c+'" stroke="white" stroke-width=".8"/>')})}else if(k==='doc'){rect(4,2,22,26,c,3);path('M8 8h14m-14 6h14m-14 6h14',W,1.8)}else if(k==='graph'){rect(1,1,28,28,c,4);path('M5 24l6-8 5 4 10-13M21 7h5v5',W,1.8)}else if(k==='bell'){path('M5 23l3-5v-7q0-9 7-9t7 9v7l3 5Z','none',0,c);circle(15,26,3,c)}else if(k==='money'){circle(15,15,14,c);path('M20 7q-12-5-12 3 0 4 7 5t7 5q0 7-13 3M15 3v24',W,1.9)}else if(k==='lock'){rect(4,12,22,17,c,3);path('M9 12V8q0-11 12-7v11',c,2.5);circle(15,19,2,W);path('M15 20v4',W,1.5)}else if(k==='node'){path('M6 15L24 5M6 15L24 25',c,2.3);[[6,15],[24,5],[24,25]].forEach(([xx,yy])=>circle(xx,yy,4.7,c))}else if(k==='warn'){path('M15 1L29 27H1Z','none',0,c);path('M15 9v10',W,2);circle(15,23,1.4,W)}else if(k==='gear'){exactGear([1,1,28,28],c)}else if(k==='search'){out.push('<circle cx="12" cy="12" r="9" fill="none" stroke="'+c+'" stroke-width="3"/>');path('M19 19l9 9',c,3)}else if(k==='star'){path('M15 1l4 9 10 1-7 7 2 11-9-5-9 5 2-11-7-7 10-1Z','none',0,c)}else if(k==='people'){[7,15,23].forEach((xx,i)=>{circle(xx,8,i===1?5:4,c);path('M'+(xx-5)+' 27v-6q0-7 5-7t5 7v6Z','none',0,c)})}else if(k==='cloud'){cloud(0,2,30,27,c)}out.push('</g>')}
function obRows(x,w,ys,a,icons,s=12.4){a.forEach((q,i)=>{let y=ys[i],[k,c]=icons[i];let h=ys.length>1&&Math.min(...ys.slice(1).map((v,j)=>v-ys[j]))<25?18:24;if(k==='trace')sym([x,y-11,h,h],c);else obGlyph(x,y-12,h,h,k,c);tx(x+h+13,y,w-h-13,q,s,OD)})}
function obflow(x,y,w,h,ic,c,t,d){rect(x,y,w,h,'#f2f9fd',5,'#c6e2ef',.9);obGlyph(x+w/2-12,y+12,24,23,ic,c);ct(x+4,y+50,w-8,t,12,OD,700);ct(x+4,y+65,w-8,d,11.3,OD,400)}
function obChart(x,y,w,h,data,c,area=false,bars=false){if(bars){let bw=w/data.length*.56;data.forEach((v,i)=>rect(x+i*w/data.length,y+h-v*h,bw,v*h,c,0));return}let pts=data.map((v,i)=>[x+i*w/(data.length-1),y+h-v*h]);if(area)path('M'+pts.map(p=>p.join(' ')).join('L')+'L'+(x+w)+' '+(y+h)+'H'+x+'Z','none',0,'#d9f1e9');path('M'+pts.map(p=>p.join(' ')).join('L'),c,1.4)}
function obTable(x,y,ws,rh,rows,s=9.7){roleOverride='comparison-table';rows.forEach((r,i)=>{let xx=x;r.forEach((v,j)=>{let ww=ws[j];rect(xx,y+i*rh,ww,rh,i===0?'#e1f2fc':'#f8fcff',0,'#c3e2ed',.6);(j===0?tx:ct)(xx+3,y+i*rh+rh*.76,ww-6,v,s,v==='✓'?'#0a8e50':OD,i===0?700:400);xx+=ww})});roleOverride=null}

const ABlue='#087dd9',AGreen='#22a147',APurple='#8144d8',APink='#e52b9f',AOrange='#fb681b',ACyan='#00a3c4',ARed='#ed284b',ANavy='#082e79',ABody='#153452';
function aPanel(x,y,w,h,n,title,c=ABlue){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',5,'#d2e7f1',.9);let hh=y>=777?20:29;rect(x,y,w,hh,c,5);rect(x,y+hh-6,w,6,c,0);circle(x+16,y+hh/2,hh===20?9.3:12.5,W);ct(x+4,y+(hh===20?14:20),24,String(n),hh===20?13.7:17.5,c,700);tx(x+41,y+(hh===20?14:20),w-45,title,hh===20?13.5:15.4,W,700);sectionHeader=false}
function aFoot(x,y,w,h,t,bg='#e2f2fc'){rect(x,y,w,h,bg,4);ct(x+4,y+h/2+(Array.isArray(t)?-1:4),w-8,t,12,ANavy,700)}
function aIcon(x,y,w,h,k,c=ABlue){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');let e=(cx,cy,rx,ry,fill,stroke='none',sw=.7)=>out.push('<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>');if(k==='db'){path('M5 8v24q15 10 30 0V8Z','none',0,c);e(20,8,15,6,c,W,1.2);path('M5 16q15 9 30 0M5 24q15 9 30 0',W,1.3)}else if(k==='binocular'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/32+')">');path('M4 18l6-14h7l3 8 3-8h7l6 14-5 9H9Z','none',0,'#123e6b');circle(10,22,8,'#123e6b');circle(30,22,8,'#123e6b');circle(10,22,5.5,'#fff');circle(30,22,5.5,'#fff');out.push('</g>');return}if(k==='plc'||k==='plant'||k==='site'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M4 20l10-6v6l10-6v6l10-5V5h3v32H4Z','none',0,'#2e617f');for(let i=0;i<3;i++)rect(9+i*9,27,5,6,'#fff',.4);if(k!=='site'){path('M6 8l6 5m-3-8 8 7M24 9l-4 6','#2e617f',1.7);circle(6,7,2,'#2e617f');circle(26,7,2,'#2e617f')}out.push('</g>');return}if(k==='cube'){path('M20 2L38 11 20 22 2 11Z','none',0,c);path('M2 11L20 22v16L2 28Z','none',0,c);path('M20 22L38 11v17L20 38Z','none',0,c);path('M2 11l18 11 18-11M20 22v16',W,1.4)}else if(k==='globe'){globe(1,1,38,38,c)}else if(k==='table'){rect(4,3,32,34,c,3);path('M9 9h22M9 16h22M9 23h22M9 30h22M19 9v21',W,1.1)}else if(k==='monitor'){rect(2,3,36,25,'none',2,c,3);path('M20 28v8m-10 1h20',c,3)}else if(k==='code'){path('M12 10L2 20l10 10m16-20 10 10-10 10m-4-24-8 28',c,3.2)}else if(k==='fx'){path('M27 3q-10-5-14 14l-3 15q-3 8-8 3m6-17h17m1 5 9 14m0-14-9 14',c,2.8)}else if(k==='refresh'){out.push('<path d="M6 18a15 15 0 0 1 26-9M34 22A15 15 0 0 1 8 31" fill="none" stroke="'+c+'" stroke-width="3.2"/>');path('M25 9h9v-9M15 31H6v9',c,2.5)}else if(k==='funnel'){path('M1 5H39L26 21v14l-12 5V21Z','none',0,c)}else if(k==='stream'){azure(3,0,34,26);path('M3 27q6-7 11 0t11 0t12 0M3 35q6-7 11 0t11 0t12 0',c,2.7)}else if(k==='event'){rect(3,5,34,30,c,3);[10,20,30].forEach(xx=>{circle(xx,15,3,W);circle(xx,25,3,W)});path('M4 20h32',W,1)}else if(k==='mail'){rect(1,6,38,28,c,3);path('M2 7l18 15L38 7',W,1.8)}else if(k==='camera'){rect(2,12,36,24,c,4);rect(11,6,17,8,c,2);out.push('<circle cx="20" cy="24" r="8" fill="none" stroke="white" stroke-width="2"/>')}else if(k==='bank'){path('M20 1L39 12H1Z','none',0,c);[7,17,27].forEach(xx=>rect(xx,14,6,19,c,0));rect(2,35,36,4,c,0)}else if(k==='share'){path('M2 12l12-6 13 6v21l-13 5-12-6Z','none',0,c);path('M14 6v32m0-20 19-14m-19 14 19 13',W,1.5);circle(34,4,4,c);circle(34,31,4,c)}else if(k==='folder'){path('M2 8h15l5 5h16v24H2Z','none',0,c);path('M2 8h15l5 5h16',c,2)}else if(k==='bucket'){path('M3 8l4 27q13 6 26 0l4-27Z','none',0,c);e(20,8,17,6,c,W,1)}else if(k==='file'){path('M7 2h18l9 10v26H7Z','none',0,c);path('M25 2v10h9M12 17h16M12 23h16M12 29h12',W,1.7)}else if(k==='flask'){path('M15 2h10v15L38 35q2 3-3 3H5q-5 0-3-3l13-18Z','none',0,c);path('M9 26h22',W,1.8)}else if(k==='calculator'){rect(6,1,28,38,c,3);rect(10,5,20,8,W,1);for(let i=0;i<9;i++)rect(11+i%3*7,17+Math.floor(i/3)*6,4,4,W,0)}else if(k==='factory'){path('M3 5q5-5 10 0v17L23 15v8l14-9v23H3Z','none',0,c);[13,23,32].forEach(xx=>rect(xx,28,5,6,W,0));path('M3 5q5 4 10 0',W,1)}else if(k==='databricks'){[0,1,2].forEach(i=>path('M3 '+(12+i*8)+'l17 9 17-9-17-9Z',c,2))}else if(k==='clock'){out.push('<circle cx="20" cy="20" r="17" fill="none" stroke="'+c+'" stroke-width="3"/>');path('M20 8v13l8 6',c,2.8)}else if(k==='bolt'){path('M23 1L4 23h14l-5 16L36 15H21Z','none',0,c)}else if(k==='play'){circle(20,20,18,c);path('M15 10L31 20 15 30Z','none',0,W)}else if(k==='server'){[0,1,2].forEach(i=>{rect(2,2+i*12,36,10,c,2);circle(7,7+i*12,1.6,W);path('M12 '+(7+i*12)+'h19',W,1)})}else if(k==='sql'){rect(5,2,30,36,c,5);out.push('<text x="20" y="25" font-family="Liberation Sans" font-size="11" font-weight="700" text-anchor="middle" fill="white">SQL</text>')}else if(k==='pbi'){[13,22,34].forEach((h,i)=>rect(3+i*11,39-h,10,h,['#f8d34d','#ffc821','#e7a50e'][i],1))}else if(k==='excel'){rect(11,4,26,32,'#087c48',3);path('M18 8h15m-15 7h15m-15 7h15m-15 7h15m-7-21v24',W,1);rect(1,9,20,23,'#0a6c3b',2);path('M6 15l10 11m0-11L6 26',W,2.7)}else if(k==='bulb'){circle(20,14,11,c);path('M12 20l3 11h10l3-11M17 34h6',c,2,c);path('M20 0v-3M4 5l-3-3M36 5l3-3M3 18H0M37 18h3',c,1.5)}else if(k==='cap'){path('M1 13L20 3 39 13 20 24Z','none',0,c);path('M8 19v13q12 8 24 0V19l-12 7Z','none',0,c);path('M38 15v16',c,1.4)}else if(k==='synapse'){path('M20 1L38 10v20l-18 10L2 30V10Z','none',0,c);path('M11 24l16-11m-15 4v14l16-11V9',W,2)}else if(k==='lake'){rect(3,6,34,30,c,3);rect(2,2,20,9,'#53b9e0',2);path('M7 20q6-5 12 0t12 0M7 27q6-5 12 0t12 0',W,1.6)}else if(k==='agent'){rect(13,14,14,15,c,3);circle(20,7,6,c);path('M13 18H5v7m22-7h8v7M15 29l-7 8m17-8 7 8',c,2.7)}else if(k==='check'){circle(20,20,18,c);path('M10 20l7 7 14-17',W,3)}else if(k==='warning'){path('M20 1L39 37H1Z','none',0,c);path('M20 10v15',W,3);circle(20,31,2,W)}else obGlyph(1,1,38,38,k,c);out.push('</g>')}
function aRows(x,w,ys,a,icons,s=12.3,c=ABlue,iconH=18){a.forEach((q,i)=>{let y=ys[i],k=Array.isArray(icons)?icons[i]||icons[0]:icons,col=Array.isArray(k)?k[1]:c;if(Array.isArray(k))k=k[0];if(k==='dot')circle(x+5,y-4,2.4,col);else aIcon(x,y-iconH*.64,iconH,iconH,k,col);tx(x+(k==='dot'?15:iconH+9),y,w-(k==='dot'?15:iconH+9),q,s,ABody)})}
function aHead(title,sub,labels,ending){rect(0,0,1600,900,W,0);rect(0,0,1600,90,'#0568c4',0);azure(22,12,82,64);tx(114,37,135,['Microsoft','Azure'],28,W,700);path('M255 12v65','#d6ebff',1.4);ct(365,51,742,title,52,W,700);ct(364,76,745,sub,19,W,700);labels.forEach(([k,q],i)=>{let x=1160+i*79;aIcon(x+14,16,31,32,k,W);ct(x,62,76,q,11.5,W,400)});cloud(1480,5,115,85,'#e6f7ff');ct(1492,25,95,ending,11.7,ANavy,700)}
function aTab(x,y,ws,heights,rows,s=10){let yy=y;rows.forEach((r,i)=>{let xx=x,h=heights[i]??heights[0];r.forEach((q,j)=>{let w=ws[j];rect(xx,yy,w,h,i===0?'#dceffc':'#fbfdff',0,'#b9d7ec',.65);let lines=Array.isArray(q)?q:[q];(j===0?tx:ct)(xx+3,yy+h/2+3-(lines.length-1)*s*.52,w-6,lines,s,q==='✓'||q==='Yes'||(j===1&&i>1)?'#149b4b':q==='×'||q==='No'?'#de2732':ABody,i===0?700:400);xx+=w});yy+=h})}
function aSave(){fs.writeFileSync(process.argv[3],'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="7680" height="4320" viewBox="0 0 1600 900">'+finalText().replace(/ href="data:image/g,' xlink:href="data:image')+'</svg>')}


function cpIcon(x,y,w,h,k,c=ABlue){let official={app:'azure-app-service',sql:'azure-sql-database',cosmos:'azure-cosmos-db',storage:'azure-storage-account',container:'azure-container-registry'}[k];if(official&&fs.existsSync(process.argv[4]+'/'+official+'.svg')){ico(x,y,w,h,official);return}out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');if(k==='databaseOutline'){out.push('<ellipse cx="20" cy="7" rx="15" ry="5" fill="none" stroke="'+c+'" stroke-width="2.2"/>');path('M5 7v23q15 10 30 0V7M5 15q15 10 30 0M5 23q15 10 30 0',c,2.1)}else if(k==='shieldOutline'){path('M20 2L35 8v12q-1 12-15 18Q6 32 5 20V8Z',c,2.5,'none');path('M12 19l6 6 10-12',c,2.5)}else if(k==='cubeCluster'){aIcon(9,0,22,24,'cube',c);aIcon(0,16,21,24,'cube',c);aIcon(19,16,21,24,'cube',c)}else if(k==='award'){circle(20,15,14,c);path('M10 26L4 39l10-4 6 4 3-13m4-2 9 15-10-4-4 4',c,1,c);path('M20 5l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z','none',0,W)}else if(k==='sliders'){[8,20,32].forEach((y,i)=>{path('M3 '+y+'h34',c,3);circle([26,12,24][i],y,5,c)})}else if(k==='info'){circle(20,20,18,c);circle(20,10,2.2,W);path('M20 15v16m-5 0h10',W,3)}else if(k==='goal'){[17,11,5].forEach(r=>out.push('<circle cx="19" cy="21" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="2.5"/>'));path('M20 20L38 2m-8 1 8-1-1 8',c,3)}else if(k==='gauge'){path('M3 30A17 17 0 1 1 37 30',c,3);path('M20 25l9-13',c,3);circle(20,25,3,c)}else if(k==='tag'){path('M2 20L22 2H37V17L17 37Z','none',0,c);circle(29,10,3,W)}else if(k==='gift'){rect(5,15,30,23,c,2);path('M4 10h32v8H4Z','none',0,c);path('M20 10v28M20 10q-17-2-11-8t11 8q17-2 11-8t-11 8',W,2)}else if(k==='app'){circle(20,20,19,'#0078d4');let ps=[[20,5],[32,12],[31,28],[18,35],[7,24],[8,10],[20,20]];path('M20 5L32 12 31 28 18 35 7 24 8 10Z M20 20L20 5M20 20L32 12M20 20L31 28M20 20L18 35M20 20L7 24M20 20L8 10','#9ddffd',1.3);ps.forEach(([xx,yy],i)=>circle(xx,yy,i===6?5:4,i%2?'#5ed8f4':'#97e2f9'))}else if(k==='terminal'){rect(2,5,36,31,c,3);path('M8 12l9 8-9 8m13 0h11',W,2.6)}else if(k==='phone'){rect(8,1,24,38,c,4);rect(11,5,18,27,'#a6e7f8',1);circle(20,35,1.5,W)}else if(k==='web'){rect(2,5,36,31,c,3);rect(5,13,30,20,W,1);path('M6 9h13',W,1.7)}else if(k==='rocket'){path('M12 24Q12 8 34 3Q32 25 16 28L12 24Z',c,2,'none');circle(24,13,4,c);path('M12 22L4 28l8 2 3 5 5-8M10 31l-6 6',c,2)}else if(k==='python'){path('M5 21V12Q5 6 11 6H20V1H28Q35 1 35 8V20H15V25H5Z','none',0,'#3279ae');circle(27,6,2,W);path('M35 20v9q0 6-6 6H20v5H12Q5 40 5 33V21H25V16h10Z','none',0,'#f3c247');circle(13,34,2,W)}else if(k==='net'){rect(2,2,36,36,'#3430cb',4);ct(3,24,34,'.NET',13,W,700)}else if(k==='nodejs'){path('M20 1L37 11V29L20 39 3 29V11Z','none',0,'#6bb647');ct(2,26,36,'n',24,W,700)}else if(k==='java'){path('M9 23h21v8Q20 38 10 31Z','#1584bf',2,'none');path('M6 34q14 6 28 0M10 39h20','#1584bf',1.6);path('M20 1Q12 8 24 14Q27 17 18 20M26 6q-7 7 1 13','#e84c2b',2)}else if(k==='php'){out.push('<ellipse cx="20" cy="20" rx="19" ry="13" fill="#6a7fb6" stroke="#263a6d" stroke-width="1"/>');ct(2,23,36,'php',14,W,700)}else if(k==='ruby'){path('M2 35L6 12 25 1 38 15 29 37Z','none',0,'#bd1328');path('M6 12L20 17 25 1M20 17L29 37 38 15M2 35L20 17','#ef8192',1.3)}else if(k==='docker'){path('M0 24H32Q38 22 40 17Q38 31 27 35Q12 40 3 31Z','none',0,'#138bd6');for(let i=0;i<5;i++)rect(4+i*6,17,5,6,'#138bd6',.6);rect(10,10,5,6,'#138bd6',.6);rect(16,10,5,6,'#138bd6',.6);rect(22,10,5,6,'#138bd6',.6)}else if(k==='cosmos'){circle(20,20,13,'#0785e1');out.push('<ellipse cx="20" cy="20" rx="24" ry="7" transform="rotate(-35 20 20)" fill="none" stroke="#0877cc" stroke-width="3"/>');circle(34,6,3,'#33c6f1')}else if(k==='storage'){aIcon(0,0,40,40,'db',c)}else if(k==='github'){circle(20,20,19,'#19213a');path('M8 17L9 8l8 4h6l8-4 1 9q6 10-7 14v8h-9v-8Q3 27 8 17Z','none',0,W);path('M17 31Q6 36 5 26',W,2.4)}else if(k==='devops'){path('M2 11l8-4v26L2 29ZM10 7L32 1v37L10 33l10-8V12Z','none',0,'#0079d2')}else if(k==='vscode'){path('M3 9l7-4 12 12L34 2l5 3v30l-5 3-12-15L10 35l-7-4 13-11Z','none',0,'#0078d4')}else if(k==='key'){circle(11,11,9,c);circle(11,11,4,W);path('M17 17L36 36m-8-8 6-6m-12 0 5-5',c,4)}else if(k==='pin'){path('M20 1Q1 1 3 18Q4 26 20 39Q36 26 37 18Q39 1 20 1Z','none',0,c);circle(20,14,6,W)}else if(k==='person'){circle(20,9,8,c);path('M4 36v-7Q4 18 20 18t16 11v7Z','none',0,c)}else if(k==='entra'){path('M20 1L39 20 20 39 1 20Z','none',0,'#087bd9');path('M20 1L1 20 20 26Z','none',0,'#37c9f7');path('M20 9L29 20 20 27 10 20Z','none',0,W)}else if(k==='heart'){path('M20 38L3 19Q-1 6 10 4Q17 3 20 10Q23 3 30 4Q41 6 37 19Z','none',0,c);path('M6 20h8l3-5 4 12 4-7h8',W,1.7)}else aIcon(0,0,40,40,k,c);out.push('</g>')}
function cpRows(x,w,ys,items,icons,s=11.7,c=ABlue,ih=18){items.forEach((q,i)=>{let k=Array.isArray(icons)?icons[i]:icons,cc=Array.isArray(k)?k[1]:c;if(Array.isArray(k))k=k[0];if(k==='dot')circle(x+4,ys[i]-4,2.2,cc);else cpIcon(x,ys[i]-ih*.68,ih,ih,k,cc);tx(x+(k==='dot'?12:ih+8),ys[i],w-(k==='dot'?12:ih+8),q,s,ANavy)})}
function cpPanel(x,y,w,h,n,t,c,items,icons,foot,s=11.8){aPanel(x,y,w,h,n,t,c);let first=y+44,bot=y+h-42,count=items.reduce((n,q)=>n+(Array.isArray(q)?q.length:1),0),step=(bot-first)/Math.max(count-1,1),i=0,ys=items.map(q=>{let a=first+i*step;i+=Array.isArray(q)?q.length:1;return a});cpRows(x+12,w-22,ys,items,icons,Math.min(s,step*.88),c,Math.min(23,step*.85));aFoot(x+4,y+h-30,w-8,26,foot,c===AGreen?'#e1f5e4':c===APurple?'#eee5fa':c===AOrange?'#fff0df':c===APink||c===ARed?'#fce6ef':'#e2f2fc')}




const wsB='#057fc8',wsD='#10263e',wsG='#14973d',wsC='#e4f2fa';
function wsPanel(x,y,w,h,n,t){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',4,'#a8dce9',.9);rect(x,y,w,25,wsB,4);rect(x,y+19,w,6,wsB,0);rect(x,y,35,25,'#0065bb',4);ct(x+2,y+20,31,''+n,20,W,700);tx(x+46,y+18,w-52,t,16,W,700);sectionHeader=false}
function wsT(x,y,w,t,s=12.4,b=400){tx(x,y,w,t,s,wsD,b)}
function wsCen(x,y,w,t,s=11.5,b=700){ct(x,y,w,t,s,wsD,b)}
function wsBullet(x,y,w,items,step=16,s=12,kind='check',c=wsG){let yy=y;items.forEach(t=>{if(kind==='dot')circle(x+4,yy-4,2.5,c);else cpIcon(x,yy-11,12,12,kind,c);wsT(x+18,yy,w-18,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.17:0)})}
function wsFoot(x,y,w,h,t,s=11.8){rect(x,y,w,h,wsC,4);wsT(x+10,y+h/2+3.5-(Array.isArray(t)?(t.length-1)*s*.58:0),w-20,t,s)}
function wsLogo(x,y,w,h,c='#0788df'){path('M'+x+' '+(y+h*.13)+'L'+(x+w*.47)+' '+(y+h*.07)+'V'+(y+h*.48)+'H'+x+'Z M'+(x+w*.51)+' '+(y+h*.065)+'L'+(x+w)+' '+y+'V'+(y+h*.48)+'H'+(x+w*.51)+'Z M'+x+' '+(y+h*.52)+'H'+(x+w*.47)+'V'+(y+h*.93)+'L'+x+' '+(y+h*.86)+'Z M'+(x+w*.51)+' '+(y+h*.52)+'H'+(x+w)+'V'+(y+h)+'L'+(x+w*.51)+' '+(y+h*.94)+'Z','none',0,c)}
function wsVM(x,y,w,h){rect(x,y,w,h*.7,'#0787d4',2);aIcon(x+w*.29,y+h*.09,w*.42,h*.45,'cube','#68ccf5');rect(x+w*.43,y+h*.7,w*.14,h*.18,'#7a9cad',1);rect(x+w*.2,y+h*.88,w*.6,h*.1,'#7a9cad',1)}
function wsDisk(x,y,w,h,c='#4db64f'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/36+')">');path('M4 9v20q16 10 32 0V9Z','none',0,c);out.push('<ellipse cx="20" cy="9" rx="16" ry="7" fill="#0798df" stroke="#076ea9" stroke-width="1"/>');path('M4 18q16 9 32 0','#087cb5',1.2);out.push('</g>')}
function wsServer(x,y,w,h){rect(x,y,w*.73,h,'#087cce',2);rect(x+w*.7,y+h*.25,w*.3,h*.75,'#0365b4',2);for(let i=0;i<4;i++)for(let j=0;j<2;j++)rect(x+w*.13+j*w*.27,y+h*.12+i*h*.2,w*.12,h*.12,W,1);rect(x+w*.8,y+h*.4,w*.1,h*.12,W,.5);rect(x+w*.8,y+h*.64,w*.1,h*.12,W,.5)}
function wsLB(x,y,w,h){rect(x,y,w,h,'#56a62b',4);path('M'+(x+w*.5)+' '+(y+h*.12)+'L'+(x+w*.9)+' '+(y+h*.5)+' '+(x+w*.5)+' '+(y+h*.88)+' '+(x+w*.1)+' '+(y+h*.5)+'Z',W,2,'none');circle(x+w*.5,y+h*.5,w*.09,W);path('M'+(x+w*.5)+' '+(y+h*.18)+'v'+h*.64+'M'+(x+w*.18)+' '+(y+h*.5)+'h'+w*.64,W,1.5)}
function wsSym(x,y,w,h,k,c){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');if(k==='chart'){[12,24,36].forEach((v,i)=>rect(3+i*12,38-v,9,v,c,0))}else if(k==='cloudCheck'){cloud(1,5,38,29,c);path('M13 21l6 6 10-12',W,3)}else if(k==='solidShield'){path('M20 1L36 8v13q-1 11-16 18Q5 32 4 21V8Z','none',0,c);path('M20 8v24M12 17h16',W,2.3)}else if(k==='splitShield'){path('M20 1L36 8v13q-1 11-16 18Q5 32 4 21V8Z','none',0,c);path('M20 1L20 39Q5 32 4 21V8Z','none',0,'#41c3f4')}else if(k==='vnet'){path('M12 7L2 20l10 13M28 7l10 13-10 13',c,3);circle(15,20,3,c);circle(25,20,3,c)}else if(k==='lbDiamond'){path('M20 1L39 20 20 39 1 20Z','none',0,c);path('M20 8v24M9 20h22m-15-8 4-4 4 4m-8 16 4 4 4-4m-11-12-4 4 4 4m16-8 4 4-4 4',W,2.4)}else if(k==='entraSolid'){path('M20 1L39 24 20 39 1 24Z','none',0,'#087ac8');path('M20 1L1 24 20 39Z','none',0,'#31c6ec')}else if(k==='cart'){path('M1 4h5l5 23h21l6-19H8',c,2.6,c);circle(15,34,4,c);circle(30,34,4,c)}else if(k==='monitorChart'){rect(2,3,36,27,c,2);path('M7 22l8-9 8 5 9-11',W,2.2);path('M20 31v6m-9 1h18',c,3)}else if(k==='log'){rect(1,18,10,20,c,2);rect(13,8,11,30,c,2);circle(29,13,11,'#087fbe');ct(20,17,18,'LP',10,W,700);path('M4 23h4m-4 6h4m8-12h5m-5 7h5',W,1.6)}else if(k==='workbook'){rect(2,3,36,32,c,3);path('M7 23l8 5 7-10 10-7',W,2.4);path('M6 8h19','#9ad9fa',1.7)}else cpIcon(0,0,40,40,k,c);out.push('</g>')}
function wsFeat(x,y,w,k,c,t,s=11.4){wsSym(x+w/2-19,y,38,34,k,c);wsCen(x+1,y+48,w-2,t,s)}

const dhB='#0579d5',dhG='#089747',dhP='#6941c6',dhO='#ef8908',dhT='#0098a7',dhM='#d62285',dhD='#102c44',dhC='#e1f1fc';
function dhPanel(x,y,w,h,n,t,c=dhB){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',4,'#c6e4e8',.8);rect(x,y,w,33,c,4);rect(x,y+28,w,5,c,0);rect(x,y,35,33,c,5);rect(x,y,35,33,'#ffffff24',4);ct(x+2,y+25,31,''+n,25,W,700);tx(x+45,y+23,w-48,t,16.5,W,700);sectionHeader=false}
function dhTxt(x,y,w,t,s=12.3,b=400){tx(x,y,w,t,s,dhD,b)}
function dhFoot(x,y,w,h,t,c='#e0f0fb',kind='check',ic=dhG){rect(x,y,w,h,c,4);cpIcon(x+9,y+h/2-13,26,26,kind,ic);dhTxt(x+44,y+h/2+4-(Array.isArray(t)?(t.length-1)*6.7:0),w-51,t,12)}
function dhHost(x,y,w,h,c='#0757a9'){rect(x,y,w,h,c,3);rect(x+w*.18,y+h*.17,w*.64,h*.1,'#8ad7ff',1);rect(x+w*.18,y+h*.35,w*.64,h*.1,'#a3e1ff',1);circle(x+w*.62,y+h*.79,w*.095,W)}
function dhVM(x,y,w,h){rect(x,y,w,h*.74,'#0578d6',2);rect(x+w*.24,y+h*.13,w*.52,h*.43,'#aadffc',1);path('M'+(x+w*.3)+' '+(y+h*.49)+'l'+w*.32+' '+(-h*.29),W,1);rect(x+w*.44,y+h*.74,w*.12,h*.14,'#7292b1',1);rect(x+w*.21,y+h*.88,w*.58,h*.1,'#7292b1',1)}
function dhNode(x,y,w,h,t,d,k){rect(x,y,w,h,dhC,5);if(k==='host')dhHost(x+32,y+8,27,h-16);else cpIcon(x+25,y+5,40,h-10,k,dhB);dhTxt(x+70,y+18,w-75,t,13.5,700);if(d)dhTxt(x+70,y+32,w-75,d,11.3)}
function dhBranches(x1,x2,y,ys,c='#144c90'){path('M'+x1+' '+y+'H'+x2,c,1.4);ys.forEach(x=>{path('M'+x+' '+y+'v11',c,1.4);ar(x,y+7,x,y+13,c)})}

const ibD='#092a50',ibB='#087dcc',ibT='#009b9b',ibP='#7c36ce',ibM='#d91553',ibO='#ec6b09',ibY='#f6a800';
function ibPanel(x,y,w,h,n,t,c=ibB){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',5,'#badfe9',.8);rect(x,y,w,37,c,5);rect(x,y+31,w,6,c,0);circle(x+20,y+18,15,({[ibB]:'#32a4e3',[ibT]:'#29bec0',[ibP]:'#a260e2',[ibM]:'#e84582',[ibO]:'#f69638',[ibY]:'#ffc328'})[c]||c);ct(x+5,y+25,30,''+n,22,W,700);tx(x+49,y+26,w-54,t,17,W,700);sectionHeader=false}
function ibTt(x,y,w,t,s=12.5,b=400){tx(x,y,w,t,s,ibD,b)}
function ibCt(x,y,w,t,s=12,b=700){ct(x,y,w,t,s,ibD,b)}
function ibIcon(x,y,w,h,k,c=ibB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');if(k==='gallery'){[0,1,2].forEach(i=>{let x=2+i*10,y=12-i*3;rect(x,y,9,22,'#7935c4',3);rect(x+2,y-5,6,28,'#a161e1',2)});path('M20 3L32 0 39 7V32L29 39 20 33Z','none',0,'#6732b7');path('M20 18l11-6 9 6-9 7Z','none',0,'#c28bf2');path('M20 18v13l11 7V25Z','none',0,'#a46de0');path('M31 25l9-7v13l-9 7Z','none',0,'#9148d4')}else if(k==='linux'){path('M14 9Q13 1 21 1Q30 1 29 10L33 23l-3 9-20 1-3-8Z','none',0,'#17222a');out.push('<ellipse cx="20" cy="22" rx="10" ry="13" fill="#f7f7f5"/>');circle(18,8,2,W);circle(24,8,2,W);circle(18,8,1,'#17222a');circle(24,8,1,'#17222a');path('M17 12h9l-4 4Z','none',0,'#f2b622');path('M12 30L2 36q5 5 15 1l4-5m8-2 9 6q-4 5-14 1l-3-5','none',0,'#edb21d')}else if(k==='win'){wsLogo(1,2,38,35,'#059bdc')}else if(k==='power'){rect(2,4,36,32,'#0874cc',3);path('M8 10l10 11-10 10m12 0h10',W,3)}else if(k==='shell'){rect(1,4,38,32,'#1f2226',3);path('M7 10l10 11-10 10m12 0h12',W,2.5)}else if(k==='wrench'){path('M10 35L25 20Q39 22 38 6L31 13 25 8 31 1Q14 0 17 15L2 29Q-2 39 10 35Z','none',0,c)}else if(k==='pipeline'){path('M2 11l12-5v27L2 28Z M14 6L32 1 39 8V33L32 39 14 33l15-7V12Z','none',0,c)}else if(k==='trophy'){path('M11 2h18v17q0 8-9 8t-9-8ZM11 6H2v6q1 9 9 9M29 6h9v6q-1 9-9 9M20 27v8m-9 3h18',c,3,'none')}else if(k==='money'){circle(20,20,18,c);ct(3,27,34,'$',27,W,700)}else if(k==='network'){path('M3 11h33m-7-6 7 6-7 6M36 29H3m6-6-6 6 6 6',c,3)}else if(k==='list'){rect(6,2,28,36,c,3);[10,20,30].forEach(y=>{path('M10 '+y+'l3 3 5-6m4 3h8',W,1.5)})}else if(k==='monitorChart'||k==='chart'||k==='splitShield')wsSym(0,0,40,40,k,c);else cpIcon(0,0,40,40,k,c);out.push('</g>')}
function ibRow(x,y,w,k,t,c=ibB,s=12.3,h=28){ibIcon(x,y-h*.7,h,h,k,c);ibTt(x+h+12,y,w-h-12,t,s)}
function ibCheck(x,y,w,items,step=21,s=12.1){wsBullet(x,y,w,items,step,s,'check','#13975b')}
function ibMap(x,y,w,h){let scale=2.4,xx=Math.round(x*scale),yy=Math.round(y*scale),ww=Math.round(w*scale),hh=Math.round(h*scale),stride=Math.ceil(ww/8),bits=Buffer.alloc(stride*hh);for(let j=0;j<hh;j++)for(let i=0;i<ww;i++){let k=((yy+j)*SW+xx+i)*3,r=raw[k],g=raw[k+1],b=raw[k+2];if(r>=135&&r<=236&&g>=176&&b>=206&&b-r>=18&&b-r<=90&&g-r>=8&&b-g>=2)bits[j*stride+(i>>3)]|=128>>(i&7)}let pbm=Buffer.concat([Buffer.from('P4\n'+ww+' '+hh+'\n'),bits]);let p=spawnSync('potrace',['-s','-o','-','--turdsize','6','--alphamax','1','--opttolerance','0.20'],{input:pbm,encoding:'utf8'});if(p.status!==0)throw Error(p.stderr);let g=p.stdout.match(/<g[\s\S]*<\/g>/)?.[0];if(g)out.push('<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+ww+' '+hh+'" preserveAspectRatio="none">'+g.replace(/fill="#000000"/g,'fill="#c7e4f3"')+'</svg>')}

const akD='#0b2e64',akB='#087bd2',akG='#0c9a53',akP='#8252cf';
function akPanel(x,y,w,h,n,t,sub,small=false){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',7,'#bedeea',1);rect(x,y,w,small?31:36,'#e6f5fc',7);rect(x,y+25,w,small?6:11,'#e6f5fc',0);circle(x+23,y+19,small?14:17,'#0564a9');ct(x+6,y+26,34,''+n,small?18:22,W,700);tx(x+50,y+22,w-54,t,small?13.3:18,akD,700);if(sub)tx(x+50,y+39,w-54,sub,12.5,akD,700);sectionHeader=false}
function akT(x,y,w,t,s=12.1,b=400){tx(x,y,w,t,s,akD,b)}
function akC(x,y,w,t,s=11.8,b=700){ct(x,y,w,t,s,akD,b)}
function akI(x,y,w,h,k,c=akB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');if(k==='aks'){let ps=[[13,0],[26,5],[1,9],[14,14],[27,18],[2,23],[15,28]];ps.forEach(([x,y])=>{path('M'+x+' '+(y+3)+'l6-3 7 3-7 3Z','none',0,'#a678e8');path('M'+x+' '+(y+3)+'v9l6 3V'+(y+6)+'Z','none',0,'#7952c4');path('M'+(x+6)+' '+(y+6)+'l7-3v9l-7 3Z','none',0,'#5e35b0');path('M'+x+' '+(y+3)+'l6-3 7 3-7 3Zm6 3v9','#cbb2f0',.6)});}
else if(k==='pod'){path('M20 1L38 10 20 20 2 10Z','none',0,c);path('M2 10L20 20v19L2 29Z','none',0,c);path('M20 20L38 10v19L20 39Z','none',0,c);path('M2 10l18 10 18-10m-18 10v19',W,1);path('M9 19l5 3v7l-5-3Z',W,.7,'none')}
else if(k==='service'){[[20,5],[6,29],[34,29]].forEach(([x,y])=>{path('M'+x+' '+(y-5)+'l7 4v8l-7 4-7-4v-8Z','none',0,'#7d43bf')});path('M20 13v8L6 27m14-6 14 6','#8b4ccf',2)}
else if(k==='kube'){circle(20,20,18,'#2877d5');let v=[];for(let i=0;i<7;i++){let a=i*2*Math.PI/7-Math.PI/2;v.push([20+12*Math.cos(a),20+12*Math.sin(a)])}path('M'+v.map(p=>p.join(' ')).join('L')+'Z',W,1.5);v.forEach(([x,y])=>path('M20 20L'+x+' '+y,W,1.5));circle(20,20,4,W)}
else if(k==='lbDiamond')wsSym(0,0,40,40,'lbDiamond',c);else if(k==='vnet')wsSym(0,0,40,40,'vnet',c);
else if(k==='shield'){path('M20 1L37 8V21Q35 33 20 39Q4 33 3 21V8Z','none',0,c);path('M20 1L20 39Q4 33 3 21V8Z','none',0,'#37b9ed');path('M13 26l12-13',W,4)}
else if(k==='refresh'){path('M4 17a16 16 0 0 1 27-11l6 7-12 2-1-6M36 23a16 16 0 0 1-27 11l-6-7 12-2 1 6',c,4)}
else if(k==='git'){path('M20 1l19 19-19 19L1 20Z','none',0,'#e95530');path('M11 10l19 19M16 15v15m0-15 12 1',W,2);[ [11,10],[16,30],[28,16]].forEach(([x,y])=>circle(x,y,3,W))}
else if(k==='prom'){circle(20,21,17,'#f27c17');circle(20,21,11,W);path('M20 1l-5 8 10 6-3-7Z','none',0,'#f27c17');path('M13 20q2 12 14 5Q19 38 11 26','#f27c17',3)}
else if(k==='private'){path('M20 5v16L5 33m15-12 15 12',c,2.5);[[20,5],[5,33],[35,33]].forEach(([x,y])=>{circle(x,y,4,c);circle(x,y,2,'#77d994')})}
else if(k==='coins'){[27,20,13,6].forEach(y=>{path('M4 '+y+'v5q16 9 32 0v-5Z','none',0,'#f7a61b');out.push('<ellipse cx="20" cy="'+y+'" rx="16" ry="5" fill="#ffc443" stroke="white" stroke-width="0.8"/>')})}
else if(k==='globe')cpIcon(0,0,40,40,'globe',c);else ibIcon(0,0,40,40,k,c);out.push('</g>')}
function akBul(x,y,w,items,step=17,s=12.1,check=false){if(step>=14){wsBullet(x,y,w,items,step,s,check?'check':'dot',check?akG:akD);return}let yy=y;for(let t of items){let z=Math.min(step-2,9);if(check)cpIcon(x,yy-z*.83,z,z,'check',akG);else circle(x+3,yy-3,1.6,akD);akT(x+z+5,yy,w-z-5,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.17:0)}}
function akTile(x,y,w,h,t,k,c=akB,sub){rect(x,y,w,h,'#f1f8fc',4,'#c5dfec',.7);akI(x+6,y+5,25,25,k,c);akT(x+38,y+16,w-42,t,11.7,700);if(sub)akT(x+38,y+29,w-42,sub,10.7)}
function akFeat(x,y,w,k,c,t){akI(x+w/2-19,y,38,36,k,c);akC(x,y+48,w,t,11.4)}

const fnD='#082c65',fnB='#087aca',fnP='#722ac8',fnT='#14a3ac',fnO='#f47b17',fnG='#319d46';
function fnPanel(x,y,w,h,n,t){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',6,'#cce7ec',.9);circle(x+21,y+15,12.5,'#0562ba');ct(x+9,y+21,24,''+n,15,W,700);tx(x+42,y+20,w-46,t,15,fnD,700);sectionHeader=false}
function fnTt(x,y,w,t,s=12.3,b=400){tx(x,y,w,t,s,fnD,b)}
function fnCt(x,y,w,t,s=12,b=700){ct(x,y,w,t,s,fnD,b)}
function fnIcon(x,y,w,h,k,c=fnB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');if(k==='fn'){path('M13 10L2 20l11 10M27 10l11 10-11 10','#0a96df',2.6);path('M22 0L10 23h12l-6 17 20-24H24L30 0Z','none',0,'#ffc21b')}else if(k==='eventhub'||k==='blob'||k==='queue'||k==='bus'||k==='binding'){rect(3,3,34,34,c,3);if(k==='blob'){path('M9 13h22v15H9Z M12 16h16m-16 5h16m-16 4h16',W,1.2)}else if(k==='eventhub'||k==='binding'){path('M9 11h22m-22 18h22M9 6v9m22 10v9',W,2);[12,20,28].forEach(a=>circle(a,20,2.6,W))}else if(k==='bus'){rect(8,10,24,21,'none',3,W,1.4);circle(20,20,6,W)}else{path('M9 11h22v6H9Zm0 12h22v6H9Z',W,1.4,'none');circle(13,14,1,W);circle(13,26,1,W)}}else if(k==='clock'){out.push('<circle cx="20" cy="20" r="16" stroke="'+c+'" stroke-width="3" fill="none"/>');path('M20 8v13l8 5',c,2.7)}else if(k==='link'){path('M16 14l5-7q7-7 12-2t-2 12l-8 6M24 26l-5 7q-7 7-12 2t2-12l8-6M12 28l16-16',c,3.4)}else if(k==='filter'){[8,20,32].forEach((y,i)=>{path('M3 '+y+'h34',c,3);circle([13,27,15][i],y,4,c)})}else if(k==='money'||k==='chart'||k==='server'||k==='gear'||k==='person'||k==='shield'||k==='coins'||k==='globe'||k==='refresh'||k==='code'||k==='trophy'||k==='lock'||k==='key'||k==='file'||k==='check'||k==='people'||k==='private'||k==='cube'||k==='warning'||k==='bolt'||k==='rocket'||k==='scale'||k==='bell'||k==='search'||k==='cap'||k==='monitorChart'){if(k==='scale')wsSym(0,0,40,40,'chart',c);else if(k==='shield')akI(0,0,40,40,'shield',c);else if(k==='coins')akI(0,0,40,40,'coins',c);else ibIcon(0,0,40,40,k,c)}else cpIcon(0,0,40,40,k,c);out.push('</g>')}
function fnList(x,y,w,items,step=23,s=12.1){let yy=y;items.forEach(([k,t,c])=>{fnIcon(x,yy-12,19,19,k,c||fnB);fnTt(x+30,yy,w-30,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.17:0)})}
function fnCheck(x,y,w,items,step=25,s=12.1){wsBullet(x,y,w,items,step,s,'check',fnB)}
function fnFoot(x,y,w,h,t){rect(x,y,w,h,'#e8f5fc',4);fnTt(x+10,y+h/2+4-(Array.isArray(t)?(t.length-1)*6.9:0),w-20,t,12.2)}
function fnBadge(x,y,r,k,c,t,d){circle(x,y,r,c);fnIcon(x-r*.55,y-r*.55,r*1.1,r*1.1,k,W);fnCt(x-43,y+r+17,86,t,11.6);if(d)fnCt(x-43,y+r+31,86,d,10.7,400)}

const ciD='#102b43',ciB='#0878c7',ciG='#159344',ciP='#7849c9',ciO='#ed8109',ciT='#049dad',ciM='#d42581';
function ciPanel(x,y,w,h,n,t,c=ciB){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',6,'#bedce7',.8);rect(x,y,w,28,c,6);rect(x,y+22,w,6,c,0);tx(x+14,y+20,w-22,n+'. '+t,17,W,700);sectionHeader=false}
function ciTt(x,y,w,t,s=12.2,b=400){tx(x,y,w,t,s,ciD,b)}
function ciCt(x,y,w,t,s=12.1,b=700){ct(x,y,w,t,s,ciD,b)}
function ciBullet(x,y,w,items,step=16,s=12,check=false){wsBullet(x,y,w,items,step,s,check?'check':'dot',check?ciG:ciD)}
function ciFoot(x,y,w,h,t,b='#e4f2fc'){rect(x,y,w,h,b,4);ciTt(x+11,y+h/2+4-(Array.isArray(t)?(t.length-1)*7:0),w-22,t,12.1)}
function ciIcon(x,y,w,h,k,c=ciB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');if(k==='aci'){cloud(1,0,38,29,'#30b7ed');rect(10,20,22,19,'#7343ca',3,W,1.4);[15,20,25].forEach(a=>path('M'+a+' 24v11',W,1.6))}
else if(k==='acr'){cloud(0,0,38,24,'#26a7e7');path('M10 17L25 14 37 21 22 26 10 22Z','none',0,'#4787c0');path('M10 17v18l12 4V26Z','none',0,'#125e9d');path('M22 26l15-5v15l-15 3Z','none',0,'#5a9bcc');[15,20].forEach(a=>path('M'+a+' 22v13',W,.8));[27,32].forEach(a=>path('M'+a+' 26v10',W,.8));path('M11 28l11 3 15-4',W,.8)}
else if(k==='docker'){[0,1,2,3,4].forEach(i=>rect(5+i*6,16,5,5,'#1486d7',.4));[0,1,2].forEach(i=>rect(11+i*6,10,5,5,'#1486d7',.4));rect(17,4,5,5,'#1486d7',.4);path('M1 22h32q6-5 7-1l-4 4Q31 37 16 37Q4 37 1 22Z','none',0,'#0874c4');circle(8,25,1,W)}
else if(k==='cpu'){rect(9,9,22,22,'none',2,c,3);[10,17,24,30].forEach(a=>{path('M'+a+' 3v6m0 22v6M3 '+a+'h6m22 0h6',c,2)})}
else if(k==='memory'){rect(2,10,36,20,c,3);[7,15,23,31].forEach(a=>rect(a,15,4,10,W,1));[7,15,23,31].forEach(a=>path('M'+a+' 31v4',c,2))}
else if(k==='id'){rect(1,9,38,30,'none',4,c,2.6);rect(15,3,10,9,c,3);circle(12,20,5,c);path('M5 32q0-9 7-9t7 9Z','none',0,c);path('M23 20h10m-10 6h10m-10 6h10',c,2)}
else if(k==='folder'){path('M2 9h12l5 5h19v22H2Z','none',0,c);path('M5 5h13l4 4h15',c,2.7)}
else if(k==='window'){rect(2,5,36,30,'none',3,c,2.8);rect(2,5,36,7,c,1);[6,10,14].forEach(a=>circle(a,8,1,W))}
else if(k==='play'||k==='stop'||k==='delete'||k==='never'||k==='restart'){if(k==='restart'){path('M7 10a14 14 0 1 1-1 20M7 2v10h10',c,3);return out.push('</g>')}circle(20,20,18,c);if(k==='play')path('M14 9l15 11-15 11Z','none',0,W);if(k==='stop')rect(13,13,14,14,W,1);if(k==='delete'){path('M11 13h18m-15 1 2 17h8l2-17m-9-4h6m-5 8v10m4-10v10',W,1.7)}if(k==='never')path('M12 12l16 16m0-16L12 28',W,3)}
else if(k==='keyvault'){circle(20,20,18,'#0873cf');circle(20,20,14,W);circle(20,14,9,'#f3bc1e');circle(20,12,3,W);path('M17 21v16h6V26l4-3-4-3Z','none',0,'#f3bc1e')}
else if(k==='private'){akI(0,0,40,40,'private',c)}else if(k==='power'){rect(2,2,36,36,c,5);path('M9 12l8 8-8 8m13 0h10',W,3)}else if(k==='scale'){path('M20 4v29M9 36h22M5 12h30M8 12L1 27h14Zm24 0-7 15h14Z',c,2.2);circle(20,6,3,c)}else if(k==='shield'){path('M20 1L37 8v15Q34 34 20 39Q6 34 3 23V8Z','none',0,c);path('M11 20l6 6 12-13',W,3.5)}else if(k==='groupPod'){akI(0,0,40,40,'pod',c)}else fnIcon(0,0,40,40,k,c);out.push('</g>')}
function ciFeature(x,y,w,k,c,t,d){ciIcon(x+w/2-20,y,40,40,k,c);ciCt(x+2,y+56,w-4,t,12.6);if(d)ciCt(x+4,y+70,w-8,d,11.2,400)}

const rD='#092956',rB='#0878cf',rG='#188f38',rP='#753fc9';
function rPanel(x,y,w,h,n,t){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',6,'#a9d4ed',.9);rect(x,y,w,26,'#e7f4fc',6);rect(x,y+20,w,6,'#e7f4fc',0);circle(x+24,y+14,15,'#075ba7');ct(x+10,y+20,28,''+n,17,W,700);tx(x+53,y+21,w-61,t,18,rD,700);sectionHeader=false}
function rT(x,y,w,t,s=12.3,b=400,c=rD){tx(x,y,w,t,s,c,b)}
function rC(x,y,w,t,s=12.3,b=700,c=rD){ct(x,y,w,t,s,c,b)}
function rList(x,y,w,items,step=15,s=12.4,kind='dot'){let yy=y;for(let t of items){if(kind==='check'){circle(x+5,yy-4,6,'#0a579c');path('M'+(x+2)+' '+(yy-4)+'l2 2 4-5',W,1.3)}else circle(x+4,yy-4,2.7,rD);rT(x+20,yy,w-20,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.12:0)}}
function rI(x,y,w,h,k,c=rB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='acr'){cloud(0,0,38,30,'#078cde');for(let y of [16,28]){path('M15 '+y+'l9-4 15 6v10l-15-4-9 4Z','none',0,'#455c70');path('M15 '+y+'l9-4 15 6-9 4Z','none',0,'#d2dbe1');path('M15 '+y+'v10l15 4V'+(y+4)+'Z','none',0,'#6e8797');path('M30 '+(y+4)+'l9-2v10l-9 2Z','none',0,'#8193a2');path('M15 '+y+'l15 4 9-2M15 '+y+'v10l15 4 9-2V'+(y+2)+'L24 '+(y-4)+'Z',W,1);[18,21,24,27].forEach(a=>path('M'+a+' '+(y+2+(a-18)*.25)+'v7','#e2eaf0',.7));[33,36].forEach(a=>path('M'+a+' '+(y+4)+'v7','#e2eaf0',.7))}}
else if(k==='entra'){path('M20 1L39 22 20 39 1 22Z','none',0,'#007ac7');path('M20 1L20 39 1 22Z','none',0,'#36b9ed');path('M20 8l13 15-13 8-13-8Z','none',0,'#b8ecfb');path('M20 8v23L7 23Z','none',0,'#0c8dd3')}
else if(k==='vnet'){path('M12 11L2 21l10 10M28 11l10 10-10 10',c,2.6);path('M20 4v16',c,2.4);circle(20,4,3,c);circle(20,21,6,'#75d8e9')}
else if(k==='webhook'){path('M20 6q-10 0-6 9l7 12m-5-6L7 28q-7 8 4 9l7-2m5-11 8-2q12 0 5 10l-11-1',c,3);[ [20,6],[7,28],[34,27]].forEach(([a,b])=>{circle(a,b,4,'#ef5d94');circle(a,b,2,W)})}
else if(k==='trash'){rect(6,9,28,29,c,3);rect(4,7,32,5,c,1);rect(14,2,12,6,'none',2,c,2);[12,20,28].forEach(a=>path('M'+a+' 15v17',W,3))}
else if(k==='pin'){path('M20 1Q8 1 8 13Q8 23 20 39Q32 23 32 13Q32 1 20 1Z','none',0,c);circle(20,12,5,W)}
else if(k==='block'){out.push('<circle cx="20" cy="20" r="17" fill="none" stroke="'+c+'" stroke-width="4"/>');path('M8 8l24 24',c,4)}
else if(k==='defender'){path('M20 1L38 8v14Q35 34 20 39Q5 34 2 22V8Z','none',0,'#0786d5');path('M20 1v38Q5 34 2 22V8Z','none',0,'#27b5e8');circle(20,16,7,'#dff5fa');path('M20 22v9',W,2)}
else if(k==='aks'){[ [11,11],[29,11],[20,20],[11,29],[29,29]].forEach(([a,b])=>{path('M'+a+' '+(b-6)+'l6 3v6l-6 3-6-3v-6Z','none',0,c);circle(a,b,2,W)})}
else if(k==='ca'){out.push('<ellipse cx="20" cy="20" rx="18" ry="18" fill="none" stroke="#55a5dd" stroke-width="1.8"/>');[0,1,2].forEach(i=>{let a=6+i*10;rect(a,10-i%2*4,10,19,'#793cc0',2,W,.8)});circle(33,7,3,c);circle(8,33,3,c)}
else ciIcon(0,0,40,40,k,c);out.push('</g>')}
function rCode(x,y,w,h,lines,s=10.4){rect(x,y,w,h,'#23384c',4,'#10263a',.9);roleOverride='r-code';tx(x+7,y+12,w-14,lines,s,W);roleOverride=null}
function rNode(x,y,w,h,t,c='#e1f3fc'){rect(x,y,w,h,c,5,'#6fbbe3',.8);rC(x+4,y+h/2+4-(Array.isArray(t)?6.5:0),w-8,t,12.2)}
function rMap(){let x=825,y=386,w=340,h=111,xx=Math.round(x*2.4),yy=Math.round(y*2.4),ww=Math.round(w*2.4),hh=Math.round(h*2.4),stride=Math.ceil(ww/8),bits=Buffer.alloc(stride*hh);for(let j=0;j<hh;j++)for(let i=0;i<ww;i++){let a=((yy+j)*SW+xx+i)*3,R=raw[a],G=raw[a+1],B=raw[a+2];if(R>147&&R<232&&B-R>12&&G-R>3&&B>210)bits[j*stride+(i>>3)]|=128>>(i&7)}let pbm=Buffer.concat([Buffer.from('P4\n'+ww+' '+hh+'\n'),bits]);let p=spawnSync('potrace',['-s','-o','-','--turdsize','5','--alphamax','1','--opttolerance','0.25'],{input:pbm,encoding:'utf8'});let a=p.stdout.match(/<g[\s\S]*<\/g>/)?.[0];if(a)out.push('<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+ww+' '+hh+'" preserveAspectRatio="none">'+a.replace(/fill="#000000"/g,'fill="#cde5f4"')+'</svg>')}

const csB='#086dc5',csD='#0b2d65',csG='#55aa3a';
function csPanel(x,y,w,h,n,t,sub){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',0,'#b0d9ef',.9);if(n>=13){let z=n>=17?10.5:14;circle(x+25,y+(n>=17?12:17),z,'#087bd1');ct(x+13,y+(n>=17?16:22),24,''+n,n>=17?12:15,W,700);tx(x+50,y+(n>=17?13:16),w-56,t,n>=17?13:14,csD,700);if(sub)tx(x+50,y+(n>=17?23:28),w-58,sub,n>=17?9.2:9.7,csD)}else{circle(x+26,y+18,14,'#087bd1');ct(x+13,y+24,26,''+n,16,W,700);tx(x+50,y+21,w-56,t,16,csD,700);if(sub)tx(x+50,y+37,w-58,sub,12.5,csD)}sectionHeader=false}
function csT(x,y,w,t,s=12.2,b=400,c=csD){tx(x,y,w,t,s,c,b)}
function csC(x,y,w,t,s=12.1,b=700,c=csD){ct(x,y,w,t,s,c,b)}
function csI(x,y,w,h,k,c=csB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='stack'){[20,7].forEach((y,i)=>{let a=i?'#0a88d6':'#5b9c32';path('M3 '+y+'v11q17 10 34 0V'+y+'Z','none',0,a);out.push('<ellipse cx="20" cy="'+y+'" rx="17" ry="7" fill="'+(i?'#229ee5':'#78c041')+'"/>');path('M12 '+(y-1)+'l7 2 5-4',i?'#006bac':'#498124',2)})}
else if(k==='disk'){path('M3 8v25q17 10 34 0V8Z','none',0,'#087ecd');out.push('<ellipse cx="20" cy="8" rx="17" ry="7" fill="#35b5ef" stroke="#076ac6" stroke-width="1"/>')}
else if(k==='box'){path('M20 1L38 10 20 19 2 10Z','none',0,c);path('M2 10v22l18 7V19Z','none',0,'#218cdb');path('M20 19l18-9v22l-18 7Z','none',0,'#075fae');path('M2 10l18 9 18-9M20 19v20',W,1)}
else if(k==='containerblue'){path('M20 1L38 10 20 19 2 10Z','none',0,'#54bfff');path('M2 10v22l18 7V19Z','none',0,'#39a6df');path('M20 19l18-9v22l-18 7Z','none',0,'#0878c6');path('M2 10l18 9 18-9M20 19v20M2 10v22l18 7 18-7V10L20 1Z',W,1.3);[6,10,14,18,24,28,32,36].forEach(a=>path('M'+a+' '+(a<20?12+(a-2)/2:19-(a-20)/2)+'v19',W,.6))}else if(k==='container'){path('M20 1L38 10 20 19 2 10Z','none',0,'#9962d9');path('M2 10v22l18 7V19Z','none',0,'#9a68d6');path('M20 19l18-9v22l-18 7Z','none',0,'#6633ad');path('M2 10l18 9 18-9M20 19v20',W,1);[6,10,14,18,24,28,32,36].forEach(a=>path('M'+a+' '+(a<20?12+(a-2)/2:19-(a-20)/2)+'v19',W,.6))}
else if(k==='files'){path('M9 3h15l5 5h10v27H9Z','none',0,'#087aca');path('M1 11h15l5 4h14v23H1Z','none',0,'#2cbcef');rect(17,17,17,18,'#31bde9',2)}
else if(k==='ssd'){path('M7 3h26l3 6v28H4V9Z','none',0,'#0c7cd0');rect(4,33,32,5,'#075aa1',1);circle(8,35.5,1,W);circle(32,35.5,1,W);path('M7 4h26v3H7Z','none',0,'#36a8ea');out.push('<text x="20" y="24" text-anchor="middle" font-size="9" font-family="Liberation Sans" font-weight="700" fill="white">SSD</text>')}
else if(k==='k8s'){path('M20 1L35 9 40 27 29 39H11L0 27 5 9Z','none',0,'#075ee2');circle(20,20,11,W);circle(20,20,9,'#075ee2');for(let i=0;i<7;i++){let a=i*2*Math.PI/7;path('M20 20L'+(20+16*Math.cos(a))+' '+(20+16*Math.sin(a)),W,1.6)}circle(20,20,3,W)}
else if(k==='snapshot'){aIcon(0,0,28,35,'db',csB);rect(17,22,23,18,'#1c8bdd',3);circle(28,31,6,W);circle(28,31,3,'#1c8bdd');rect(23,19,10,5,'#4dbeee',2)}
else if(k==='loc'){rI(0,0,40,40,'pin',c)}
else if(k==='shield'){path('M20 1L38 8v14Q35 34 20 39Q5 34 2 22V8Z','none',0,'#0878d4');path('M20 1v38Q5 34 2 22V8Z','none',0,'#199ae5');rect(13,18,14,13,W,2);path('M15 18v-5q0-6 5-6t5 6v5',W,2.4);circle(20,24,2,csB)}
else if(k==='backup'){aIcon(0,0,31,39,'db',csB);circle(28,27,12,W);path('M19 24a10 10 0 1 1 6 12m-6-12v-6m0 6h6','#10558e',2.7)}
else if(k==='moneytag'){path('M2 22L22 2h15v15L16 38Z','none',0,c);circle(30,9,2.5,W);out.push('<text x="17" y="24" text-anchor="middle" font-size="15" font-family="Liberation Sans" font-weight="700" fill="white">$</text>')}
else rI(0,0,40,40,k,c);out.push('</g>')}
function csChecks(x,y,w,items,step=19,s=12.4){let yy=y;for(let t of items){let z=Math.min(7,step*.34);circle(x+z,yy-z*.55,z,csG);path('M'+(x+z*.5)+' '+(yy-z*.55)+'l'+(z*.35)+' '+(z*.4)+' '+(z*.67)+' '+(-z*.85),W,Math.max(1,z*.23));csT(x+2*z+6,yy,w-2*z-6,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.12:0)}}
function csFoot(x,y,w,h,t,s=12.4){rect(x,y,w,h,'#e4f2fc',4);let lines=Array.isArray(t)?t:[t];roleOverride='cs-takeaway';csT(x+12,y+h/2+4-(lines.length-1)*s*.56,w-24,lines,s,400);roleOverride=null}
function csNode(x,y,w,h,t,c=csB){rect(x,y,w,h,c,5,'#88bce0',.7);csC(x+4,y+h/2+4-(Array.isArray(t)?6.4:0),w-8,t,12.7,700,W)}
function csCode(x,y,w,h,t){rect(x,y,w,h,'#122c3d',4,'#0c2030',1);roleOverride='cs-code';tx(x+7,y+13,w-14,t,10.6,W);roleOverride=null}

const rhD='#082f6c',rhB='#067bcf',rhR='#ce1b24',rhG='#169b22',rhP='#7531c9';
function rhPanel(x,y,w,h,n,t,sub){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',6,'#66b8e5',1);circle(x+31,y+19,n>=13?13:16,'#075ba9');ct(x+17,y+25,28,''+n,n>=13?15:19,W,700);tx(x+60,y+19,w-68,t,n>=13?13.6:17,rhD,700);if(sub)tx(x+60,y+33,w-68,sub,n>=13?10.5:12.6,rhD);sectionHeader=false}
function rhT(x,y,w,t,s=12.3,b=400,c=rhD){tx(x,y,w,t,s,c,b)}
function rhC(x,y,w,t,s=12.3,b=700,c=rhD){ct(x,y,w,t,s,c,b)}
function rhI(x,y,w,h,k,c=rhB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='hat'){path('M6 18Q1 21 1 26Q12 38 33 33Q39 30 37 25l-7-7Z','none',0,'#e51c25');path('M10 21l4-17q2-5 9 2 5-4 9 2l4 16Q22 30 10 21Z','none',0,'#e51c25');path('M9 21q14 7 25 1l2 5Q23 34 9 26Z','none',0,'#151b24')}
else if(k==='shift'){out.push('<circle cx="20" cy="20" r="15" fill="none" stroke="'+c+'" stroke-width="6"/>');path('M2 11L17 6l3 6-15 5ZM22 29l15-6 3 6-15 6Z','none',0,W);path('M2 14l15-6m6 23 15-6',c,4)}
else if(k==='vm'){rect(3,1,34,27,'#0877d3',3);path('M16 29v7H8m8 0h16m-12 0v-7',c,2);out.push('<text x="20" y="19" text-anchor="middle" font-size="13" font-family="Liberation Sans" font-weight="700" fill="white">VM</text>')}
else if(k==='server'){rect(5,3,30,34,c,3);[10,17,24,31].forEach(a=>{path('M10 '+a+'h20',W,1.6);circle(30,a,1,W)})}
else if(k==='target'){[16,10,4].forEach(a=>out.push('<circle cx="18" cy="22" r="'+a+'" fill="none" stroke="'+c+'" stroke-width="2.6"/>'));path('M18 22L36 4m-9 0h9v9',c,2.7)}
else if(k==='namespace'){[ [10,11],[30,11],[20,9]].forEach(([a,b])=>circle(a,b,5,c));path('M0 30q0-13 10-13t10 13m0 0q0-13 10-13t10 13M10 34q0-15 10-15t10 15Z','none',0,c)}
else if(k==='prom'){circle(20,20,18,'#e84022');path('M12 7q6 10 6 15q5-8 4-18q7 10 4 17q3-3 5-8q6 10-3 17H11q-8-8 1-23Z','none',0,W);path('M9 32h22m-19 3h16',W,2)}
else if(k==='grafana'){path('M20 2l4 5 7-2 1 7 6 4-4 6 1 7-7 1-4 7-6-4-7 2-3-7-5-4 4-6-1-6 7-2Z','none',0,'#f58a21');circle(20,20,11,W);path('M25 13q-13-7-14 8q1 12 14 9q7-2 5-10q-2-6-10-4','#ed6e17',3)}
else if(k==='arc'){path('M3 11q0-8 10-8h14q10 0 10 8v18q0 8-10 8H13Q3 37 3 29V11m0 8h34',c,2.6);circle(3,19,4,c);circle(37,19,4,c)}
else if(k==='money'){path('M12 2h16l-4 8q12 7 13 18Q38 40 20 39Q2 40 3 28Q4 17 16 10Z','none',0,c);path('M12 10h16',W,1.8);out.push('<text x="20" y="31" text-anchor="middle" font-size="18" font-family="Liberation Sans" font-weight="700" fill="white">$</text>')}
else if(k==='firewall'){rect(2,8,36,27,c,2);[14,21,28].forEach(a=>path('M2 '+a+'h36',W,1));[10,25].forEach(a=>path('M'+a+' 8v6m0 7v7m7-14v7m0 7v7',W,1))}
else if(k==='monitor'){rect(2,3,36,27,c,3);path('M7 23l8-10 7 5 7-9',W,2);path('M20 30v7m-10 1h20',c,2.4)}
else if(k==='azure')azure(1,2,38,35);else if(k==='cloud')cloud(0,3,40,35,c);else if(k==='database')aIcon(0,0,40,40,'db',c);else if(k==='folder')ciIcon(0,0,40,40,'folder',c);else if(k==='check')cpIcon(0,0,40,40,'check',c);else if(k==='lock')csI(0,0,40,40,'shield',c);else if(k==='route')akI(0,0,40,40,'private',c);else if(k==='scale')ciIcon(0,0,40,40,'scale',c);else rI(0,0,40,40,k,c);out.push('</g>')}
function rhL(x,y,w,a,step=25,s=12.1){let yy=y;for(let [k,t,c] of a){let z=Math.min(25,step*.92);rhI(x,yy-z*.8,z,z,k,c||rhB);rhT(x+z+14,yy,w-z-14,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.12:0)}}
function rhNode(x,y,w,h,t,b='#e2f3fc',c=rhD){rect(x,y,w,h,b,4,'#79bce7',.9);rhC(x+4,y+h/2+4-(Array.isArray(t)?6.4:0),w-8,t,12.1,700,c)}
function rhDash(x,y,w,h,b='#f6fbff',c='#82c6eb'){rect(x,y,w,h,b,5,c,.9);out[out.length-1]=out[out.length-1].replace('/>',' stroke-dasharray="4 2"/>')}
function rhCode(x,y,w,h,t,s=11){rect(x,y,w,h,'#203543',4,'#102636',1);roleOverride='rh-code';tx(x+8,y+12,w-16,t,s,W);roleOverride=null}

const sfB='#075dca',sfD='#092d64',sfG='#079444',sfP='#8535cc',sfO='#ff7d12';
function sfPanel(x,y,w,h,n,t){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',5,'#b9deef',.8);rect(x,y,w,25,'#e2f2fa',4);rect(x,y+19,w,6,'#e2f2fa',0);rect(x+12,y+4,n>=17?24:29,n>=17?20:29,'#075cb7',5);ct(x+13,y+(n>=17?19:26),n>=17?22:27,''+n,n>=17?13:17,W,700);tx(x+55,y+21,w-62,t,n>=17?13.3:17,sfD,700);sectionHeader=false}
function sfT(x,y,w,t,s=12.3,b=400,c=sfD){tx(x,y,w,t,s,c,b)}
function sfC(x,y,w,t,s=12.3,b=700,c=sfD){ct(x,y,w,t,s,c,b)}
function sfI(x,y,w,h,k,c=sfB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='sf'){let points=[[20,5],[35,16],[29,33],[11,33],[5,16]];path('M20 5L35 16 29 33 11 33 5 16Z',c,4);points.forEach(([a,b])=>{circle(a,b,6,'#ff7e10');circle(a,b,4.5,'#ff8d18')})}
else if(k==='cube'){path('M20 1L38 10 20 20 2 10Z','none',0,c);path('M2 10v21l18 8V20Z','none',0,c);path('M20 20l18-10v21l-18 8Z','none',0,c);path('M2 10l18 10 18-10M20 20v19',W,1.5)}
else if(k==='actors'){[ [8,13],[32,13],[20,8]].forEach(([a,b])=>circle(a,b,6,c));path('M1 33v-8q0-8 9-8t9 8v9M21 34v-9q0-8 9-8t9 8v8Z','none',0,c);path('M9 36v-8q0-12 11-12t11 12v8Q20 42 9 36Z',W,1,c)}
else if(k==='rack'){[2,15,28].forEach(y=>{rect(2,y,36,10,c,3);circle(9,y+5,1.6,W);circle(13,y+5,1.6,'#8edbfd');path('M27 '+(y+5)+'h7',W,1.7)})}
else if(k==='upload'){cloud(1,4,38,31,c);path('M20 29V15m-6 6 6-6 6 6',W,2.5)}
else if(k==='pin'){path('M20 1Q6 1 6 14Q6 25 20 40Q34 25 34 14Q34 1 20 1Z','none',0,c);circle(20,14,6,W)}
else if(k==='entra'){path('M20 1L39 22 20 39 1 22Z','none',0,'#0676ca');path('M20 1L1 22 20 28Z','none',0,'#33c4f4');path('M20 1L39 22 20 28Z','none',0,'#0d91e5');path('M20 13L31 24 20 33 10 24Z','none',0,'#24aafa');path('M20 28L39 22 20 39Z','none',0,'#07559f')}
else if(k==='money'){circle(20,20,19,c);out.push('<text x="20" y="30" text-anchor="middle" font-family="Liberation Sans" font-size="28" font-weight="700" fill="white">$</text>')}
else if(k==='monitor'){rect(2,3,36,27,'none',3,c,3);path('M6 24l9-11 8 6 10-12M20 31v7m-9 0h18',c,2.7)}
else if(k==='shield'){path('M20 1L38 8v14Q35 34 20 39Q5 34 2 22V8Z','none',0,c);rect(12,18,16,12,W,3);path('M15 18v-6q0-5 5-5t5 5v6',W,2.5)}
else if(k==='refresh'){path('M4 18A17 17 0 0 1 31 7L37 1v15H22l5-5A11 11 0 0 0 10 18ZM36 22A17 17 0 0 1 9 33l-6 6V24h15l-5 5A11 11 0 0 0 30 22Z','none',0,c)}
else if(k==='chart'){[14,25,38].forEach((v,i)=>rect(3+i*12,39-v,8,v,c,1))}
else rhI(0,0,40,40,k,c);out.push('</g>')}
function sfList(x,y,w,a,step=18,s=12.4,kind='check',c=sfB){let yy=y;for(let t of a){if(kind==='check'){circle(x+6,yy-4,6,c);path('M'+(x+3)+' '+(yy-4)+'l2 2 4-5',W,1.3)}else if(kind==='dot'){circle(x+4,yy-4,2.4,c)}else path('M'+x+' '+(yy-9)+'l6 5-6 5Z','none',0,c);sfT(x+23,yy,w-23,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.12:0)}}
function sfFoot(x,y,w,h,t,s=12.3){rect(x,y,w,h,'#d6f0fb',4);roleOverride='sf-foot';sfC(x+8,y+h/2+4-(Array.isArray(t)?6.1:0),w-16,t,s,700,sfD);roleOverride=null}
function sfNode(x,y,w,h,t,c='#dff2fc',tc=sfD){rect(x,y,w,h,c,4);sfC(x+3,y+h/2+4-(Array.isArray(t)?6:0),w-6,t,12.4,700,tc)}

const flD='#092f6f',flB='#087dcf',flG='#159b47',flP='#7832c9';
function flPanel(x,y,w,h,n,t,sub){sec=n;sectionHeader=true;rect(x,y,w,h,'#fcfeff',5,'#b6ddea',.9);circle(x+24,y+15,14,'#087bd6');ct(x+11,y+21,26,''+n,16,W,700);tx(x+50,y+21,w-57,t,16.7,flD,700);if(sub)tx(x+50,y+36,w-57,sub,12.6,flD);sectionHeader=false}
function flT(x,y,w,t,s=12.5,b=400,c=flD){tx(x,y,w,t,s,c,b)}
function flC(x,y,w,t,s=12.5,b=700,c=flD){ct(x,y,w,t,s,c,b)}
function flI(x,y,w,h,k,c=flB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='fleet'){[[11,2],[21,2],[5,14],[15,14],[25,14],[11,26],[21,26]].forEach(([a,b])=>{path('M'+a+' '+b+'l5-2 5 2v11l-5 2-5-2Z','none',0,c);path('M'+(a+5)+' '+(b-2)+'l5 2v11l-5 2Z','none',0,c===flP?'#5621a7':c);path('M'+a+' '+b+'v11l5 2 5-2M'+(a+5)+' '+(b-2)+'v15',W,.6)})}
else if(k==='money'){circle(20,20,18,'#39b53e');out.push('<text x="20" y="30" text-anchor="middle" font-family="Liberation Sans" font-size="29" font-weight="700" fill="white">$</text>')}
else if(k==='shield'){path('M20 1Q10 7 2 6v16Q4 34 20 39Q36 34 38 22V6Q30 7 20 1Z','none',0,'#12a330');path('M20 1Q10 7 2 6v16Q4 34 20 39Z','none',0,'#36ba48');rect(13,18,14,14,W,3);path('M15 18v-6q0-6 5-6t5 6v6',W,2.6);circle(20,24,2,'#149634')}
else if(k==='checkbox'){rect(5,1,30,38,c,3);path('M10 12l4 4 7-9M10 26l4 4 7-9M24 14h7m-7 14h7',W,2)}
else if(k==='progress'){path('M5 6h31l-6-5m6 5-6 5M35 20H4l6-5m-6 5 6 5M5 34h31l-6-5m6 5-6 5',c,3)}
else if(k==='badge'){path('M20 1L37 7v15Q35 35 20 39Q5 35 3 22V7Z','none',0,c);path('M11 20l6 6 12-15',W,3)}
else if(k==='check'){circle(20,20,18,c);path('M11 20l6 7 13-15',W,3)}
else if(k==='warn'){path('M20 1L39 36H1Z','none',0,c);path('M20 13v10',W,3);circle(20,29,2,W)}
else if(k==='unhealthy'){circle(20,20,18,c);path('M20 10v13',W,3);circle(20,30,2,W)}
else if(k==='person'){circle(20,10,8,c);path('M5 36q0-17 15-17t15 17Z','none',0,c);path('M9 22l11 8 11-8',W,1)}
else if(k==='doc'){path('M7 1h20l10 11v27H7Z','none',0,c);path('M27 1v11h10M12 17h20m-20 7h20m-20 7h20',W,1.9)}
else sfI(0,0,40,40,k,c);out.push('</g>')}
function flList(x,y,w,a,step=21,s=12.4,c=flG){let yy=y;for(let t of a){let z=Math.min(7,step*.34);circle(x+z,yy-z*.55,z,c);path('M'+(x+z*.5)+' '+(yy-z*.55)+'l'+(z*.35)+' '+(z*.4)+' '+(z*.67)+' '+(-z*.85),W,Math.max(1,z*.23));flT(x+2*z+6,yy,w-2*z-6,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.12:0)}}
function flPlain(x,y,w,a,step=22,s=12.3){let yy=y;for(let t of a){path('M'+x+' '+(yy-5)+'l4 4 8-9',flG,2.3);flT(x+21,yy,w-21,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s*1.12:0)}}
function flCode(x,y,w,h,t,s=10.6){rect(x,y,w,h,'#e8f5fc',4,'#cde5ee',.7);roleOverride='fl-code';tx(x+7,y+13,w-14,t,s,'#104d90',700);roleOverride=null}
function flTile(x,y,w,h,t,c='#e2f3fc',stroke='#a3ccec'){rect(x,y,w,h,c,5,stroke,.8);flC(x+4,y+h/2+4-(Array.isArray(t)?6.5:0),w-8,t,12.3)}

const dbD='#092c63',dbB='#087bd0',dbT='#099abf',dbP='#7520b9',dbG='#13883d',dbO='#f58119';
function dbPanel(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fcfeff',6,'#d3e7ef',.8);rect(x+.5,y+.5,w-1,32,'#e1f2fb',6);rect(x+.5,y+16,w-1,16,'#e1f2fb',0);circle(x+21,y+16,14,'#0875ce');ct(x+8,y+22,26,String(n),16,W,700);sectionHeader=true;tx(x+42,y+22,w-48,t,16.2,dbD,700);sectionHeader=false}
function dT(x,y,w,t,s=12.9,b=400,c=dbD){tx(x,y,w,t,s,c,b)}
function dC(x,y,w,t,s=12.7,b=700,c=dbD){ct(x,y,w,t,s,c,b)}
function dI(x,y,w,h,k,c=dbB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='mongo'){path('M20 1Q1 22 13 34L20 39Q32 35 29 18Z','none',0,'#178143');path('M20 1v38',' #0c6337'.trim(),1.5)}
else if(k==='account'){path('M4 7q16-10 32 0v28q-16 9-32 0Z','none',0,'#0876ce');out.push('<ellipse cx="20" cy="7" rx="16" ry="5" fill="#18a8df" stroke="white" stroke-width="1.3"/>');path('M20 12Q7 27 20 34Q33 27 20 12Z','none',0,W)}
else if(k==='cosmos'){out.push('<defs><linearGradient id="planet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a4dffc"/><stop offset=".65" stop-color="#438be9"/><stop offset="1" stop-color="#1662cc"/></linearGradient></defs>');out.push('<circle cx="20" cy="20" r="14.5" fill="url(#planet)"/>');path('M7 15q5-7 10-5l2 5 7 3-3 4-7 1-4 7-5-8Z','none',0,'#4dd5e5');path('M28 8l5 7-3 6-4-5-5 1 1-5Z','none',0,'#44c6e6');out.push('<ellipse cx="20" cy="20" rx="23" ry="8" transform="rotate(-37 20 20)" stroke="#0aa8da" stroke-width="2.8" fill="none"/>');path('M4 0l2 5 4 2-4 2-2 5-2-5-4-2 4-2Z M35 31l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z','none',0,'#0872cf')}
else if(k==='json'||k==='outlineDoc'){path('M8 2h17l8 8v27H8Z M25 2v8h8',c,2.5,'none');if(k==='json')path('M17 16q-4 0-4 6l-3 1 3 2q0 6 4 6m6-15q4 0 4 6l3 1-3 2q0 6-4 6',c,1.7)}
else if(k==='index'){path('M8 2h17l7 8v16H8Z M25 2v8h7M12 15h15m-15 5h12',c,2,'none');out.push('<circle cx="28" cy="28" r="8" fill="white" stroke="'+c+'" stroke-width="2.4"/>');path('M34 34l5 5',c,2.5)}
else if(k==='book'){path('M2 5q12-5 17 4v28q-9-7-17-3Z','none',0,'#05a7dc');path('M38 5q-12-5-17 4v28q9-7 17-3Z','none',0,'#087bd0');path('M5 3v30M35 3v30M20 6v32',W,1.2)}
else if(k==='laptop'){path('M4 5h32v25H4Z M1 33h38l-3 4H4Z',c,2.2,'none')}
else if(k==='nodes'){[[8,20],[30,8],[30,33]].forEach(([a,b])=>circle(a,b,5,c));path('M12 18L25 10M12 22l13 9',c,2.5)}
else if(k==='arrow2'){path('M2 14h35l-6-5m6 5-6 5M38 26H3l6-5m-6 5 6 5',c,3)}
else if(k==='chevrons'){[2,14,26].forEach(a=>path('M'+a+' 8l10 12-10 12',c,3.5))}
else if(k==='cart'){path('M1 6h7l5 21h21l5-15H10',c,2.6,'none');circle(17,34,4,c);circle(31,34,4,c)}
else if(k==='ban'){out.push('<circle cx="20" cy="20" r="17" fill="none" stroke="'+c+'" stroke-width="4"/>');path('M8 8l24 24',c,4)}
else if(k==='bulb'){path('M20 2Q5 2 7 17Q9 24 14 28v7h12v-7Q32 24 33 17Q35 2 20 2Z','none',0,c);path('M14 34h12m-10 4h8',c,2.5)}
else if(k==='globe'){out.push('<circle cx="20" cy="20" r="18" fill="none" stroke="'+c+'" stroke-width="2.4"/><ellipse cx="20" cy="20" rx="9" ry="18" fill="none" stroke="'+c+'" stroke-width="2.1"/>');path('M3 14h34M3 26h34M2 20h36',c,1.8)}
else if(k==='scale'){path('M5 18l7-10 7 10h-5v19H9V18Z','none',0,'#14984a');path('M35 23l-7 10-7-10h5V4h5v19Z','none',0,dbT)}
else if(k==='people')flI(0,0,40,40,'namespace',c);
else if(k==='lock')cpIcon(0,0,40,40,'lock',c);
else if(k==='warn')flI(0,0,40,40,'warn',c);
else if(k==='badge')flI(0,0,40,40,'badge',c);
else if(k==='db')sfI(0,0,40,40,'db',c);
else if(k==='clock'){out.push('<circle cx="20" cy="20" r="16" stroke="'+c+'" stroke-width="3" fill="none"/>');path('M20 8v13l9 6',c,2.5)}
else if(k==='search'){out.push('<circle cx="23" cy="15" r="12" fill="none" stroke="'+c+'" stroke-width="3"/>');path('M14 24L3 36',c,3.5)}
else if(k==='gear')exactGear([2,2,36,36],c);
else if(k==='network'){path('M10 10l20 10-20 10',c,3);circle(10,10,5,c);circle(30,20,5,c);circle(10,30,5,c)}
else if(k==='cart'){path('M2 3h5l7 23h18l6-18H9',c,3);circle(17,34,4,c);circle(31,34,4,c)}
else if(k==='game'){path('M12 8h16q7 0 9 9l2 13q0 5-5 3l-8-7H14l-8 7q-5 2-5-3l2-13q2-9 9-9Z','none',0,c);path('M8 18h10m-5-5v10m14-5h1m5 4h1',W,2.5)}
else if(k==='refresh'){path('M6 17a15 15 0 0 1 28-3l1-8M34 14h-8M34 23a15 15 0 0 1-28 3l-1 8M6 26h8',c,3)}
else if(k==='ban'){out.push('<circle cx="20" cy="20" r="17" stroke="'+c+'" stroke-width="3" fill="none"/>');path('M8 32L32 8',c,3)}
else if(k==='bolt'){path('M24 0L4 23h13L10 40 36 14H22Z','none',0,c)}
else if(k==='refresh'){path('M5 16A15 15 0 1 1 10 31M5 5v11h11',c,3.4)}
else if(k==='code'){path('M12 12L3 20l9 8M28 12l9 8-9 8M24 7l-8 26',c,3)}
else if(k==='web'){rect(3,5,34,31,c,3);rect(6,14,28,19,W,1);path('M8 10h5',W,1.6)}
else if(k==='key')cpIcon(0,0,40,40,'key',c);
else if(k==='entra')cpIcon(0,0,40,40,'entra',c);
else if(k==='coins'){[0,1,2].forEach(i=>{rect(4+i*7,13-i*3,11,20,c,5,W,1);out.push('<ellipse cx="'+(9.5+i*7)+'" cy="'+(14-i*3)+'" rx="5.5" ry="3" fill="'+c+'" stroke="white" stroke-width="1"/>')})}
else if(k==='cap'){path('M1 15L20 5l19 10-19 10Z','none',0,c);path('M8 20v11q12 7 24 0V20M37 17v15',c,2.5)}
else flI(0,0,40,40,k,c);out.push('</g>')}
function dItems(x,y,w,items,step=43,s=12.5){let yy=y;for(let [k,c,t] of items){dI(x,yy-18,28,28,k,c);dT(x+40,yy,w-40,t,s);yy+=step}}
function dGrid(x,y,w,h,items,n=2,s=12.4){let cw=w/n,rh=h/Math.ceil(items.length/n);items.forEach(([k,c,t],i)=>{let xx=x+i%n*cw,yy=y+Math.floor(i/n)*rh;dI(xx+cw/2-19,yy+1,38,35,k,c);dC(xx+2,yy+48,cw-4,t,s,400)})}
function dChecks(x,y,w,t,step=27,s=12.4,c=dbT){flList(x,y,w,t,step,s,c)}
function dStyled(x,y,w,lines,s=10.8,base='#263a50'){let m=face('Liberation Mono',false).measure,sz=Math.min(s,...lines.map(t=>(w-1)/Math.max(.1,m(t)*.89)));lines.forEach((line,i)=>{let yy=y+i*s*1.12;let pieces=line.trim().startsWith('//')?[line]:line.split(/(".*?"|'.*?'|\b(?:const|new|await|require|ISODate)\b|\b-?\d+(?:\.\d+)?\b)/g);out.push('<text xml:space="preserve" x="'+x+'" y="'+yy+'" font-family="Liberation Mono" font-size="'+sz+'" transform="translate('+x+' 0) scale(.89 1) translate('+(-x)+' 0)" fill="'+base+'">'+pieces.map(p=>'<tspan fill="'+(line.trim().startsWith('//')?'#1b7842':/^["']/.test(p)?'#a72761':/^(const|new|await|require|ISODate)$/.test(p)?'#0755a5':/^-?\d+(?:\.\d+)?$/.test(p)?'#14668b':base)+'">'+esc(p)+'</tspan>').join('')+'</text>')})}
function dCode(x,y,w,h,lines,s=10.8){rect(x,y,w,h,'#f5f8fa',5,'#cbdce5',.8);dStyled(x+8,y+15,w-16,lines,s)}

const pgD='#063a91',pgB='#057ad4',pgG='#269b19',pgP='#8034e9',pgO='#f77e14',pgT='#12a8df';
function pgPanel(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fcfeff',5,'#c5e2ee',1);circle(x+18,y+15,15,'#0689d4');sectionHeader=true;ct(x+5,y+21,26,String(n),16,W,700);tx(x+46,y+22,w-53,t,16.3,pgD,700);sectionHeader=false}
function pT(x,y,w,t,s=13,b=400,c='#0b2141'){tx(x,y,w,t,s,c,b)}
function pC(x,y,w,t,s=13,b=700,c='#0b2141'){ct(x,y,w,t,s,c,b)}
function pI(x,y,w,h,k,c=pgB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='pg'){path('M2 6Q20-2 38 6V33Q20 43 2 33Z','none',0,'#0078c5');path('M2 6v27Q10 38 20 38V6Z','none',0,'#0562ab');out.push('<ellipse cx="20" cy="6" rx="18" ry="5.6" fill="#11a9e5" stroke="white" stroke-width="1.4"/>');path('M20 14Q8 9 9 22Q9 29 15 30L16 25Q12 23 14 18Q16 13 21 15Q26 14 29 19Q31 23 26 27L26 30Q32 31 34 22Q35 12 24 13L20 14Z',W,1.2,'#064b85');path('M18 17Q13 17 15 23L18 26V32Q18 37 23 34L25 31Q26 28 24 26Q29 24 27 20Q25 15 22 16M18 26q-3 4-6 2M24 26q4 3 8 0M22 20l0 .4M18 20l0 .4',W,1.1,'none')}
else if(k==='elephant'){path('M20 5Q6 0 7 17Q6 26 13 29L16 23Q10 20 13 12Q15 8 21 9Q29 7 31 15Q34 20 26 25L28 30Q36 29 37 17Q38 3 25 5Z',W,1.8,'#064b85');path('M17 12Q12 14 15 20L19 24V31Q18 38 25 36L28 32Q28 28 25 25Q30 22 28 16Q26 11 23 11M19 24q-3 4-8 2M25 25q4 3 9-1M18 16v1M23 16v1',W,1.8)}
else if(k==='chip'){rect(7,7,26,26,c,2);rect(12,12,16,16,W,2);path('M17 20h6m-3-3v6',c,2);for(let i=0;i<5;i++){let z=10+i*5;path('M'+z+' 2v5M'+z+' 33v5M2 '+z+'h5M33 '+z+'h5',c,2)}}
else if(k==='ha'){dI(0,3,17,32,'db',c);dI(23,3,17,32,'db',c);path('M17 17h6m-6 6h6',c,1.6)}
else if(k==='puzzle'){path('M12 3h10q-3 10 5 9q7 0 3-9h8v11q-10-3-9 5q0 7 9 3v13H25q4-10-4-10q-7 0-4 10H4V24q10 3 9-5q0-7-9-4V3Z','none',0,c)}
else if(k==='scale4'){path('M20 20L4 4M4 4h9M4 4v9M20 20L36 4M36 4v9M36 4h-9M20 20L4 36M4 36h9M4 36v-9M20 20L36 36M36 36v-9M36 36h-9',c,3)}
else if(k==='scaleV'){path('M20 3v34M9 13L20 2l11 11M9 27l11 11 11-11',c,3.5)}
else if(k==='screen'){rect(2,3,36,27,'#086ed2',2,'#0a386b',1.8);rect(6,7,28,19,'#19a5ef',1);path('M20 30v6M10 37h20','#0a386b',2)}
else if(k==='dns'){circle(20,20,18,c);out.push('<text x="20" y="24" font-family="Liberation Sans" font-size="12.5" fill="white" text-anchor="middle" font-weight="700">DNS</text>')}
else if(k==='link'){path('M16 14l7-8q7-7 12-2t-1 12l-8 6M24 26l-5 7q-7 7-12 2t2-12l8-6M12 28l16-16',c,3.4)}
else if(k==='gauge'){circle(20,20,18,c);path('M7 25a13 13 0 0 1 26 0M20 20l9-9',W,2.4);circle(20,20,3,W)}
else if(k==='bell'){path('M6 28l4-7v-9q0-10 10-10t10 10v9l4 7Z','none',0,c);circle(20,34,4,c)}
else if(k==='question'){circle(20,20,18,c);out.push('<text x="20" y="29" font-family="Liberation Sans" font-weight="700" font-size="26" fill="white" text-anchor="middle">?</text>')}
else if(k==='money'){circle(20,20,18,c);out.push('<text x="20" y="30" font-family="Liberation Sans" font-weight="700" font-size="29" fill="white" text-anchor="middle">$</text>')}
else dI(0,0,40,40,k,c);out.push('</g>')}
function pItems(x,y,w,a,step=39,s=12.5,sz=28){let yy=y;for(let [k,c,t] of a){pI(x,yy-17,sz,sz,k,c);pT(x+sz+13,yy,w-sz-13,t,s);yy+=step}}
function pCheck(x,y,w,a,step=23,s=12.8,c=pgB){flList(x,y,w,a,step,s,c)}
function pNode(x,y,w,h,t,bg='#e2eff9'){rect(x,y,w,h,bg,5,'#c8e0ed',.6);pC(x+3,y+h/2+4-(Array.isArray(t)?7:0),w-6,t,12.6,400)}

const myD='#063b8a',myB='#007ccc',myG='#079347',myP='#8436ce',myT='#08a7c1',myO='#efa91d';
function myPanel(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fcfeff',5,'#c5e2ee',1);rect(x+8,y+3,28,27,'#087cda',6);sectionHeader=true;ct(x+9,y+23,26,String(n),16,W,700);tx(x+44,y+22,w-49,t,15.9,myD,700);sectionHeader=false}
function myI(x,y,w,h,k,c=myB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='mysql'){path('M2 6Q20-2 38 6V33Q20 43 2 33Z','none',0,'#0862ad');path('M2 6v27Q10 38 20 38V6Z','none',0,'#05518e');out.push('<ellipse cx="20" cy="6" rx="18" ry="5.6" fill="#13a7e1" stroke="white" stroke-width="1.2"/>');path('M25 12q2 0 3 2q7 0 9 8l-3-3 1 4-3-3-1-5-2-1-2 1-3-4 1 1Z',W,.68,'none');out.push('<text x="20" y="30" font-family="Liberation Sans" font-size="9.7" font-weight="700" text-anchor="middle" fill="white">MySQL</text>')}
else if(k==='python'){cpIcon(0,0,40,40,'python',c)}
else if(k==='terminal'){rect(1,3,38,34,'#102a3c',4);rect(2,4,36,6,'#0a92c3',2);path('M8 15l9 8-9 8m13-1h11',W,2)}
else if(k==='api'){rect(1,1,38,38,'#8556dd',6);path('M16 7q-6 0-6 8l-4 5 4 5q0 8 6 8M24 7q6 0 6 8l4 5-4 5q0 8-6 8',W,2)}
else if(k==='server'){rect(6,2,28,36,'#007ac9',6);[10,20,30].forEach(y=>{path('M11 '+(y+4)+'h18',W,1);circle(13,y-1,2,W);path('M21 '+(y-1)+'h7',W,1.3)})}
else if(k==='game'){path('M12 8h16q7 0 10 18q1 7-4 8l-10-8h-8l-10 8q-5-1-4-8Q5 8 12 8Z','none',0,c);path('M10 16v9m-4-4h8',W,2);circle(29,17,2,W);circle(33,22,2,W)}
else if(k==='userglobe'){pI(0,2,29,30,'screen',c);dI(20,19,20,20,'globe',c)}
else if(k==='clouds'){cloud(0,4,34,30,'#118ee0');cloud(16,1,24,21,'#3bc2f0')}
else if(k==='shield'){path('M20 1l17 7v14q-2 12-17 17Q5 34 3 22V8Z','none',0,c);path('M20 1v38Q5 34 3 22V8Z','none',0,'#13c0e5');path('M20 12l8 7-8 7-8-7Z','none',0,'#08599f')}
else if(k==='star'){path('M20 2l5 12 13 1-10 9 4 13-12-7-12 7 4-13L2 15l13-1Z','none',0,c)}
else if(k==='replicate'){pI(1,2,22,23,'cloud',c);dI(16,15,23,23,'refresh',c)}
else if(k==='lock'){pI(0,0,40,40,'lock',c)}
else if(k==='cms'){pI(0,0,40,40,'web',c)}
else pI(0,0,40,40,k,c);out.push('</g>')}
function mT(x,y,w,t,s=12.8,b=400,c='#0b2141'){tx(x,y,w,t,s,c,b)}
function mC(x,y,w,t,s=12.5,b=700,c='#0b2141'){ct(x,y,w,t,s,c,b)}
function mItems(x,y,w,a,step=26,s=12.5,sz=21){let yy=y;for(let [k,c,t] of a){myI(x,yy-15,sz,sz,k,c);mT(x+sz+14,yy,w-sz-14,t,s);yy+=step}}
function mCheck(x,y,w,a,step=25,s=12.4,c=myG){flList(x,y,w,a,step,s,c)}
function mCode(x,y,w,h,lines,s=10.4){rect(x,y,w,h,'#edf6fa',4);roleOverride='mi-code-'+(y===487?'rest':'command');text(x+6,y+13,w-12,lines,s,'#1b2e49',400,'start',Math.min(s*1.27,(h-18)/Math.max(lines.length-1,1)));roleOverride=null}

const sqD='#061e50',sqB='#0874c6',sqG='#168d37',sqP='#8032cf',sqT='#0bb9d0',sqO='#f28e20';
function sqPanel(x,y,w,h,n,t){sec=n||19;rect(x,y,w,h,'#fcffff',5,'#c9e6ef',.9);rect(x,y,w,32,'#0079cb',5);rect(x,y+15,w,17,'#0079cb',0);sectionHeader=true;if(n){rect(x,y,35,32,'#159ee4',5);ct(x+2,y+23,31,String(n),20,W,700)}tx(x+47,y+23,w-55,t,16.1,W,700);sectionHeader=false}
function sqI(x,y,w,h,k,c=sqB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='sql'){path('M2 6Q20-2 38 6V33Q20 43 2 33Z','none',0,'#0864b4');path('M2 6v27Q10 38 20 38V6Z','none',0,'#07549d');out.push('<ellipse cx="20" cy="6" rx="18" ry="5.6" fill="#19a9df" stroke="white" stroke-width="1.2"/>');out.push('<text x="20" y="28" font-family="Liberation Sans" font-size="17.2" font-weight="700" text-anchor="middle" fill="white">SQL</text>')}
else if(k==='logical'){rect(4,2,32,36,'#0c7fcf',3);path('M9 8h22m-22 5h15',W,1.6);out.push('<text x="20" y="30" font-family="Liberation Sans" font-size="14" font-weight="700" text-anchor="middle" fill="white">SQL</text>')}
else if(k==='pool'){sqI(0,12,18,26,'sql');sqI(22,12,18,26,'sql');sqI(11,0,18,26,'sql')}
else if(k==='compute'){rect(4,4,32,32,c,3);path('M10 26v-8h4v8m4 0V12h4v14m4 0V7h4v19',W,2.6)}
else if(k==='mask'){rect(5,5,30,30,c,4);path('M9 16q11-8 22 0l-4 9H13Z','none',0,W);circle(15,19,2,c);circle(25,19,2,c)}
else if(k==='tune'){[7,20,33].forEach((y,i)=>{path('M3 '+y+'h34',c,3);circle([26,12,24][i],y,5,c);circle([26,12,24][i],y,2,W)})}
else if(k==='monitor'){rect(3,3,34,29,c,2);path('M8 22l7-9 6 6 8-10',W,2.2);path('M20 32v5m-9 0h18',c,2.3)}
else myI(0,0,40,40,k,c);out.push('</g>')}
function qT(x,y,w,t,s=12.7,b=400,c='#0c203d'){tx(x,y,w,t,s,c,b)}
function qC(x,y,w,t,s=12.7,b=700,c='#0c203d'){ct(x,y,w,t,s,c,b)}
function qItems(x,y,w,a,step=24,s=12.6,sz=20){let yy=y;for(let [k,c,t] of a){sqI(x,yy-15,sz,sz,k,c);qT(x+sz+13,yy,w-sz-13,t,s);yy+=step}}
function qCheck(x,y,w,a,step=17,s=12,c=sqB){let yy=y;for(let t of a){rect(x,yy-11,13,13,c,2);path('M'+(x+2)+' '+(yy-5)+'l3 3 5-7',W,1.6);qT(x+26,yy,w-26,t,s);yy+=step}}

const miD='#043d93',miB='#087ed8',miTeal='#0aafdf',miG='#15984a',miP='#7d3dce',miO='#f6a52a';
function miPanel(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfeff',6,'#bedee8',.9);rect(x+1,y+1,30,29,'#0685e0',6);sectionHeader=true;ct(x+2,y+22,28,String(n),17,W,700);tx(x+42,y+21,w-49,t,15.9,miD,700);sectionHeader=false}
function miI(x,y,w,h,k,c=miB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='mi'){path('M1 6Q17-2 33 6V31Q17 39 1 31Z','none',0,'#0864b4');path('M1 6v25Q7 35 17 35V6Z','none',0,'#07549d');out.push('<ellipse cx="17" cy="6" rx="16" ry="5.6" fill="#19a9df" stroke="white" stroke-width="1.2"/>');out.push('<text x="17" y="26" font-family="Liberation Sans" font-size="17.2" font-weight="700" text-anchor="middle" fill="white">MI</text>');cloud(20,23,22,13,'#08b5e0')}
else if(k==='ps'){path('M8 2h30l-6 36H2Z','none',0,'#0796d8');path('M11 10l12 10L9 30M24 30h9',W,2.6)}else if(k==='api'){rect(1,1,38,38,'#078beb',6);path('M16 7q-6 0-6 8l-4 5 4 5q0 8 6 8M24 7q6 0 6 8l4 5-4 5q0 8-6 8',W,2)}
else if(k==='vm'){pI(0,0,40,40,'screen',c)}
else if(k==='users'){sqI(0,0,40,40,'people',c)}
else if(k==='assess'){circle(20,20,18,c);rect(11,8,18,24,W,3);path('M14 20l4 4 8-9',c,2)}
else if(k==='modernize'){rect(3,3,34,34,c,3);path('M8 11h24M8 20h24M8 29h24M14 7v8m8 1v8m5 1v8',W,2);circle(14,12,2,W);circle(22,21,2,W)}
else sqI(0,0,40,40,k,c);out.push('</g>')}
function miT(x,y,w,t,s=12.5,b=400,c='#102441'){tx(x,y,w,t,s,c,b)}
function miC(x,y,w,t,s=12.5,b=700,c='#102441'){ct(x,y,w,t,s,c,b)}
function miItems(x,y,w,a,step=24,s=12.5,sz=20){let yy=y;for(let [k,c,t] of a){miI(x,yy-15,sz,sz,k,c);miT(x+sz+13,yy,w-sz-13,t,s);yy+=step}}
function miTile(x,y,w,h,t){rect(x,y,w,h,'#fafcfd',5,'#cbd5de',1);miC(x+4,y+h/2+4-(Array.isArray(t)?(t.length-1)*6.6:0),w-8,t,12.1,400)}
function miDots(x,y,xx,yy){path('M'+x+' '+y+'H'+xx+'V'+yy,miTcolor,1.2);out[out.length-1]=out[out.length-1].replace('/>',' stroke-dasharray="3 3"/>')}
const miTcolor='#38aee1';

const rcBG='#031a39',rcPanel='#061f40',rcEdge='#155b89',rcA='#53caee',rcText='#eaf5ff',rcY='#ffda60',rcBlue='#0c99e7';
function rcT(x,y,w,t,s=13,b=400,c=rcText){tx(x,y,w,t,s,c,b)}
function rcC(x,y,w,t,s=13,b=700,c=rcText){ct(x,y,w,t,s,c,b)}
function rcIcon(x,y,w,h,k,c=rcBlue){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='redis'){for(let [xx,yy] of [[20,8],[8,14],[32,14],[20,23]]){path('M'+(xx-9)+' '+yy+'v14q9 5 18 0v-14Z','none',0,'#0879ca');out.push('<ellipse cx="'+xx+'" cy="'+yy+'" rx="9" ry="4.3" fill="#12a2e3"/>');if(yy!==23){path('M'+(xx-3)+' '+(yy-1)+'h6l-2 2h-3Z','none',0,W)}else{circle(xx,yy,2.4,'#075195');out.push('<text x="20" y="34" fill="white" text-anchor="middle" font-family="Liberation Sans" font-size="12" font-weight="700">R</text>')}}}
else if(k==='bolt'){path('M23 1L4 23h14l-3 16 22-25H22Z','none',0,rcY)}
else if(k==='outlineDb'){out.push('<ellipse cx="20" cy="8" rx="16" ry="5.5" stroke="'+c+'" stroke-width="2.5" fill="none"/>');path('M4 8v24q16 11 32 0V8',c,2.5)}
else if(k==='calc'){rect(6,1,28,38,c,3);rect(10,5,20,9,rcPanel,1);for(let j=0;j<3;j++)for(let i=0;i<3;i++)rect(10+i*7,18+j*6,5,4,rcPanel,.8)}
else if(k==='hex'){path('M20 2L36 11V29L20 38 4 29V11Z','none',0,c);path('M20 11L28 16V25L20 30 12 25V16Z','none',0,'#81d9fa')}
else if(k==='layers'){path('M3 10L20 2 37 10 20 18Z M3 19L20 27 37 19 M3 28L20 36 37 28',c,2.7)}
else if(k==='info'){circle(20,20,18,c);circle(20,10,2.7,rcPanel);rect(17.5,16,5,14,rcPanel,1.3)}
else if(k==='target'){for(let r of [17,11,4])out.push('<circle cx="18" cy="22" r="'+r+'" stroke="'+c+'" stroke-width="2.5" fill="none"/>');path('M18 22L36 4m-7 0h7v7',c,3)}
else if(k==='clock'){out.push('<circle cx="20" cy="20" r="17" fill="none" stroke="'+c+'" stroke-width="3"/>');path('M20 8v12l10 4',c,3)}
else if(k==='window'){rect(4,4,32,32,'none',1,c,3);path('M4 12h32',c,3)}
else if(k==='trophy'){path('M9 3h22v14q-1 12-11 12T9 17Z','none',0,c);path('M9 6H3v7q0 9 10 10m18-17h6v7q0 9-10 10M20 28v8M9 38h22',c,3)}
else miI(0,0,40,40,k,c);out.push('</g>')}
function rcP(x,y,w,h,n,title,k){sec=n;rect(x,y,w,h,rcPanel,9,rcEdge,1.5);circle(x+24,y+21,17,'#0c477d');rcIcon(x+12,y+9,24,24,k,rcA);sectionHeader=true;rcT(x+47,y+27,w-53,n+'. '+title,18,700,'#c3ecff');sectionHeader=false}
function rcBul(x,y,w,items,s=13,step=4,mark='dot'){let yy=y;for(let t of items){let a=Array.isArray(t)?t:[t];if(mark==='dot')circle(x+4,yy-4,2.3,rcText);else if(mark==='check'){rect(x,yy-10,11,11,'#24a746',1.8);path('M'+(x+2)+' '+(yy-5)+'l3 3 4-6',W,1.4)}else if(mark==='cross'){rect(x,yy-10,11,11,'#d82b52',1.8);path('M'+(x+2)+' '+(yy-8)+'l7 7m0-7-7 7',W,1.4)}else{circle(x+5,yy-5,6,'#fbc648');path('M'+(x+2)+' '+(yy-5)+'l2 2 4-5',W,1.3)}rcT(x+17,yy,w-17,a,s);yy+=a.length*s*1.12+step}}
function rcNode(x,y,w,h,t,fill='#15365e',stroke='#5e9ac8',s=13){rect(x,y,w,h,fill,6,stroke,1.8);rcC(x+4,y+(h-(Array.isArray(t)?t.length:1)*s*1.12)/2+s,w-8,t,s)}

const mrBlue='#076bd1',mrN='#071c51',mrBG='#f8fcfe',mrCyan='#05a9df',mrG='#079744';
function mrT(x,y,w,t,s=13,b=400,c=mrN){tx(x,y,w,t,s,c,b)}
function mrC(x,y,w,t,s=13,b=700,c=mrN){ct(x,y,w,t,s,c,b)}
function mrI(x,y,w,h,k,c=mrBlue){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='stack'){for(let yy of [29,22,15,8]){path('M2 '+yy+'l18-7 18 7v5l-18 7-18-7Z','none',0,'#0758ad');path('M2 '+yy+'l18 7 18-7v4l-18 7-18-7Z','none',0,'#0b6cc0');path('M2 '+yy+'l18-7 18 7-18 7Z','none',0,'#029fe4')}path('M20 4l3 4 7 1-5 2 1 4-6-2-6 2 1-4-5-2 7-1Z','none',0,W)}
else if(k==='cube'){path('M20 1L38 11V30L20 40 2 30V11Z','none',0,c);path('M2 11l18 10 18-10M20 21v19',W,1.7)}
else if(k==='azure'){path('M11 1h14L16 29 0 39 13 3Z','none',0,'#0566bb');path('M16 1h13L40 39H26L12 27l15 1Z','none',0,'#08a4e2')}
else if(k==='check'){circle(20,20,18,c);path('M10 20l7 7 13-15',W,3)}
else if(k==='bolt'){path('M24 1L5 23h15l-4 16 20-25H22Z','none',0,c)}
else if(k==='data'){rect(3,3,34,34,c,3);path('M10 10h8v9h-8Zm12 0h8v9h-8ZM10 23h8v8h-8Zm12 0h8v8h-8Z',W,1.4)}
else if(k==='globe'){out.push('<circle cx="20" cy="20" r="18" stroke="'+c+'" stroke-width="2.8" fill="none"/><ellipse cx="20" cy="20" rx="8.5" ry="18" stroke="'+c+'" stroke-width="2.1" fill="none"/>');path('M3 20h34M6 10h28M6 30h28',c,2)}
else miI(0,0,40,40,k,c);out.push('</g>')}
function mrP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,mrBG,7,'#c8e2ee',1.2);circle(x+20,y+18,14.5,mrBlue);sectionHeader=true;mrC(x+6,y+24,28,String(n),17,700,W);mrT(x+42,y+24,w-48,t,16.3,700);sectionHeader=false}
function mrList(x,y,w,a,s=13,st=27,sz=20){let yy=y;for(let [k,c,t] of a){let v=Array.isArray(t)?t:[t];mrI(x,yy-14,sz,sz,k,c);mrT(x+sz+11,yy,w-sz-11,v,s);yy+=st+(v.length-1)*s*.95}}
function mrCheck(x,y,w,a,s=13,st=26){mrList(x,y,w,a.map(t=>['check',mrG,t]),s,st,18)}
function mrNum(x,y,n,c,t,w=180,s=13){circle(x+10,y-5,11.5,c);mrC(x,y,20,String(n),12,700,W);mrT(x+25,y,w-25,t,s)}

const dmBlue='#0767c7',dmDark='#073b80',dmBg='#f8fcfd',dmPale='#e9f6fd',dmTColor='#0c263f',dmPurple='#7540cb',dmGreen='#0b996e';
function dmT(x,y,w,t,s=13,b=400,c=dmTColor){tx(x,y,w,t,s,c,b)}
function dmC(x,y,w,t,s=13,b=700,c=dmTColor){ct(x,y,w,t,s,c,b)}
function dmP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,dmBg,7,'#cfe7ef',1.1);circle(x+18,y+18,13.3,dmBlue);sectionHeader=true;dmC(x+5,y+24,26,String(n),16,700,W);dmT(x+37,y+24,w-42,t,16.2,700,dmDark);sectionHeader=false}
function dmI(x,y,w,h,k,c=dmBlue){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='dms'){cloud(0,0,40,35,'#0ba5e0');path('M13 13v23q7 6 15 0V13Z','none',0,W);out.push('<ellipse cx="20.5" cy="13" rx="7.5" ry="3.4" fill="white"/>');path('M17 17q7 3 12 0M17 22q7 3 12 0M17 27q7 3 12 0M17 32q7 3 12 0','#0879c4',2.5);path('M27 17l5-3-5-3m0 15 5-3-5-3m0 15 5-3-5-3','#0879c4',1.4)}
else if(k==='cylinder'){path('M4 6v29q16 8 32 0V6Z','none',0,c);out.push('<ellipse cx="20" cy="6" rx="16" ry="5.5" fill="'+c+'" stroke="white" stroke-width="1"/>')}
else if(k==='rest'){rect(1,6,38,28,c,4);out.push('<text x="20" y="25" fill="white" text-anchor="middle" font-family="Liberation Sans" font-size="13" font-weight="700">REST</text>')}
else if(k==='flag'){path('M7 37V3',W,3);path('M8 4q9-7 23 0v17q-12-6-23 0Z','none',0,W)}
else if(k==='check'){circle(20,20,17,c);path('M9 20l7 7 15-15',W,3)}
else if(k==='tick'){path('M5 20l9 9L35 8',c,4.5)}
else if(k==='cross'){path('M8 8l24 24M8 32L32 8',c,4)}
else if(k==='anchor'){path('M20 3v29M6 21v8l14 8 14-8v-8M13 13h14',c,3.5);circle(20,5,4,c)}
else if(k==='triangle'){path('M20 2L38 35H2Z','none',0,c);rect(18,12,4,12,W,1);circle(20,29,2,W)}
else mrI(0,0,40,40,k,c);out.push('</g>')}
function dmItems(x,y,w,a,s=13,st=26,sz=23){let yy=y;for(let [k,c,t,b] of a){let ar=Array.isArray(t)?t:[t];dmI(x,yy-14,sz,sz,k,c);dmT(x+sz+15,yy,w-sz-15,ar,s,b||400);yy+=st+(ar.length-1)*s*1.03}}
function dmChecks(x,y,w,a,s=13,st=24){dmItems(x,y,w,a.map(t=>['tick',dmBlue,t]),s,st,16)}
function dmNode(x,y,w,h,t,s=12.2){rect(x,y,w,h,dmPale,5);dmC(x+4,y+(h-(Array.isArray(t)?t.length:1)*s*1.12)/2+s,w-8,t,s,400)}

const mfB='#0879c7',mfN='#092b69',mfG='#149b57',mfTCol='#102b46',mfPale='#f7fcff';
function mfT(x,y,w,t,s=13,b=400,c=mfTCol){tx(x,y,w,t,s,c,b)}
function mfC(x,y,w,t,s=13,b=700,c=mfTCol){ct(x,y,w,t,s,c,b)}
function mfP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,mfPale,5,'#cfe6ef',1.1);let sm=n>=15;rect(x+3,y+2,sm?25:31,sm?21:28,mfB,5);sectionHeader=true;mfC(x+4,y+(sm?18:22),sm?23:29,String(n),sm?13:18,700,W);mfT(x+(sm?38:43),y+(sm?15:21),w-(sm?43:48),t,sm?11.9:15.3,700,mfN);sectionHeader=false}
function mfI(x,y,w,h,k,c=mfB){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='my'){path('M2 6v28q18 10 36 0V6Z','none',0,'#0879bf');path('M2 6v28q8 5 18 5V6Z','none',0,'#03679e');out.push('<ellipse cx="20" cy="6" rx="18" ry="5.4" fill="#19c3e1" stroke="white" stroke-width="1.3"/>');out.push('<text x="20" y="27" font-family="Liberation Sans" font-size="15.5" font-weight="700" text-anchor="middle" fill="white">My</text>')}
else if(k==='dolphin'){path('M5 6q6-6 14 2q13 7 17 19l3 7-11-5 2 6-8-7-2-8q-5 1-8-5L5 6Z',c,1.7,'none');path('M12 12q-2 2 1 4M19 22l-5 9-1-11M28 28l-2-5',c,1.4)}
else if(k==='ram'){rect(1,10,38,20,'#118b46',2);for(let j=0;j<4;j++)rect(5+j*8,14,6,10,'#8fcc9c',1);for(let j=0;j<7;j++)rect(4+j*5,29,3,4,'#d7c26d',.2)}
else if(k==='stack'){for(let y of [3,14,25]){rect(4,y,32,9,c,1.5);circle(9,y+4.5,1.3,W);path('M16 '+(y+4)+'h14',W,1.3)}}
else if(k==='vnet'){path('M10 7L2 20l8 13M30 7l8 13-8 13M20 5v16',c,2.6);circle(20,5,3.5,c);circle(20,24,4,'#39a94d')}
else if(k==='network'){path('M11 7L2 20l9 13M29 7l9 13-9 13',c,2.6);[15,20,25].forEach(x=>circle(x,20,2.4,'#39a94d'))}
else if(k==='appWindow'){rect(2,3,36,34,'#0879bf',3,'#05619c',1.8);circle(8,9,2,'#d6ed99');circle(14,9,2,W);path('M5 14h30M15 14v5h9v-5M17 24v7h10',W,2.5)}
else if(k==='scale'){path('M4 37V22h10v7l15-15H19V4h18v18H27v-5L11 33Z','none',0,c)}
else if(k==='calendar'){rect(2,6,33,29,'none',3,c,2.5);path('M2 14h33M10 2v9M27 2v9',c,2.5);for(let yy of [19,25])for(let xx of [8,16,24])rect(xx,yy,4,4,c,1);circle(31,31,8,W);out.push('<circle cx="31" cy="31" r="7.5" stroke="'+c+'" stroke-width="2" fill="none"/>');path('M31 26v6l4 2',c,1.6)}
else if(k==='cloudKey'){circle(20,20,18,'#f9c31d');path('M20 3v34M20 6q-9 0-8 8q1 5 8 5t8-5q1-8-8-8Z',W,2.5)}
else if(k==='db'){path('M3 6v29q17 11 34 0V6Z','none',0,c);out.push('<ellipse cx="20" cy="6" rx="17" ry="5.5" fill="#52c3ee" stroke="white" stroke-width="1.2"/>');path('M3 17q17 9 34 0M3 26q17 9 34 0',W,1.3)}
else if(k==='chip'){rect(7,7,26,26,c,1.5);rect(13,13,14,14,'#c5edf8',1);for(let i=0;i<5;i++){let z=9+i*5.5;path('M'+z+' 1v6m0 26v6M1 '+z+'h6m26 0h6',c,2)}}
else if(k==='tick'){circle(20,20,17,c);path('M10 20l7 7 13-15',W,3)}
else if(k==='backup'){cloud(0,5,40,30,c);path('M20 13v19m-7-12 7-7 7 7',W,2.6)}
else dmI(0,0,40,40,k,c);out.push('</g>')}
function mfBul(x,y,w,a,s=12.5,sp=4,k='dot'){let yy=y;for(let t of a){let ls=Array.isArray(t)?t:[t];if(k==='dot')circle(x+4,yy-4,2,mfB);else mfI(x,yy-10,11,11,'tick',k==='blue'?mfB:mfG);mfT(x+15,yy,w-15,ls,s);yy+=ls.length*s*1.12+sp}}
function mfItems(x,y,w,a,s=12.7,st=28,sz=23){let yy=y;for(let [k,c,t] of a){let ls=Array.isArray(t)?t:[t];mfI(x,yy-16,sz,sz,k,c);mfT(x+sz+13,yy,w-sz-13,ls,s);yy+=st+(ls.length-1)*s*.91}}
function mfNum(x,y,n,w,t,s=12.1){circle(x+11,y-5,11,mfB);mfC(x+2,y,18,String(n),13,700,W);mfT(x+30,y,w-30,t,s)}

const dvB='#0868d3',dvD='#092653',dvC='#10263c',dvG='#0a984c',dvP='#7139cf',dvY='#f8b400',dvO='#e65c12',dvL='#e6f5fc';
function dvT(x,y,w,t,s=13,b=400,c=dvC){tx(x,y,w,t,s,c,b)}
function dvCen(x,y,w,t,s=13,b=700,c=dvD){ct(x,y,w,t,s,c,b)}
function dvPnl(x,y,w,h,n,t,circ=false){sec=n;rect(x,y,w,h,'#fafdfd',6,'#cfe5ed',1.1);if(circ)circle(x+22,y+20,14,dvB);else rect(x+3,y+3,33,30,dvB,5);sectionHeader=true;dvCen(x+5,y+24,29,String(n),18,700,W);dvT(x+44,y+24,w-50,t,16.5,700,'#044399');sectionHeader=false}
function dvIcon(box,colors){for(let c of (Array.isArray(colors)?colors:[colors]))sourceIcon(box,c,c==='#171b27'?'dark':'color')}
function dvList(x,y,w,a,s=13,step=25){let yy=y;for(let t of a){let ar=Array.isArray(t)?t:[t];dmI(x,yy-13,16,16,'check',dvG);dvT(x+25,yy,w-25,ar,s);yy+=step+(ar.length-1)*s*1.05}}
function dvEntry(box,col,x,y,w,t,d,s=13){dvIcon(box,col);roleOverride='entry-head';dvT(x,y,w,t,s+1,700);roleOverride=null;dvT(x,y+s*1.18,w,d,s)}
function dvFoot(x,y,w,h,t,s=13){rect(x,y,w,h,dvL,6);roleOverride='footer';dvCen(x+5,y+(h-(Array.isArray(t)?t.length:1)*s*1.1)/2+s,w-10,t,s,700);roleOverride=null}
function dvTable(x,y,widths,heights,rows,s=11.8,colors=null){let yy=y;rows.forEach((row,i)=>{let xx=x;row.forEach((t,j)=>{let w=widths[j],h=heights[i]??heights[0];let bg=i===0?(colors?.[j]||'#d8eefb'):i%2?'#f9fdfe':'#edf7fb';rect(xx,yy,w,h,bg,0,'#cfe2ea',.8);roleOverride=i===0?'table-head':'table-body';let ar=Array.isArray(t)?t:[t];let fy=yy+(h-ar.length*s*1.10)/2+s*.95;let ink=t==='✓'?dvG:(i===0&&colors?.[j]&&j>0?W:dvC);(j===0?dvT:dvCen)(xx+4,fy,w-8,ar,s,i===0||t==='✓'?700:400,ink);roleOverride=null;xx+=w});yy+=heights[i]??heights[0]})}
function dvCode(x,y,w,h,ls){rect(x,y,w,h,'#132a42',5,'#17334a');roleOverride='code';ls.forEach((l,i)=>dvT(x+10,y+20+i*12.2,w-20,l,11.1,400,i===0?'#72df92':'#eef5fb'));roleOverride=null}
function dvMicrosoft(x,y){rect(x,y,10,10,'#f44b27',0);rect(x+11,y,10,10,'#77bb37',0);rect(x,y+11,10,10,'#16a9e9',0);rect(x+11,y+11,10,10,'#ffba00',0)}

function cleanDv(k,box,c){let [x,y,w,h]=box;if(k==='server'){mfI(x,y,w,h,'stack',c);return}if(k==='cube'||k==='globe'){mrI(x,y,w,h,k,c);return}if(k==='check'){dmI(x,y,w,h,k,c);return}if(k==='cloud'){cloud(x,y,w,h,c);return}out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='person'){circle(20,10,8,c);path('M4 38v-7q0-12 16-12t16 12v7Z','none',0,c)}
else if(k==='code'){path('M13 8L2 20l11 12M27 8l11 12-11 12M24 3L16 37',c,4)}
else if(k==='gear'){let p=[];for(let i=0;i<48;i++){let a=i*Math.PI/24,r=[19,19,15,15,15,19][i%6];p.push((20+Math.cos(a)*r).toFixed(2)+' '+(20+Math.sin(a)*r).toFixed(2))}path('M'+p.join('L')+'Z','none',0,c);circle(20,20,7,'#dceefa')}
else if(k==='shield'){path('M20 2Q29 7 37 8v12q-2 12-17 18Q5 32 3 20V8q8-1 17-6Z','none',0,c);path('M11 19l6 6 12-12',W,3)}
else if(k==='bulb'){path('M14 29v-5Q2 13 12 5Q20-1 28 5Q38 13 26 24v5Z',c,3);path('M15 33h10M17 37h6',c,2.7);path('M20 0v2M4 5l3 3M0 15h4M36 15h4M33 8l3-3',c,2.1)}
else if(k==='document'){path('M7 2h17l9 9v27H7Z',c,3);path('M24 2v10h9M12 20h16M12 27h16',c,2.3)}
else if(k==='browser'){rect(2,3,36,34,'none',3,c,3);path('M2 12h36',c,3);circle(8,7.5,1.8,c);circle(14,7.5,1.8,c);mrI(10,15,20,20,'globe',c)}
else if(k==='cap'){path('M1 13L20 3l19 10-19 10Z',c,1.7,'#174f9f');path('M9 20v13q11 8 22 0V20',c,2,'#174f9f');path('M3 15v17M2 32v5',c,2);path('M4 13l16 8 16-8',W,1.2)}
else if(k==='package'){for(let [xx,yy] of [[12,16],[27,17],[20,3]]){path('M'+(xx-8)+' '+(yy+4)+'l8-4 8 4v13l-8 5-8-5Z',W,1,c);path('M'+(xx-8)+' '+(yy+4)+'l8 4 8-4m-8 4v14',W,.9)}}
else if(k==='folder'){path('M2 8V4h13l6 6h17v25H2Z','none',0,c);path('M4 13h32',W,1.3)}
else if(k==='image'){path('M20 2l17 10v18L20 39 3 30V12Z',c,2,'#e9e9fc');path('M3 12l17 10 17-10M20 22v17M11 17l9-5 9 5',c,2)}
else if(k==='people'){for(let [xx,yy,r] of [[20,10,6],[7,15,4],[33,15,4]])circle(xx,yy,r,c);path('M10 35v-8q0-9 10-9t10 9v8ZM1 31v-6q0-7 7-7 2 0 4 2l-4 11ZM39 31v-6q0-7-7-7-2 0-4 2l4 11Z','none',0,c)}
else if(k==='traffic'){circle(20,8,6,c);path('M7 18q13-8 26 0M7 18v16M33 18v16M14 20h12v14H14Z',c,3,'none')}
else if(k==='cycle'){path('M8 12Q19 1 31 10L36 15M36 4v11H25M32 28Q21 39 9 30L4 25M4 36V25h11',c,3.5)}
else if(k==='warning'){path('M20 2L38 35H2Z',c,2,'none');path('M20 13v10',c,3);circle(20,29,1.8,c)}
out.push('</g>')}

function monI(k,x,y,w,h,c=dvB){if(k==='azure'){mrI(x,y,w,h,'azure',c);return}if(k==='database'){mfI(x,y,w,h,'db',c);return}if(k==='bars'||k==='metric'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');for(let [xx,yy,cc] of [[4,27,'#075ccd'],[12,20,'#08a7dc'],[20,14,'#2669dc'],[28,8,'#8555df']])rect(xx,yy,7,39-yy,k==='bars'||c==='#fff'?c:cc,.6);if(k==='metric')path('M3 19l10-6 7 2 13-12m-9 0h9v9',c,2.1);out.push('</g>');return}if(k==='monitor'){cloud(x,y,w,h,'#0964c9');for(let i=0;i<4;i++)rect(x+w*(.3+i*.14),y+h*(.63-i*.12),w*.115,h*(.38+i*.12),'#fff',0,'#157ec9',1);return}if(!['gauge','logs','traces','bell','workbook','dashboard','link','lock','mail','portal','api','calc','tag','key','money','network','search','insight','cloudarrow','audit','action','workcheck'].includes(k)){cleanDv(k,[x,y,w,h],c);return}out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='gauge'){out.push('<circle cx="20" cy="20" r="18" fill="#fff" stroke="#0758aa" stroke-width="2.4"/>');for(let i=0;i<6;i++){let a=Math.PI*(.85+i*.245),a2=a+.55;path('M'+(20+14*Math.cos(a))+' '+(20+14*Math.sin(a))+'A14 14 0 0 1 '+(20+14*Math.cos(a2))+' '+(20+14*Math.sin(a2)),i>3?'#064587':'#42b3ea',4)}path('M20 20l10-9','#0757ac',3);circle(20,20,3,'#0757ac')}
else if(k==='logs'){rect(3,10,23,27,'#08a8d7',3);rect(16,2,22,22,'#09b5e8',5);path('M8 17h10M8 23h14M8 29h11','#fff',1.8);circle(26,12,4,'#fff');path('M27 9v5l3 2','#0b8bbf',1.5)}
else if(k==='traces'){path('M7 7l26 26M33 7L7 33M20 20v-14m0 14v14',c,2);for(let [xx,yy] of [[7,7],[33,7],[7,33],[33,33],[20,20]])circle(xx,yy,4,c)}
else if(k==='bell'){path('M7 30Q12 26 12 12q0-9 8-9t8 9q0 14 5 18Z','none',0,c);rect(5,30,30,4,c,2);circle(20,36,4,c)}
else if(k==='workbook'){rect(2,2,36,36,'#019ed5',3);path('M3 31l34-27v34H3Z','none',0,'#057fb9');path('M5 7h28','#6cdded',2)}
else if(k==='dashboard'){rect(2,3,36,34,c,2);rect(6,8,12,11,'#b9eff4',.5);rect(22,8,12,11,'#d9f5f7',.5);rect(6,23,12,10,'#a3ecf3',.5);rect(22,23,12,10,'#fff',.5)}
else if(k==='search'){out.push('<circle cx="16" cy="16" r="12" fill="none" stroke="'+c+'" stroke-width="4"/>');path('M25 25l13 13',c,4)}
else if(k==='insight'){circle(20,15,13,c);path('M15 24v7h10v-7M15 34h10M17 38h6',c,3);path('M13 9l6 5-4 5m11-10-6 5 4 5', '#fff',2)}
else if(k==='cloudarrow'){cloud(0,4,40,30,c);path('M20 9v20m-6-14 6-6 6 6','#fff',2.7)}
else if(k==='audit'){rect(4,3,29,34,c,3);path('M10 12h16M10 20h16M10 28h10','#fff',2);path('M22 30l6 6 11-11','#fff',3)}
else if(k==='action'){path('M5 35V12l15-9 15 9v23Z','#b6f2fa',2,'#069dd7');path('M20 10v13M17 28h6','#fff',2.5)}
else if(k==='workcheck'){rect(2,2,36,36,'#0db5d6',2);path('M9 20l7 8 15-18','#fff',3.5)}
else if(k==='link'){path('M13 20l7-7m-8 1 7-7q7-7 13-1t0 13l-7 7m2-9-7 7m7 0-7 7q-7 7-13 1t0-13l7-7',c,4)}
else if(k==='lock'){path('M10 18V12q0-10 10-10t10 10v6',c,4);rect(5,17,30,20,c,3);circle(20,24,3,'#fff');path('M20 26v5','#fff',2)}
else if(k==='mail'){rect(2,7,36,26,c,2);path('M3 9l17 14L37 9','#fff',2)}
else if(k==='portal'){rect(3,4,34,26,'none',2,c,3);path('M20 30v6M11 37h18',c,3)}
else if(k==='api'){rect(2,3,36,34,c,3);path('M13 11L6 20l7 9M27 11l7 9-7 9M24 7l-8 26','#fff',2.7)}
else if(k==='calc'){rect(6,1,28,38,c,3);rect(11,6,18,8,'#fff',1);for(let i=0;i<3;i++)for(let j=0;j<3;j++)rect(11+i*6.5,19+j*6,4,4,'#fff',.5)}
else if(k==='tag'){path('M2 20L22 2H38V18L18 38Z','none',0,c);circle(29,10,3,'#fff')}
else if(k==='key'){circle(10,20,10,c);circle(10,20,4,'#fff');rect(20,15,20,10,c,2);rect(29,23,5,7,c,1)}
else if(k==='money'){circle(20,20,18,c);out.push('<text x="20" y="28" font-family="Liberation Sans" font-size="26" font-weight="700" text-anchor="middle" fill="white">$</text>')}
else if(k==='network'){path('M20 7v12M5 31V19h30v12M20 19v12',c,2.5);for(let [xx,yy] of [[20,6],[5,32],[20,32],[35,32]])circle(xx,yy,4,c)}
out.push('</g>')}

function brIcon(k,box,c){let [x,y,w,h]=box;if(k==='lock'||k==='api'||k==='bell'){monI(k,x,y,w,h,c);return}if(!['link','clip','chat','terminal','laptop','kanban','bar','flag','github','repos','pipeline','hooks','windows','target','work','lock','star','clock','list','peoplechat'].includes(k)){cleanDv(k,box,c);return}
out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');
if(k==='link')path('M13 20l7-7m-8 1 7-7q7-7 13-1t0 13l-7 7m2-9-7 7m7 0-7 7q-7 7-13 1t0-13l7-7',c,4);
else if(k==='clip')path('M28 7L10 25q-8 8 0 12t13-4L37 18q8-8 0-14t-13 3L9 23q-4 5 1 7t8-1L31 16',c,3);
else if(k==='chat'||k==='peoplechat'){path('M3 4h35v24H22l-10 9v-9H3Z',c,3,'none');path('M9 12h20M9 20h14',c,2.3);if(k==='peoplechat')circle(34,32,5,c)}
else if(k==='terminal'){rect(2,4,36,32,'#24292e',2);path('M8 13l8 7-8 7m13 1h10','#fff',3)}
else if(k==='laptop'){rect(4,3,32,27,'none',2,c,3);path('M1 34h38M3 31h34',c,3)}
else if(k==='kanban'){rect(2,3,36,34,c,3);for(let z of [7,17,27]){rect(z,8,6,11,'#fff',1);rect(z,22,6,8,'#fff',1)}}
else if(k==='bar'){rect(1,2,38,36,c,3);for(let [xx,yy] of [[6,23],[16,16],[26,8]])rect(xx,yy,6,33-yy,'#fff',1)}
else if(k==='flag'){path('M4 38V4',c,4);path('M7 4q9 5 28 0v21q-17 6-28 0Z',c,1.7,'#fff');for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((i+j)%2===0)rect(8+i*9,6+j*6,8,6,c,0)}
else if(k==='github'){circle(20,20,19,c);path('M11 11l1-6 7 5h4l6-5 2 7q6 5 3 13-3 7-10 8v5h-8v-5q-10-1-11-9-2-9 6-13Z','none',0,'#fff');path('M16 33l-3-5-6-2','#fff',2);circle(14,20,1.6,c);circle(26,20,1.6,c)}
else if(k==='repos'){rect(1,2,38,36,c,4);path('M14 29V10m0 9q13 0 13-10M22 21l5 5 5-5','#fff',2.5);for(let [xx,yy] of [[14,10],[14,30],[27,9],[27,26]])circle(xx,yy,3,'#fff')}
else if(k==='pipeline'){path('M13 24L29 3Q38 1 38 11L17 31 8 32Z','none',0,c);path('M13 24l-9 1-3 8 11-2m7-2-1 10 10-6 1-12',c,2,'none');circle(28,12,4,'#fff')}
else if(k==='hooks'){path('M20 9L7 30h26Z',c,3);for(let [xx,yy] of [[20,7],[7,31],[33,31]]){circle(xx,yy,6,c);circle(xx,yy,3,'#fff')}}
else if(k==='windows'){for(let xx of [1,21])for(let yy of [1,21])rect(xx,yy,18,18,c,1)}
else if(k==='target'){for(let r of [17,11,5])out.push('<circle cx="20" cy="20" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="2.5"/>');path('M20 20l14-14m-6 0h6v6',c,2.5)}
else if(k==='work'){rect(5,4,30,34,c,2);rect(14,2,13,7,'#fff',2,c,1);path('M11 16h18M11 23h18M11 30h18','#fff',2)}
else if(k==='lock'){path('M10 18V12q0-10 10-10t10 10v6',c,3);rect(6,17,28,20,c,3);circle(20,25,3,'#fff');path('M20 25v6','#fff',2)}
else if(k==='star'){path('M20 1l6 12 13 2-9 10 2 13-12-6-12 6 2-13-9-10 13-2Z','none',0,c)}
else if(k==='clock'){out.push('<circle cx="20" cy="20" r="17" fill="none" stroke="'+c+'" stroke-width="3"/>');path('M20 7v14l9 5',c,3)}
else if(k==='list'){rect(3,3,30,30,c,3);path('M8 10h20M8 17h18M8 24h14','#fff',2);path('M26 27l12 12',c,4)}
out.push('</g>')}


rect(0,0,1600,900,'#fff',0);
const RBlue='#056de5',ROrange='#ed4e17',RPurple='#7c14d9',RGreen='#159a50';
function rp(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfdfd',6,'#cce5ef',1.2);rect(x+7,y+7,31,28,RBlue,5,'#0353b6',.7);sectionHeader=true;dvCen(x+7,y+27,31,String(n),19,700,'#fff');dvT(x+52,y+26,w-57,t,16.7,700,'#063989');sectionHeader=false}
function gitIcon(x,y,w,h,stack=1){out.push('<g transform="translate('+x+' '+y+') scale('+w/80+' '+h/80+')">');for(let i=stack-1;i>=0;i--){let xx=5+i*5,yy=13-i*5;rect(xx,yy,65,59,i?'#c93a0a':'#f44c10',2,'#dc4819',1);path('M'+(xx+4)+' '+(yy+3)+'h57','#ff9f75',1)}let d='M23 30v30M23 47l27-10v-10';path(d,'#fff',3.4);for(let [cx,cy] of [[23,29],[23,60],[50,27]]){circle(cx,cy,6.5,'#fff');circle(cx,cy,3.3,'#ff6128')}out.push('</g>')}
function ri(k,x,y,w,h,c=RBlue){if(k==='repos'){gitIcon(x,y,w,h,2);return}if(['branch','pull','ad','bolt','policy','key','eye','chart','clock','db','coin','lab','build','rocket','boards','users','serverlink'].includes(k)){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');switch(k){
case 'branch':case 'pull':path('M10 7v26M10 23q19 0 19-17',c,3.5);if(k==='pull')path('M29 10v23',c,3.5);for(let [xx,yy] of [[10,6],[10,33],[29,6],...(k==='pull'?[[29,33]]:[])]){circle(xx,yy,5,c);circle(xx,yy,2,'#fff')}break;
case 'ad':path('M20 1L2 23l18 16 18-16Z','none',0,'#0ab4de');path('M20 1L8 23l12 16V1Z','none',0,'#2498d5');path('M20 39l18-16H20Z','none',0,'#0079b7');break;
case 'bolt':path('M22 1L5 23h14l-5 16 22-25H21Z','none',0,c);break;
case 'policy':path('M20 2L36 8v14q-2 12-16 17Q5 34 4 22V8Z','none',0,c);path('M11 20l6 6 12-14','#fff',3.1);break;
case 'key':circle(11,15,10,c);circle(11,15,4,'#fff');path('M17 19l19 14-5 6-7-5v-4l-5 1-6-6Z','none',0,c);break;
case 'eye':path('M1 20q19-24 38 0-19 24-38 0Z','none',0,c);circle(20,20,9,'#fff');circle(20,20,5,c);break;
case 'chart':for(let [xx,yy] of [[2,27],[11,20],[20,12],[29,3]])rect(xx,yy,7,38-yy,c,1);break;
case 'clock':circle(20,20,18,c);path('M20 8v13l9 5','#fff',3);break;
case 'db':mfI(0,0,40,40,'db',c);break;
case 'coin':circle(20,20,18,c);out.push('<text x="20" y="29" font-family="Liberation Sans" font-size="26" font-weight="700" fill="white" text-anchor="middle">$</text>');break;
case 'lab':path('M15 3h10M17 3v14L5 35q-1 3 4 3h22q5 0 4-3L23 17V3',c,3,'none');path('M12 26h16l7 10H5Z','none',0,c);break;
case 'build':case 'rocket':path('M12 22Q21 3 36 2q2 14-17 27l-7-7Z','none',0,'#038ded');path('M12 22l-9 3v9l12-4m4-1 1 10 9-4 2-14','none',0,'#056bc4');circle(27,11,4,'#bceaff');path('M10 31L3 39l10-3Z','none',0,'#25b1ee');break;
case 'boards':rect(3,3,34,34,c,4);rect(8,9,24,4,'#fff',1);for(let i=0;i<3;i++)rect(8+i*9,17,6,15,'#fff',1);break;
case 'users':cleanDv('people',[0,0,40,40],c);break;
case 'serverlink':path('M5 37V16l14-12 15 8v25Z','none',0,c);for(let yy of [15,23,30])for(let xx of [11,18,25])rect(xx,yy,4,4,'#fff',1);break;
}out.push('</g>');return}brIcon(k,[x,y,w,h],c)}
function rItems(x,y,w,a,s=13,st=31,sz=25){let yy=y;for(let [k,c,t] of a){let ar=Array.isArray(t)?t:[t];ri(k,x,yy-17,sz,sz,c);dvT(x+sz+14,yy,w-sz-14,ar,s);yy+=st+(ar.length-1)*s*.95}}


rect(0,0,1600,900,'#fff',0);
const TPB='#0868cf',TPP='#852ec5',TPG='#079e8f';
function tpP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfefe',6,'#cde6ee',1.1);rect(x+7,y+3,32,26,TPB,4,'#0756a2',.6);sectionHeader=true;dvCen(x+7,y+23,32,String(n),18,700,'#fff');dvT(x+49,y+23,w-54,t,16.1,700,'#083b8a');sectionHeader=false}
function tpI(k,x,y,w,h,c=TPB){if(k==='flask'){out.push('<g transform="translate('+x+' '+y+') scale('+w/48+' '+h/60+')">');rect(16,1,16,6,'#7d34b8',1,'#68259c',.9);path('M19 7v18L2 54q-2 4 4 4h36q5 0 4-5L29 25V7Z','#68239c',1.4,'#974fd0');path('M17 35L11 45h26L31 35Z','none',0,'#fff');path('M6 52h36','#a751d4',1.7);out.push('</g>');return}if(k==='suite'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');for(let yy of [25,16,4])path('M1 '+yy+'l19-9 19 9-19 9Z','#fff',1.2,c);out.push('</g>');return}if(k==='play'){circle(x+w/2,y+h/2,Math.min(w,h)/2,c);path('M'+(x+w*.39)+' '+(y+h*.25)+'l'+w*.38+' '+h*.25+'-'+w*.38+' '+h*.25+'Z','none',0,'#fff');return}if(k==='bug'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M12 8L6 2M28 8l6-6M1 12l8 5M1 23l8 1M1 35l10-6M39 12l-8 5M39 23l-8 1M39 35l-10-6',c,2.4);out.push('<ellipse cx="20" cy="22" rx="11" ry="16" fill="'+c+'"/>');path('M20 7v30','#7d3910',2);out.push('</g>');return}if(k==='target'){brIcon(k,[x,y,w,h],c);return}if(k==='double'){path('M'+x+' '+(y+h/2)+'h'+w+'m-5-4 5 4-5 4m-'+(w-5)+'-8-5 4 5 4',c,1.8);return}ri(k,x,y,w,h,c)}
function tpCheck(x,y,w,a,c=TPG,s=12.8,st=25,sz=17){let yy=y;for(let t of a){let ar=Array.isArray(t)?t:[t];cleanDv('check',[x,yy-12,sz,sz],c);dvT(x+sz+9,yy,w-sz-9,ar,s);yy+=st+(ar.length-1)*s*.94}}
function tpFoot(x,y,w,h,t,s=13){rect(x,y,w,h,'#e3f3fc',5);dvCen(x+4,y+(h-(Array.isArray(t)?t.length:1)*s*1.12)/2+s,w-8,t,s,700,'#0757a9')}


rect(0,0,1600,900,'#fff',0);
const DIB='#076bcf',DIG='#0b987b',DIP='#7b42d3';
function diP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfefe',6,'#c7e4ef',1.1);rect(x+1,y+1,w-2,37,'#eff8fc',5);rect(x+7,y+5,32,30,DIB,5);sectionHeader=true;if(n==='⌘'){diI('network',x+11,y+9,24,22,'#fff')}else dvCen(x+7,y+26,32,String(n),18.5,700,'#fff');dvT(x+54,y+26,w-60,t,16.2,700,'#08479c');sectionHeader=false}
function diI(k,x,y,w,h,c=DIB){if(k==='github'){brIcon(k,[x,y,w,h],'#141822');return}if(k==='search'){monI(k,x,y,w,h,c);return}if(k==='repos'&&c==='#2673a2'){brIcon('repos',[x,y,w,h],c);return}if(k==='build'&&c==='#3b7298'){rect(x+2,y+2,w-4,h-4,c,3);rect(x+w*.23,y+h*.22,w*.52,h*.58,'#fff',1);path('M'+(x+w*.3)+' '+(y+h*.5)+'h'+(w*.4)+'m-'+(w*.2)+'-'+(h*.18)+'v'+(h*.36),c,1.8);return}if(!['devops','jira','slack','docker','k8s','jenkins','service','puzzle','webhook','trophy','thumb','network','artifacts','cloudtools'].includes(k)){ri(k,x,y,w,h,c);return}out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');switch(k){
case 'devops':path('M3 10L16 2v9h14V1l9 5v27l-16 6-16-9 12 2h11V14H10v17L3 23Z','none',0,'#0877cd');path('M3 10l7 4v9l-7-1Z','none',0,'#04b4e9');break;
case 'jira':path('M20 1L39 20 20 39 1 20Z','none',0,'#0b66d7');path('M20 12l8 8-8 8-8-8Z','none',0,'#fff');path('M20 1L39 20 28 20 20 12Z','none',0,'#1679ec');break;
case 'slack':for(let [xx,yy,ww,hh,cc] of [[2,11,16,7,'#36c5f0'],[11,2,7,7,'#36c5f0'],[22,2,7,16,'#2eb67d'],[31,11,7,7,'#2eb67d'],[22,22,16,7,'#ecb22e'],[22,31,7,7,'#ecb22e'],[11,22,7,16,'#e01e5a'],[2,22,7,7,'#e01e5a']])rect(xx,yy,ww,hh,cc,3.4);break;
case 'docker':for(let [xx,yy] of [[3,17],[10,17],[17,17],[24,17],[10,10],[17,10],[17,3]])rect(xx,yy,6,6,'#0879b6',.5);path('M1 24h30q2-9 8-8l-.8 5 2 1-5 4Q30 38 15 38 3 37 1 24Z','none',0,'#0787ba');circle(8,27,1.4,'#fff');break;
case 'k8s':path('M20 1L36 9l4 18-11 12H11L0 27 4 9Z','none',0,'#326ce5');out.push('<circle cx="20" cy="20" r="12" fill="none" stroke="#fff" stroke-width="2"/>');for(let i=0;i<7;i++){let a=i*Math.PI*2/7;path('M20 20L'+(20+15*Math.cos(a))+' '+(20+15*Math.sin(a)),'#fff',1.9)}circle(20,20,3,'#fff');break;
case 'jenkins':circle(20,21,17,'#c83a39');path('M6 37v-6q1-6 10-7h8q9 2 10 7v6Z','#091a21',1,'#2b3a42');path('M16 24l4 7 4-7 4 14H12Z','none',0,'#fff');path('M14 29l6 3 6-3v6l-6-3-6 3Z','none',0,'#c72b32');circle(20,15,11,'#f0d7bb');path('M9 17q-7-12 6-15 15-4 17 13l-5-5-2-5-6 5-7-2Z','#353337',1.7,'#ded9d0');circle(16,15,1.2,'#303238');circle(24,15,1.2,'#303238');path('M20 15l-2 5 3 1M16 23q4 3 8-1','#8d5f4d',1.1);path('M10 12l-3 12 5 3M30 12l3 13-5 3','#353337',1.7);rect(19,30,12,10,'#fff',1,'#172733',1);path('M31 31q8 0 2 6h-2','#172733',1.5);break;
case 'service':cleanDv('gear',[2,2,36,36],c);break;
case 'puzzle':path('M3 4h13q-4 7 4 7t4-7h13v12q-8-4-8 4t8 4v12H24q4-7-4-7t-4 7H3V24q8 4 8-4t-8-4Z','none',0,c);break;
case 'webhook':path('M20 8q-9-10-14 0-3 8 9 13l-6 11m13-16 9 14q9-9 5-16-4-6-11 1M12 31q6 11 16 2','#d82c70',3,'none');for(let [xx,yy] of [[20,8],[9,32],[31,30]]){circle(xx,yy,5,'#fff');out.push('<circle cx="'+xx+'" cy="'+yy+'" r="4" stroke="#2a3541" stroke-width="2.5" fill="none"/>')}break;
case 'trophy':path('M10 3h20v14q-1 10-10 10t-10-10Z','none',0,c);path('M10 7H2v6q0 8 10 9M30 7h8v6q0 8-10 9M20 27v9M10 37h20',c,2.6);break;
case 'thumb':path('M4 15h7v23H4ZM14 17l8-15q6 0 4 8l-2 7h11q5 0 4 5l-3 12q-1 4-6 4H14Z','none',0,c);break;
case 'network':path('M20 8v12M6 31V20h28v11M20 20v11',c,2.7);for(let [xx,yy] of [[20,6],[6,32],[20,32],[34,32]])circle(xx,yy,4.4,c);break;
case 'artifacts':rect(11,2,25,22,'#b32f75',3);rect(2,20,18,18,'#960e58',3);rect(17,20,22,18,'#d95098',3);break;
case 'cloudtools':cloud(0,5,40,30,'#70a6ef');break;
}out.push('</g>')}
function diCheck(x,y,w,arr,c=DIG,s=13,step=27,sz=19){let yy=y;for(let t of arr){let a=Array.isArray(t)?t:[t];cleanDv('check',[x,yy-13,sz,sz],c);dvT(x+sz+9,yy,w-sz-9,a,s);yy+=step+(a.length-1)*s*.97}}
function diFoot(x,y,w,h,k,t,s=12.4){rect(x,y,w,h,'#e1f2fc',4);diI(k,x+12,y+8,27,h-16,DIB);dvT(x+51,y+(Array.isArray(t)?17:h/2+5),w-57,t,s,700,'#0755a2')}

const gsB='#0663c5',gsG='#168c40',gsP='#7e31db',gsO='#ed421b';
let ghMark=null;function gsI(k,x,y,w,h,c=gsB){if(k==='github'){if(!ghMark){let mark=out.length;sourceIcon([24,236,53,53],'#111111','dark');ghMark=out.splice(mark).join('')}out.push('<g transform="translate('+x+' '+y+') scale('+w/53+' '+h/53+') translate(-24 -236)">'+ghMark+'</g>');return}if(k==='python'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M9 4h18q7 0 7 7v10H15v7H7Q1 28 1 20v-5q0-7 8-7Z','none',0,'#3076ae');path('M31 36H13q-7 0-7-7V19h19v-7h8q6 0 6 8v5q0 7-8 7Z','none',0,'#f8c63d');circle(14,9,2,'#fff');circle(26,31,2,'#fff');out.push('</g>');return}if(k==='user')k='person';if(k==='doc')k='document';if(k==='code'){rect(x,y,w,h,c,3);cleanDv('code',[x+w*.15,y+h*.15,w*.7,h*.7],'#fff');return}if(k==='deps'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');for(let [a,b] of [[13,1],[3,17],[23,17]]){path('M'+a+' '+(b+6)+'l7-4 9 4-9 5Z','none',0,'#a65dea');path('M'+a+' '+(b+6)+'v10l7 5V'+(b+11)+'Z','none',0,'#7228c5');path('M'+(a+7)+' '+(b+11)+'l9-5v10l-9 5Z','none',0,'#9646dc')}out.push('</g>');return}if(k==='key'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');circle(28,11,10,c);circle(30,9,3,'#fff');path('M22 17L5 34l-4-1v-6l16-16Z','none',0,c);out.push('</g>');return}if(k==='infinity'){path('M'+x+' '+(y+h/2)+'q'+w*.15+' -'+h+' '+w*.5+' 0t'+w*.5+' 0q-'+w*.15+' -'+h+' -'+w*.5+' 0t-'+w*.5+' 0',c,3);return}diI(k,x,y,w,h,c)}
function gsRow(x,y,w,a,s=12.5,step=31){let yy=y;for(let [k,c,t] of a){gsI(k,x,yy-17,27,27,c);dvT(x+39,yy,w-39,t,s);yy+=step+(Array.isArray(t)?(t.length-1)*s:0)}}
function gsFoot(x,y,w,h,k,t){rect(x,y,w,h,'#e1f2fa',5);gsI(k,x+10,y+10,31,h-20,gsB);dvT(x+50,y+20,w-56,t,12.2,700,gsB)}

const acB='#0870cf',acP='#7633cf',acD='#12344d',acG='#158bb2';
function acI(k,x,y,w,h,c=acB){if(k==='k8s'){diI('k8s',x,y,w,h,c);return}if(k==='arc'){out.push('<g transform="translate('+x+' '+y+') scale('+w/60+' '+h/50+')">');path('M1 11L13 3l12 8v30l-12 7-12-7Z','none',0,'#0e82bf');path('M37 11L49 3 59 11v30l-10 7-12-7Z','none',0,'#04b5d9');path('M20 20h20v11H20Z','none',0,'#3cc4e2');path('M13 3v45l12-7V11ZM49 3v45l10-7V11Z','none',0,'#0068a5');out.push('</g>');return}if(k==='hex'){out.push('<g transform="translate('+x+' '+y+') scale('+w/60+' '+h/60+')">');for(let [a,b] of [[10,0],[30,0],[0,20],[20,20],[40,20],[10,40],[30,40]]){path('M'+a+' '+(b+5)+'l10-5 10 5v12l-10 5-10-5Z','#f3dcff',.7,'#7932cb');path('M'+(a+10)+' '+(b+10)+'v12M'+a+' '+(b+5)+'l10 5 10-5','#f2daff',.8)}out.push('</g>');return}if(k==='vmware'){gsI('server',x,y,w,h*.75,c);dvCen(x,y+h,w,'vmware',12,700,'#222');return}if(k==='sql'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M2 8v25c0 7 36 7 36 0V8Z','none',0,c);out.push('<ellipse cx="20" cy="8" rx="18" ry="7" fill="#31bee6" stroke="white" stroke-width="1.3"/>');out.push('</g>');dvCen(x,y+h*.62,w,'SQL',h*.25,700,'#fff');return}if(k==='pg'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M7 7q5-8 15-3 12-6 16 7 1 10-8 17l-2 7q-3 6-7 2-3-3-1-8Q8 30 7 23 1 15 7 7Z','#183856',1.1,'#3278a2');path('M19 7q-4 8 1 20l-1 8q2 4 5 0l3-10q5-7 5-14M10 10q-2 7 3 12M26 9l-1 4','#fff',1.5);circle(14,12,1.5,'#fff');circle(28,12,1.5,'#fff');out.push('</g>');return}if(k==='mysql'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M3 3q15-3 25 11l2 9 7 9-10-5-5-8q-6-3-9-10l-6-1Z',c,2,'none');path('M14 11q-1 9 5 13l-1 7 7-5M28 23l9 14',c,1.7);out.push('</g>');return}if(k==='git'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M20 0L40 20 20 40 0 20Z','none',0,'#ef4b26');path('M12 10l17 17M19 17v15','#fff',3);for(let [a,b] of [[12,10],[29,27],[19,32]])circle(a,b,3,'#fff');out.push('</g>');return}if(k==='sign'){path('M'+(x+w*.47)+' '+y+'v'+h,acB,4);path('M'+x+' '+(y+h*.12)+'h'+w*.78+'l'+w*.2+' '+h*.12+'-'+w*.2+' '+h*.12+'H'+x+'Z','none',0,acB);path('M'+(x+w)+' '+(y+h*.42)+'H'+(x+w*.2)+'L'+x+' '+(y+h*.54)+'l'+w*.2+' '+h*.12+'H'+(x+w)+'Z','none',0,acB);return}gsI(k,x,y,w,h,c)}
function acPnl(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfdfd',8,'#d9e9ef',.8);rect(x+1,y+1,w-2,27,'#e8f4fc',5);rect(x+8,y+3,28,25,acB,5);sectionHeader=true;dvCen(x+8,y+21,28,String(n),17,700,'#fff');dvT(x+48,y+21,w-54,t,15.4,700,'#0753a7');sectionHeader=false}
function acBul(x,y,w,a,s=12.6,st=17){let yy=y;for(let t of a){let l=Array.isArray(t)?t:[t];circle(x+3,yy-4,2.1,'#172b3e');dvT(x+12,yy,w-12,l,s);yy+=st+(l.length-1)*s*1.12}}
function acFoot(x,y,w,t,s=13.1){rect(x,y,w,25,'#e3f3fb',4);roleOverride='footer';dvCen(x+5,y+17,w-10,t,s,700,'#0757a8');roleOverride=null}

const seB='#0073ce',seD='#063d82',seL='#e7f2fc';
function seP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fff',5,'#afd9ec',1);rect(x,y,w,33,seB,4);rect(x,y+20,w,13,seB);circle(x+18,y+17,14,'#128ae2');sectionHeader=true;dvCen(x+4,y+23,28,String(n),18,700,'#fff');dvT(x+45,y+23,w-50,t,16,700,'#fff');sectionHeader=false}
function seI(k,x,y,w,h,c=seB){if(k==='sentinel'){out.push('<g transform="translate('+x+' '+y+') scale('+w/64+' '+h/76+')">');path('M32 0L62 10v28Q57 62 32 76 7 62 2 38V10Z','none',0,'#0078d4');path('M32 0L62 10v28Q57 62 32 76V0Z','none',0,'#0063bd');path('M11 41a21 21 0 0 1 42 0','#fff',7);circle(32,41,10,'#fff');out.push('</g>');return}if(k==='ms'){for(let [i,c] of ['#f25022','#7fba00','#00a4ef','#ffb900'].entries())rect(x+(i%2)*w/2,y+Math.floor(i/2)*h/2,w*.46,h*.46,c);return}if(k==='azure'){mrI(x,y,w,h,'azure',c);return}if(k==='aws'){dvCen(x,y+h*.6,w,'aws',h*.65,500,'#172b3e');path('M'+x+' '+(y+h*.75)+'q'+w*.45+' '+h*.42+' '+w+' 0','#ff9900',2);return}if(k==='gcp'){out.push('<g transform="translate('+x+' '+y+') scale('+w/50+' '+h/40+')">');path('M8 30C-4 15 14 7 20 13 25-3 44 4 46 17','#ea4335',8);path('M7 30q-7-13 6-17','#fbbc05',8);path('M38 10q9 4 8 13','#4285f4',8);path('M7 30q4 5 12 5h20q12-4 7-12','#34a853',8);out.push('</g>');return}if(k==='wall'){for(let i=0;i<4;i++)for(let j=0;j<4;j++)rect(x+j*w/4+(i%2)*w/8,y+i*h/4,w/4-1,h/4-1,'#e43c27',.4);return}if(k==='brain'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M19 4Q8-3 5 10 0 13 4 22q-2 9 7 11l5 5 3-1ZM22 4Q32-3 35 10q6 3 2 12 2 9-7 11l-5 5-3-1Z',c,1.7,c);path('M12 7v8l-6 3m7-3 5 4m-9 7 6-3 3 6m10-22v8l6 3m-7-3-5 4m9 7-6-3-3 6','#fff',1.7);out.push('</g>');return}if(k==='folder'){path('M'+x+' '+(y+h*.18)+'h'+w*.4+'l'+w*.13+' '+h*.13+'h'+w*.45+'v'+h*.65+'H'+x+'Z','none',0,c);path('M'+x+' '+(y+h*.44)+'h'+w+'l-'+w*.12+' '+h*.48+'H'+x+'Z','none',0,'#1387dc');return}if(k==='pin'){out.push('<g transform="translate('+x+' '+y+') scale('+w/30+' '+h/40+')">');path('M15 1C-4 1-5 17 15 39 35 17 34 1 15 1Z','none',0,c);circle(15,12,5,'#fff');out.push('</g>');return}if(k==='scale'){path('M'+(x+w*.5)+' '+y+'v'+h+'M'+x+' '+(y+h*.23)+'h'+w+'M'+x+' '+(y+h*.25)+'l-'+0+' '+h*.4+'h'+w*.35+'l-'+w*.17+' -'+h*.4+'M'+(x+w*.83)+' '+(y+h*.25)+'l-'+w*.17+' '+h*.4+'h'+w*.34+'Z',c,2);return}gsI(k,x,y,w,h,c)}
function seFoot(x,y,w,txt,k){rect(x+4,y,w-8,34,seL,5);if(k){seI(k,x+12,y+1,34,31);roleOverride='footer';dvCen(x+53,y+21,w-65,txt,12.1,700,seD);roleOverride=null}else{roleOverride='footer';dvCen(x+8,y+21,w-16,txt,12.4,700,seD);roleOverride=null}}
function seBul(x,y,w,a,s=12.8,st=17){acBul(x,y,w,a,s,st)}

const dfB='#0578ce',dfD='#07539e',dfL='#e5f2fd';
function dfI(k,x,y,w,h,c=dfB){if(k==='shield'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/45+')">');path('M20 1L38 7v14Q35 35 20 44Q5 35 2 21V7Z','none',0,'#0683df');path('M20 1l18 6v14Q35 35 20 44Z','none',0,'#0064b5');out.push('</g>');return}if(k==='defender'){dfI('shield',x,y,w,h);circle(x+w*.5,y+h*.48,w*.16,'#fff');return}if(k==='cloudshield'){cloud(x,y,w*.82,h*.82,'#238edf');dfI('defender',x+w*.42,y+h*.24,w*.58,h*.74);return}if(k==='check'){path('M'+x+' '+(y+h*.45)+'l'+w*.33+' '+h*.35+' '+w*.67+' -'+h*.8,c,3);return}if(k==='risk'){dfI('defender',x,y,w,h);circle(x+w*.5,y+h*.48,w*.12,c);return}if(k==='storage'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');rect(1,5,38,30,'#def2f2',1,'#20b9b1',1);for(let i=0;i<3;i++){rect(4,7+i*10,32,8,i===1?'#3aaea8':'#90d8d5',1);circle(32,11+i*10,1.4,'#fff')}out.push('</g>');return}if(k==='list'){for(let i=0;i<3;i++){rect(x,y+i*h/3,w*.18,h*.16,c,1);rect(x+w*.32,y+i*h/3,w*.68,h*.12,c,1)}return}if(k==='warning'){gsI('warning',x,y,w,h,c);return}if(k==='info'){circle(x+w/2,y+h/2,w*.46,c);dvCen(x,y+h*.7,w,'!',h*.55,700,'#fff');return}if(k==='sign'){acI(k,x,y,w,h,c);return}if(k==='sql'){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');path('M2 8v25c0 7 36 7 36 0V8Z','none',0,c);out.push('<ellipse cx="20" cy="8" rx="18" ry="7" fill="#31bee6" stroke="white" stroke-width="1.3"/>');out.push('</g>');dvCen(x,y+h*.62,w,'SQL',h*.25,700,'#fff');return}if(k==='k8s'||k==='hex'){acI(k,x,y,w,h,c);return}if(k==='azure'||k==='aws'||k==='gcp'){seI(k,x,y,w,h,c);return}gsI(k,x,y,w,h,c)}
function dfP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfdfe',5,'#dceaf1',.9);rect(x,y,w,33,dfB,5);rect(x,y+20,w,13,dfB);circle(x+19,y+17,12,'#0661b4');sectionHeader=true;dvCen(x+6,y+23,26,String(n),16.5,700,'#fff');dvT(x+43,y+23,w-48,t,15.7,700,'#fff');sectionHeader=false}
function dfBul(x,y,w,a,s=12.3,st=17){let yy=y;for(let t of a){let l=Array.isArray(t)?t:[t];circle(x+3,yy-4,2,dfB);dvT(x+12,yy,w-12,l,s);yy+=st+(l.length-1)*s*1.12}}
function dfBox(x,y,w,h,k,label){rect(x,y,w,h,'#f7fbff',6,'#d7e8f1',1);dfI(k,x+w/2-16,y+9,32,32);dvCen(x+4,y+h-18,w-8,label,11.3,700)}

const loB='#087be1',loD='#0643a2';
function loI(k,x,y,w,h,c=loB){if(k==='hci'){trace([20,140,76,96],c,'color',x,y,w,h);return}if(k==='monitorvm'){trace([25,355,51,41],c,'color',x,y,w,h);return}if(k==='localservices'){trace([333,391,69,54],c,'color',x,y,w,h);trace([333,391,69,54],'#843bd4','color',x,y,w,h);return}if(k==='checklist'){trace([663,548,44,73],c,'color',x,y,w,h);return}if(k==='node'){trace([1024,616,44,20],c,'color',x,y,w,h);return}if(k==='networklocal'){trace([1302,404,51,40],c,'color',x,y,w,h);return}if(k==='everywhere'){trace([1512,20,35,39],c,'color',x,y,w,h);return}if(k==='windows'){out.push('<g transform="translate('+x+' '+y+') scale('+w/62+' '+h/60+')">');path('M2 8L28 3v26H2ZM32 2L60 0v29H32ZM2 33h26v25L2 53ZM32 33h28v27l-28-2Z','none',0,c);out.push('</g>');return}if(k==='offline'){gsI('globe',x,y,w,h,c);path('M'+(x+w*.13)+' '+(y+h*.93)+'L'+(x+w*.96)+' '+(y+h*.15),'#ed2635',4);return}if(k==='update'){out.push('<g transform="translate('+x+' '+y+') scale('+w/60+' '+h/60+')">');path('M48 17A24 24 0 0 0 7 32M12 43a24 24 0 0 0 41-16',c,5);path('M48 2v17H31M12 58V41h16',c,5);out.push('</g>');return}if(k==='coin'){circle(x+w*.5,y+h*.5,w*.48,c);dvCen(x,y+h*.68,w,'$',h*.6,700,'#fff');return}if(k==='warnred'){path('M'+(x+w*.5)+' '+y+'L'+(x+w)+' '+(y+h)+'H'+x+'Z','none',0,'#ed2825');dvCen(x,y+h*.87,w,'!',h*.75,700,'#fff');return}if(k==='arc'||k==='k8s'){acI(k,x,y,w,h,c);return}dfI(k,x,y,w,h,c)}
function loP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfdff',6,'#b6dfef',1);circle(x+22,y+18,14,loB);sectionHeader=true;dvCen(x+8,y+24,28,String(n),17,700,'#fff');dvT(x+50,y+21,w-54,t,16.3,700,loD);sectionHeader=false}
function loFoot(x,y,w,t){rect(x+6,y,w-12,29,'#e0effa',7);roleOverride='footer';dvCen(x+11,y+19,w-22,t,12.8,700,loD);roleOverride=null}
function loBul(x,y,w,a,s=12.6,st=16.6){acBul(x,y,w,a,s,st)}

const stB='#0878ce',stD='#063a88';
function stP(x,y,w,h,n,t,sub){sec=n;rect(x,y,w,h,'#fbfdff',5,'#d6e8ef',1);rect(x,y,w,31,stB,4);rect(x,y+17,w,14,stB);rect(x+7,y+4,31,23,'#fff',11);sectionHeader=true;dvCen(x+7,y+21,31,String(n),17,700,stD);dvT(x+46,y+22,w-51,t,16,700,'#fff');sectionHeader=false;roleOverride='subtitle';dvCen(x+8,y+51,w-16,sub,13.4,700,stD);roleOverride=null}
function stI(k,x,y,w,h,c=stB){const t={rack:[307,154,77,119],building:[13,157,78,122],rp:[17,379,73,85],market:[307,383,72,86],offline:[631,389,84,68],identity:[962,383,70,86],chartup:[1520,378,63,78],clipboard:[1507,139,66,76],shieldlock:[1202,575,62,71],monitor:[1517,578,70,67],cost:[20,780,61,71],warning:[545,762,65,63],binocular:[1204,763,53,42],memory:[1299,767,87,70],server:[697,631,70,43]};if(t[k]){trace(t[k],c,k==='warning'?'color':'color',x,y,w,h);return}loI(k,x,y,w,h,c)}
function stBul(x,y,w,a,s=12.7,step=17){acBul(x,y,w,a,s,step)}

const edB='#077ad6',edD='#054798',edL='#e5f3fc';
function edP(x,y,w,h,n,t,sub){sec=n;rect(x,y,w,h,'#fbfeff',6,'#c0e3ee',1);circle(x+23,y+18,16,edB);sectionHeader=true;dvCen(x+7,y+24,32,String(n),18,700,'#fff');dvT(x+52,y+21,w-57,t,16.6,700,edD);sectionHeader=false;if(sub){roleOverride='subtitle';dvT(x+52,y+38,w-57,sub,12.9,400);roleOverride=null}}
function edFoot(x,y,w,t){rect(x+6,y,w-12,28,edL,5);roleOverride='footer';dvCen(x+11,y+18,w-22,t,12.2,700,edD);roleOverride=null}
function edI(k,x,y,w,h,c=edB){const t={thermo:[360,138,20,40],shield:[355,187,31,35],plug:[357,233,24,34],rack:[346,280,49,30],transfer:[681,146,34,34],speed:[677,196,40,26],edgecloud:[981,145,78,67],vm:[1306,142,57,50],blob:[682,385,39,37],folder:[687,429,36,31],lock:[1303,396,47,60],shop:[17,623,53,52],checklist:[335,607,52,68],chart:[1306,610,44,45],coins:[22,781,48,48],warning:[344,781,51,49],bulb:[984,782,49,54],brain:[1301,781,51,49]};if(t[k]){trace(t[k],c,'color',x,y,w,h);return}
if(k==='appliance'){out.push('<g transform="translate('+x+' '+y+') scale('+w/170+' '+h/78+')"><defs><linearGradient id="edgeMetal" x2="0" y2="1"><stop stop-color="#f4f5f5"/><stop offset=".28" stop-color="#c4c7c9"/><stop offset="1" stop-color="#a0a5a7"/></linearGradient></defs>');path('M2 16L20 3 167 8 169 60 22 75 2 61Z','#8b9499',1,'#67767c');path('M20 3l147 5-17 12L3 16Z','#c6cbcc',.8,'#bfc5c7');path('M22 21l146-7v47L22 75Z','#666f76',1,'url(#edgeMetal)');for(let yy=26;yy<69;yy+=3.3)for(let xx=26;xx<161;xx+=4){if(xx>61&&xx<135&&yy>36&&yy<58)continue;circle(xx,yy-(xx-26)*.075,.65,'#58636a')}path('M3 18l14 7v41L3 60Z','#242e35',.9,'#39484e');rect(7,27,6,32,'#151f23',2,'#b5c3c9',1);rect(158,24,6,29,'#1b2327',1);for(let i=0;i<4;i++)rect(65+i%2*9,38+Math.floor(i/2)*9,8,8,['#0079c9','#0878bb','#168ac9','#026caa'][i],0);out.push('<text x="86" y="46" font-family="Liberation Sans" font-weight="700" font-size="11" fill="#25303a">Microsoft</text><text x="86" y="57" font-family="Liberation Sans" font-weight="700" font-size="11" fill="#25303a">Azure</text></g>');return}
if(k==='gpu'){out.push('<g transform="translate('+x+' '+y+') scale('+w/140+' '+h/132+')"><defs><linearGradient id="gpuMetal" x2="1" y2="1"><stop stop-color="#666a6e"/><stop offset=".4" stop-color="#24272a"/><stop offset="1" stop-color="#101417"/></linearGradient></defs>');path('M9 34L130 1l8 8v93l-121 24-10-12Z','#262b2f',1.4,'url(#gpuMetal)');path('M17 37L137 9v90L17 125Z','#81868a',.7,'#252a2d');path('M9 34l8 3v88l-8-9Z','#dedfe0',1,'#90979a');for(let i=0;i<10;i++)rect(9,42+i*6,7,3,'#192024',.5);path('M24 46l104-29v74L24 119Z','#444c50',1,'#181e22');path('M66 48q18-24 40-17-4 21-30 32-21 10-28-1 8-18 26-24 12-4 16 5-6 10-17 13-7 1-9-4','#76b900',3);out.push('<text x="43" y="79" transform="rotate(-16 43 79)" fill="#fff" font-family="Liberation Sans" font-size="16" font-weight="700">NVIDIA</text>');path('M27 119l90-20','#daa622',2.6);out.push('</g>');return}
if(k==='node'){trace([1010,398,57,32],c,'color',x,y,w,h);return}if(k==='sensor'){trace([666,604,28,87],c,'color',x,y,w,h);return}loI(k,x,y,w,h,c)}
function edBul(x,y,w,a,s=12.6,step=17){acBul(x,y,w,a,s,step)}

const opB='#067bd9',opD='#0752a5';
function opP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfdff',5,'#d7e9f1',.8);rect(x,y,w,30,opB,4);rect(x,y+17,w,13,opB);circle(x+18,y+16,13,'#1188e3');sectionHeader=true;dvCen(x+4,y+22,28,String(n),17,700,'#fff');dvT(x+36,y+22,w-42,t,15.7,700,'#fff');sectionHeader=false}
function opI(k,x,y,w,h,c=opB){let t={tower:[849,17,53,54],aosm:[17,146,80,90],design:[669,137,56,84],code:[991,141,54,77],cube:[1326,139,56,67],fiveg:[16,361,75,54],cycle:[345,365,55,63],layers:[660,366,59,67],arm:[977,366,73,75],user:[1299,366,56,68],binocular:[1093,758,50,44],branch:[827,751,45,45],bulb:[1342,745,41,44],catalog:[39,574,33,35]};if(t[k]){trace(t[k],c,'color',x,y,w,h);return}if(k==='ok'){circle(x+w/2,y+h/2,w*.47,'#38a854');path('M'+(x+w*.25)+' '+(y+h*.48)+'l'+w*.17+' '+h*.17+' '+w*.35+' -'+h*.37,'#fff',2.6);return}loI(k,x,y,w,h,c)}
function opBul(x,y,w,a,s=12.7,step=17,c=opB){let yy=y;for(let t of a){let l=Array.isArray(t)?t:[t];path('M'+x+' '+(yy-8)+'l6 4-6 4Z','none',0,c);dvT(x+16,yy,w-16,l,s);yy+=step+(l.length-1)*s*1.1}}

const nxB='#0079d0',nxD='#083168';
function nxP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fbfdff',3,'#cce6f0',.9);rect(x,y,w,25,nxB,2);sectionHeader=true;dvT(x+9,y+19,w-15,String(n)+'. '+t,15.9,700,'#fff');sectionHeader=false}
function nxI(k,x,y,w,h,c=nxB){let t={tower:[20,122,62,77],tower2:[1260,5,48,62],ran:[337,141,22,24],phone:[338,171,21,21],mec:[336,198,23,23],slicing:[337,227,22,21],clock:[336,253,23,24],pin:[336,281,22,24],hardware:[648,120,59,52],datacenter:[838,112,39,76],rack:[1293,148,74,37],cpu:[27,391,24,25],network:[23,470,29,23],people:[637,394,56,51],monitor:[946,392,67,61],gear:[1284,390,54,55],shield:[1265,563,50,64],coins:[280,786,40,49],warning:[541,780,42,42],binocular:[1091,779,54,42],bulb:[1372,766,54,58]};if(k==='hci'){out.push('<g transform="translate('+x+' '+y+') scale('+w/60+' '+h/55+')">');for(let i=0;i<2;i++){let y=i*20;path('M3 '+(y+12)+'l13-10h39L59 '+(y+15)+' 44 '+(y+25)+'H3Z','#bce5fc',1,'#167dce');path('M3 '+(y+12)+'h41v16H3Z','none',0,'#0967ba');path('M44 '+(y+12)+'l15-9v17l-15 9Z','none',0,'#0f55a9')}out.push('</g>');return}if(k==='baremetal'||k==='hardware'){out.push('<g transform="translate('+x+' '+y+') scale('+w/70+' '+h/47+')">');path('M4 13L13 2h45l8 11v31H4Z','#233e56',1,'#0860a8');for(let i=0;i<2;i++){rect(5,15+i*14,60,13,'#18344b',1,'#0f2440',.7);for(let j=0;j<6;j++)rect(9+j*8,19+i*14,4,4,j>3?'#dfc34c':'#7bceef',.6)}out.push('</g>');return}if(t[k]){trace(t[k],c,'color',x,y,w,h);return}loI(k,x,y,w,h,c)}
function nxBul(x,y,w,a,s=12.6,step=17){let yy=y;for(let a1 of a){let l=Array.isArray(a1)?a1:[a1];circle(x+3,yy-4,2.1,nxB);dvT(x+15,yy,w-15,l,s);yy+=step+(l.length-1)*s*1.12}}
function nxFoot(x,y,w,t){rect(x+5,y,w-10,25,'#e1f0fc',4);roleOverride='footer';dvCen(x+9,y+17,w-18,t,12.4,700,nxD);roleOverride=null}






const spB='#087cce',spD='#073779',spL='#e5f3fc';
function spP(x,y,w,h,n,t){sec=n;rect(x,y,w,h,'#fcfeff',5,'#d2e5ef',.8);rect(x,y,w,39,spL,5);circle(x+23,y+22,16,spB);sectionHeader=true;dvCen(x+8,y+28,30,String(n),18,700,'#fff');dvT(x+57,y+27,w-62,t,17.1,700,spD);sectionHeader=false}
function spList(x,y,w,a,s=12.7,step=19){let yy=y;for(let l of a){l=Array.isArray(l)?l:[l];circle(x+3,yy-4,2.1,spD);dvT(x+13,yy,w-13,l,s);yy+=step+(l.length-1)*s*1.06}}
function spFoot(x,y,w,t){roleOverride='footer';dvCen(x+5,y,w-10,t,13.2,500,spD);roleOverride=null}
function spI(k,x,y,w,h,c=spB){let t={monitor:[673,150,54,52],cert:[348,340,53,61],group:[978,338,67,47],conn:[1291,339,64,58],bars:[29,535,46,51],gear:[693,635,25,26],hub:[1180,515,20,20],mon:[1180,541,20,20],logs:[1180,570,20,20],other:[1180,600,20,20],shield:[25,729,49,55],cost:[343,739,54,59],alt:[644,727,57,61],warn:[972,738,58,53],brain:[1534,685,37,34],dollar:[1297,744,27,37]};if(['hub','mon','logs','other'].includes(k)){out.push('<g transform="translate('+x+' '+y+') scale('+w/40+' '+h/40+')">');if(k==='hub'){for(let [a,b] of [[8,6],[32,6],[4,30],[20,35],[35,28]]){path('M20 20L'+a+' '+b,c,2.5);circle(a,b,4,c)}circle(20,20,6,c);rect(30,1,9,9,'#0788d6',1)}else if(k==='mon'){circle(20,20,17,'#fff',c,3);path('M8 22a12 12 0 0 1 24-1M20 20l9-8',c,2.5);circle(20,20,3,c);rect(7,26,26,7,c,2)}else if(k==='logs'){circle(26,15,13,c);for(let [a,b] of [[2,22],[10,15],[18,9]]){rect(a,b,5,35-b,c,1);rect(a,36,5,3,c,1)}path('M18 16l7 5 8-9','#fff',1.6)}else{for(let [a,b] of [[20,5],[34,13],[31,34],[8,34],[5,13]]){path('M20 20L'+a+' '+b,c,2);circle(a,b,4.8,c)}circle(20,20,6,c)}out.push('</g>');return}if(k==='chip'){out.push('<g transform="translate('+x+' '+y+') scale('+w/56+' '+h/56+')">');rect(9,9,38,38,'#e8f6ff',2,spB,3);rect(15,15,26,26,spB,1);for(let i=0;i<5;i++){let a=13+i*8;path('M'+a+' 2v7m0 38v7M2 '+a+'h7m38 0h7',spB,2.6)}out.push('</g>');return}if(k==='cube'){aIcon(x,y,w,h,'cube',spB);return}if(k==='cloud'){cloud(x,y,w,h,'#078ee4');return}if(k==='lock'){rect(x+3,y+h*.39,w-6,h*.6,spB,4);out.push('<path d="M'+(x+w*.22)+' '+(y+h*.42)+'V'+(y+h*.23)+'a'+(w*.28)+' '+(h*.22)+' 0 0 1 '+w*.56+' 0v'+h*.19+'" fill="none" stroke="'+spB+'" stroke-width="5"/>');circle(x+w/2,y+h*.61,w*.1,'#fff');rect(x+w*.46,y+h*.63,w*.08,h*.18,'#fff',1);return}if(k==='update'){out.push('<g transform="translate('+x+' '+y+') scale('+w/56+' '+h/56+')">');path('M5 26a24 24 0 0 1 43-13M51 30a24 24 0 0 1-43 13',spB,6);path('M40 16l13 5V7ZM16 40 3 35v14Z','none',0,spB);out.push('</g>');return}if(k==='shield'){path('M'+(x+w/2)+' '+y+'L'+(x+w)+' '+(y+h*.13)+'V'+(y+h*.5)+'Q'+(x+w*.9)+' '+(y+h*.78)+' '+(x+w/2)+' '+(y+h)+'Q'+(x+w*.1)+' '+(y+h*.78)+' '+x+' '+(y+h*.5)+'V'+(y+h*.13)+'Z','none',0,spB);path('M'+(x+w*.28)+' '+(y+h*.48)+'l'+w*.14+' '+h*.14+' '+w*.31+' -'+h*.3,'#fff',w*.09);return}if(t[k]){trace(t[k],c,'color',x,y,w,h);return}aIcon(x,y,w,h,k,c)}
rect(0,0,1600,900,'#f8fcff',0);azure(25,12,58,57);dvT(96,37,250,['Microsoft','Azure'],29,500,spD);dvCen(350,38,890,'Azure Sphere – 20 Key Things to Know',39,700,spD);dvCen(350,69,890,'Secured MCUs. Built-in security. Cloud-scale protection. For a more secure IoT world.',20,400,spD);dvT(1396,28,136,['Secure devices.','Confidently connected.','A safer tomorrow.'],13.1,700,spD);spI('shield',1535,17,41,48);
let spRows=[
[[12,312,'What is Azure Sphere?'],[332,308,'Secured MCUs'],[647,308,'Azure Sphere OS'],[963,308,'Azure Sphere Security Service'],[1279,309,'Hardware Root of Trust']],
[[12,313,'Application Isolation'],[332,307,'Certificates'],[647,313,'Over-the-Air (OTA) Updates'],[968,304,'Device Groups'],[1279,309,'Cloud Connectivity']],
[[12,312,'Monitoring and Diagnostics'],[332,305,'Device Lifecycle'],[645,286,'Implementation Walkthrough'],[939,336,'Architecture Diagram – Device to Cloud'],[1283,305,'Architecture Diagram – Inside the Device']],
[[12,310,'Security Benefits'],[329,298,'Cost Considerations'],[634,321,'Alternatives'],[963,308,'Limitations'],[1278,310,'Exam Memory Hook']]
];for(let [r,arr] of spRows.entries())for(let [i,[x,w,t]] of arr.entries())spP(x,[90,278,470,674][r],w,[180,184,195,184][r],r*5+i+1,t);
sec=1;spI('chip',43,144,53,55);dvT(109,147,202,['Azure Sphere is a secured MCU','platform (hardware, OS, and cloud','security service) to build highly','secure, connected IoT devices.'],13.3);dvCen(17,230,302,'Hardware + OS + Security Service',15.4,700,spD);spFoot(17,256,302,'A complete, integrated security solution.');
let spBlocks=[
[2,332,'chip',356,144,54,55,423,145,210,[['Purpose-built, security-focused','microcontroller units (MCUs)'],'Built-in security from silicon to cloud','Examples: MediaTek MT3620, MT3621',['Includes hardware root of trust','and secure peripherals']],'Secure by design.'],
[3,647,'monitor',673,150,54,52,748,145,198,[['Hardened, Linux-based OS','optimized for MCUs'],['Built-in security, networking,','and update capabilities'],'Minimal attack surface','Supports application isolation'],'A secure OS for a more secure world.'],
[4,963,'cloud',981,147,70,51,1068,145,194,[['Cloud-based service that keeps','devices secure'],['Manages device certificates,','updates, and device health'],'Detects emerging threats','Integrates with Azure services'],'Continuous protection, at scale.'],
[5,1279,'lock',1306,143,43,58,1373,145,208,['Immutable, built-in security in silicon','Verifies boot components and OS','Stores cryptographic keys securely',['Helps prevent tampering and','unauthorized code']],'Trust starts in hardware.'],
[6,12,'cube',25,334,50,60,91,336,227,['Multiple isolated application containers','Each app runs with limited privileges','Reduces impact of vulnerabilities','Built on a secure, container-based model'],'Contain threats. Keep devices safe.'],
[7,332,'cert',348,340,53,61,414,336,220,['Each device has a unique X.509 certificate',['Used for device authentication and','secure communication'],['Managed through the Azure Sphere','Security Service'],'Supports automatic renewal'],'Identity you can trust.'],
[8,647,'update',663,334,55,60,732,336,220,[['Automatic, secure OS and application','updates'],['Delivered and managed by the','Security Service'],'Helps protect against new threats','Described in the SLAs for long-term support'],'Always up to date. Always protected.'],
[9,968,'group',978,338,67,47,1055,336,206,['Organize devices into logical groups','Target and manage updates by group','Simplify large-scale deployments','Useful for staged rollouts and testing'],'Manage at scale.'],
[10,1279,'conn',1291,339,64,58,1364,336,217,[['Secure, authenticated connection to','Azure Sphere Security Service'],'Uses TLS with device certificates',['Integrates with Azure IoT Hub and','other Azure services'],'Supports outbound connections (no inbound)'],'Securely connected to the cloud.'],
[11,12,'bars',29,535,46,51,92,528,225,['Collects device health and security data',['View device status, update deployment,','and diagnostics'],['Integrates with Azure Monitor and','Log Analytics'],'Helps detect and respond to issues'],'Visibility for a healthier fleet.'],
[12,332,'update',343,536,51,53,407,530,221,['Provision devices with unique certificates','Manage, update, monitor, and retire',['Supported for the long term','(up to 10 years or more)'],['Helps maintain a secure and trustworthy','lifecycle']],'Secure from day one to end of life.'],
[16,12,'shield',25,729,49,55,87,733,227,['End-to-end security (device to cloud)','Hardened OS and hardware root of trust','Automatic updates and threat response','Application isolation and least privilege','Designed to reduce device compromise'],'Built for a more secure IoT.'],
[17,329,'cost',343,739,54,59,405,733,216,['No additional cost for the Security Service','Pay for hardware (e.g., MT3620/MT3621)','Development tools (Visual Studio) are free',['Standard Azure costs apply for integrated','services (e.g., IoT Hub, Monitor, storage)']],'Security without extra platform fees.'],
[18,634,'alt',644,727,57,61,709,732,236,[['Traditional MCUs (e.g., ARM Cortex-M','without Azure Sphere)'],['Other secure IoT platforms (e.g., AWS IoT,','Google Cloud IoT, embedded Linux with custom security)'],'Use Azure IoT Hub with third-party devices','Choose based on security needs, ecosystem, and R&D effort'],['Azure Sphere is the simplest, most integrated','option for MCU security.']],
[19,963,'warn',972,738,58,53,1041,733,224,['Limited hardware options (specific MCUs)',['Not suitable for high-performance or','feature-rich devices'],'Requires cloud connectivity for full value',['Designed for IoT devices, not general-purpose','computing'],'Less flexibility than general-purpose Linux'],'Know the trade-offs.']
];for(let [n,x,k,ix,iy,iw,ih,tx,ty,tw,a,f] of spBlocks){sec=n;spI(k,ix,iy,iw,ih);spList(tx,ty,tw,a,12.8,n===18?15.5:n===19?16.6:18.2);let y=n<6?257:n<11?448:n<16?651:845;if(n===18)y=831;spFoot(x,y,n===17?298:n===18?321:309,f)}
sec=13;for(let [i,t] of ['Get hardware (e.g., MT3620 dev kit)','Set up Azure Sphere in Visual Studio','Create and deploy an application','Register the device with the Security Service','Monitor, update, and manage'].entries()){let y=529+i*23.5;circle(687,y-5,10,spB);dvCen(677,y,20,String(i+1),13.1,700,'#fff');dvT(708,y,216,t,12.6)}spI('gear',693,635,25,26);dvT(726,652,190,'Build. Deploy. Secure. Repeat.',13.2,500,spD);
sec=14;spI('chip',947,544,35,37);dvT(945,596,99,['Azure Sphere','Device','(Secured MCU + OS)'],11.6,700,spD);dvCen(986,553,100,'TLS (with device certificate)',10.1,500);ar(988,563,1085,563,spB);spI('cloud',1088,542,59,39);dvCen(1072,597,93,['Azure Sphere','Security Service'],11.7,700,spD);path('M1152 563h14v-40h11m-11 29h11m-11 29h11m-11-18v48h11',spB,1.3);for(let [i,k,t] of [[0,'hub','Azure IoT Hub'],[1,'mon','Azure Monitor'],[2,'logs','Log Analytics'],[3,'other','Other Azure services']]){let y=515+i*29;spI(k,1180,y,20,20);dvT(1205,y+14,65,t,11.1)}spFoot(944,653,328,'Simple. Secure. Scalable.');
sec=15;for(let [i,t] of [[0,'Your App 1'],[1,'Your App 2'],[2,'Your App N']]){let x=1294+i*97;rect(x,518,91,40,'#d4f0fc',3,'#4babdc',1);dvCen(x+2,535,87,[t,'(Isolated)'],12,700)}rect(1294,562,286,31,'#2f9de7',4);dvCen(1298,582,278,'Azure Sphere OS (Linux-based)',13.4,500,'#fff');rect(1294,597,286,32,'#075caf',4);dvCen(1298,618,278,'Secured MCU (Hardware Root of Trust)',13.4,700,'#fff');spFoot(1288,653,290,'Isolation. Security. By design.');
sec=20;spI('brain',1534,685,37,34);spI('dollar',1297,744,27,37);for(let [i,l,t] of [[0,'S','Secured MCUs'],[1,'P','Protected by a hardened OS'],[2,'H','Helped by a cloud Security Service'],[3,'E','Enabled with a hardware root of trust'],[4,'R','Regular OTA updates keep devices safe'],[5,'E','Excellent for secure, connected IoT']]){let y=732+i*17.5;dvCen(1336,y,18,l,15,700,spD);dvT(1364,y,168,t,11.9)}dvCen(1530,751,52,['Think','SPHERE','for a safer','IoT future!'],11.7,500,spD);spFoot(1285,846,295,'SPHERE = Secure IoT, end to end.');
sec=0;azure(26,864,30,29);dvT(69,884,215,'Microsoft Azure',16.1,500,spD);dvCen(480,884,620,'Azure Sphere  |  Secure devices. Real-world impact.',14.5,500,spD);dvT(1368,884,220,'Learn more at: aka.ms/AzureSphere',13.7,500,spD);aSave();
