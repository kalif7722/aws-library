// Isolate actual original icon contours at 2x reference scale; preserve source geometry.
export function traceIcon(raw,W,H,[x,y,w,h],fg,bg,white=false){
 const S=2,L=Math.round(x*S),T=Math.round(y*S),pw=Math.round(w*S),ph=Math.round(h*S);
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const on=new Uint8Array(pw*ph);
 for(let yy=1;yy<ph-1;yy++)for(let xx=1;xx<pw-1;xx++){let i=((T+yy)*W+L+xx)*3;let p=[raw[i],raw[i+1],raw[i+2]];if(white?Math.min(...p)>(typeof white==="number"?white:185):dist(p,bg)>52&&dist(p,fg)<dist(p,bg)*1.2)on[yy*pw+xx]=1;}
 const edges=new Map(),add=(x1,y1,x2,y2)=>{let k=x1+','+y1;if(!edges.has(k))edges.set(k,[]);edges.get(k).push([x2,y2]);};
 const isOn=(xx,yy)=>xx>=0&&yy>=0&&xx<pw&&yy<ph&&on[yy*pw+xx];
 for(let yy=0;yy<ph;yy++)for(let xx=0;xx<pw;xx++)if(isOn(xx,yy)){
 if(!isOn(xx,yy-1))add(xx,yy,xx+1,yy);
 if(!isOn(xx+1,yy))add(xx+1,yy,xx+1,yy+1);
 if(!isOn(xx,yy+1))add(xx+1,yy+1,xx,yy+1);
 if(!isOn(xx-1,yy))add(xx,yy+1,xx,yy);
 }
 function simplify(ps,e){if(ps.length<=2)return ps;let a=ps[0],b=ps.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy,mi=0,md=0;for(let i=1;i<ps.length-1;i++){let v=ps[i],t=den?Math.max(0,Math.min(1,((v[0]-a[0])*dx+(v[1]-a[1])*dy)/den)):0,d=Math.hypot(v[0]-a[0]-dx*t,v[1]-a[1]-dy*t);if(d>md){md=d;mi=i}}return md<=e?[a,b]:simplify(ps.slice(0,mi+1),e).slice(0,-1).concat(simplify(ps.slice(mi),e));}
 let paths=[];
 while(edges.size){let st=edges.keys().next().value.split(',').map(Number),ps=[st],cur=st,prev=null;
 for(let i=0;i<pw*ph*4;i++){let key=cur.join(','),list=edges.get(key);if(!list?.length)break;let j=0;
 if(list.length>1&&prev){let dx=cur[0]-prev[0],dy=cur[1]-prev[1],best=-Infinity;for(let n=0;n<list.length;n++){let q=list[n],vx=q[0]-cur[0],vy=q[1]-cur[1],score=(dx*vy-dy*vx)*3+dx*vx+dy*vy;if(score>best){best=score;j=n}}}
 let nxt=list.splice(j,1)[0];if(!list.length)edges.delete(key);ps.push(nxt);prev=cur;cur=nxt;if(cur[0]===st[0]&&cur[1]===st[1])break;}
 let area=Math.abs(ps.slice(1).reduce((s,v,i)=>s+ps[i][0]*v[1]-v[0]*ps[i][1],0))/2;if(area<4||ps.length<5)continue;
 let half=Math.floor(ps.length/2),q=simplify(ps.slice(0,half+1),1.0).slice(0,-1).concat(simplify(ps.slice(half),1.0).slice(0,-1));if(q.length<3)continue;
 let nodes=q.map(v=>[(L+v[0])/S,(T+v[1])/S]),d='',fmt=v=>v.map(z=>z.toFixed(2)).join(' ');
 for(let i=0;i<nodes.length;i++){let a=nodes[(i+nodes.length-1)%nodes.length],b=nodes[i],c=nodes[(i+1)%nodes.length],ab=Math.hypot(a[0]-b[0],a[1]-b[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]),t1=Math.min(.33,.8/ab),t2=Math.min(.33,.8/bc),q1=[b[0]+(a[0]-b[0])*t1,b[1]+(a[1]-b[1])*t1],q2=[b[0]+(c[0]-b[0])*t2,b[1]+(c[1]-b[1])*t2];d+=(i?' L':'M')+fmt(q1)+' Q'+fmt(b)+' '+fmt(q2)}
 paths.push(d+' Z');
 }
 return '<path d="'+paths.join(' ')+'" fill="#'+fg.map(n=>n.toString(16).padStart(2,'0')).join('')+'" fill-rule="evenodd"/>';
}

