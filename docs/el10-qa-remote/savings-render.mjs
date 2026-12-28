import fs from 'node:fs';
import {traceIcon} from './source-icon-trace.mjs';
const raw=fs.readFileSync(process.argv[2]);
let p='';let left=0,right=1600,localMax=Infinity;const navy='#0a2048',white='#ffffff',blue='#0874cc',green='#078d2c',purple='#6e2dc3',red='#de1f2b',orange='#f04d0a';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;');
const font='Liberation Sans';
function rect(x,y,w,h,c,r=0,stroke='none',sw=1){p+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';}
function tx(x,y,t,s=11,c=navy,w=500,a='start',f=font){const charWidth=q=>/[MW@%]/.test(q)?.9:/[ilI1.,'!|:;]/.test(q)?.3:/[mw]/.test(q)?.79:/[A-Z0-9]/.test(q)?.66:/[ -]/.test(q)?.32:.55;const est=[...String(t)].reduce((sum,q)=>sum+(f==='DejaVu Sans Mono'?.61:charWidth(q)),0)*s*(w>=700?1.04:1);const avail=Math.min(localMax,a==='middle'?2*Math.min(x-left-3,right-x-3):a==='end'?x-left-3:right-x-3);if(avail>0&&est>avail)s*=avail/est;p+='<text x="'+x+'" y="'+y+'" font-family="'+f+'" font-size="'+s.toFixed(2)+'" fill="'+c+'" font-weight="'+w+'" text-anchor="'+a+'">'+esc(t)+'</text>';}
function lines(x,y,ls,s=11,c=navy,w=500,a='start',lh=14){ls.forEach((t,i)=>tx(x,y+i*lh,t,s,c,w,a));}
function path(d,c=navy,w=1.6,f='none'){p+='<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';}
function circ(x,y,r,c,stroke='none',sw=1){p+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';}
function icon(b,fg,bg,wh=false){p+=traceIcon(raw,3200,1800,b,fg,bg,wh);}
function header(x,y,w,h,c,n,title,s=15){rect(x,y,w,h,c,6);rect(x,y+8,w,h-8,c);circ(x+18,y+h/2,11,white);tx(x+18,y+h/2+5,n,16,c,800,'middle');tx(x+43,y+h/2+5,title,s,white,750);}
function panel(x,y,w,h,c,n,title,s=15,bg='#f7fafc'){rect(x,y,w,h,bg,6,c,.9);header(x,y,w,31,c,n,title,s);}
function dot(x,y,c=navy,r=2.8){circ(x,y,r,c)}
function bul(x,y,ls,s=11,lh=14,c=navy){dot(x,y-4,c);lines(x+10,y,ls,s,navy,500,'start',lh);}
function check(x,y,c=green,r=7){circ(x,y,r,c);path('M'+(x-3.5)+' '+y+'l3 3 5 -6',white,1.5);}
function arrow(x1,y,x2,c=blue){path('M'+x1+' '+y+'H'+x2+'m-5 -5 5 5 -5 5',c,1.9);}
function callout(x,y,w,h,bg,ls,s=10.8){rect(x,y,w,h,bg,5);lines(x+w/2,y+(h-ls.length*13)/2+10,ls,s,navy,650,'middle',13);}

const B='#064cce', C='#0078d4', G='#008b48', P='#8115e9', O='#ec6600', R='#e50c50', pale='#f8fbff', border='#b1def6';
function panel2(x,y,w,h,c,n,t,s=14){left=x;right=x+w;localMax=Infinity;rect(x,y,w,h,pale,5,border,1);rect(x,y,w,22,c,5);rect(x,y+6,w,16,c);rect(x,y,33,22,c,8);tx(x+17,y+16,n+'.',15,white,700,'middle');tx(x+40,y+16,t,s,white,700);}
function ic(b,c,bg='#ffffff',wh=false){let hex=s=>s.slice(1).match(/../g).map(z=>parseInt(z,16));icon(b,hex(c),hex(bg),wh);}
function tile(x,y,w,h,ls,fg=B,sz=10.5){rect(x,y,w,h,'#fbfdff',5,border,.9);lines(x+w/2,y+h-ls.length*12-1,ls,sz,navy,600,'middle',12);}
function square(x,y,w,h,c,b){rect(x,y,w,h,c,5);const bx=b[0],by=b[1];let kind='cube';if(bx===16)kind='db';else if([282,338].includes(bx)&&by>245&&by<300)kind='chip';else if((bx===282&&by>300)||(bx===820&&by>310)||(bx===339)||(bx===216)||(bx===936))kind='brain';else if((bx===820&&by>280)||(bx===1407)||(bx===1090))kind='lambda';else if((bx===820&&by>250)||(bx===1014&&by<800))kind='fargate';else if((bx===899&&by<430)||(bx===225)||(bx===1088))kind='chart';else if((bx===899&&by>450)||(bx===900&&by<560)||(bx===159)||(bx===291)||(bx===1014&&by>800))kind='file';else if(bx===30)kind='org';else if(bx===95)kind='tower';else if(bx===735)kind='money';glyph(x+3,y+3,w-6,h-6,kind);}

function glyph(x,y,w,h,k){p+='<g transform="translate('+x+' '+y+') scale('+w/32+' '+h/32+')">';const q=(d,sw=1.6)=>path(d,'#ffffff',sw);if(k==='db'){p+='<ellipse cx="16" cy="7" rx="12" ry="4" stroke="white" stroke-width="1.8" fill="none"/>';q('M4 7v17c0 6 24 6 24 0V7M4 13c0 6 24 6 24 0M4 19c0 6 24 6 24 0');}
else if(k==='cube'){q('M16 3 28 9 28 23 16 29 4 23 4 9Z M4 9 16 15 28 9 M16 15V29 M10 6 22 12');}
else if(k==='chip'){q('M6 6H26V26H6ZM10 10h12v12H10Z');for(let i=8;i<=24;i+=4)q('M'+i+' 2v4 M'+i+' 26v4 M2 '+i+'h4 M26 '+i+'h4',1.3);}
else if(k==='lambda'){q('M4 4h9l11 22h5l-2 3h-8L8 7H4Z M11 15 4 26h7l3-5',2);}
else if(k==='brain'){q('M15 5c-3-5-8-2-8 2-5 0-6 5-3 8-3 3-1 7 3 8 0 5 5 7 8 3V5 M17 5c3-5 8-2 8 2 5 0 6 5 3 8 3 3 1 7-3 8 0 5-5 7-8 3V5 M8 10l3 3-3 3M8 20l3-2M24 10l-3 3 3 3M24 20l-3-2',1.5);}
else if(k==='fargate'){q('M16 3 26 9 26 23 16 29 6 23 6 9Z M16 9l6 4v6l-6 4-6-4v-6Z M1 12h5 M1 20h5 M26 12h5 M26 20h5 M12 1v5 M20 1v5 M12 26v5 M20 26v5');}
else if(k==='chart'){q('M3 28h26 M6 25V17h4v8 M14 25V11h4v14 M22 25V5h4v20 M3 13l8-6 6 3 10-8 M23 2h4v4',1.5);}
else if(k==='file'){q('M7 3h13l6 6v20H7Z M20 3v7h6 M11 13h11 M11 18h11 M11 23h8',1.7);}
else if(k==='org'){q('M16 11v6 M7 20v-3h18v3 M3 20h8v8H3Z M21 20h8v8h-8Z M12 3h8v8h-8Z');}
else if(k==='tower'){for(let i=0;i<8;i++){let a=i*Math.PI/4;circ(16+10*Math.cos(a),16+10*Math.sin(a),2,'#ffffff');}circ(16,16,3,'#ffffff');q('M16 5v22 M5 16h22',.8);}
else if(k==='money'){q('M8 3h16l-4 6c7 5 10 19-4 20C2 28 5 14 12 9Z');tx(16,23,',ls,s=11.2,lh=13,c=G,r=6){check(x,y-4,c,r);lines(x+12,y,Array.isArray(ls)?ls:[ls],s,navy,550,'start',lh)}
function ticks(x,y,arr,s=11,lh=16,c=G){let yy=y;for(const a of arr){tick(x,yy,a,s,13,c,5.5);yy+=(Array.isArray(a)?a.length-1:0)*13+lh;}}
function vert(x,y,y2,c=B){path('M'+x+' '+y+'V'+y2+'m-4 -6 4 6 4 -6',c,2.3)}
rect(0,0,1600,900,'#ffffff');
tx(64,40,'aws',55,'#101820',600,'middle');path('M19 51Q64 84 109 52M98 49L111 49L106 58','#ff9700',4);
tx(154,38,'AWS Savings Plans',42,'#071d55',800);
tx(154,65,'Lower your AWS costs with flexible, long-term pricing',18,navy,700);
lines(154,90,['Commit to a consistent amount of usage and get significant discounts','on compute services, with flexibility and no upfront instance commitment.'],14,navy,500,'start',19);
const tops=[[[662,12,51,43],['Reduce Costs','Up to 72% lower','than On-Demand']],[[796,12,43,43],['Flexible','Use across instance types,','sizes, AZs and Regions','(with Compute Plans)']],[[932,12,40,43],['Simple','One hourly commitment','across multiple services']],[[1056,12,43,43],['Predictable','Better cost planning','and forecasting']]];
left=628;right=1135;let xs=[628,750,884,1017],ws=[122,134,133,118];tops.forEach(([b,ls],i)=>{localMax=ws[i]-8;rect(xs[i],5,ws[i],117,'#eaf8ff',7,border,1);ic(b,B,'#eaf8ff');tx(xs[i]+ws[i]/2,65,ls[0],12,navy,700,'middle');lines(xs[i]+ws[i]/2,82,ls.slice(1),10.7,navy,550,'middle',13);});
left=1146;right=1467;localMax=Infinity;rect(1146,5,321,123,'#e6faec',6,'#75e0c0');tx(1306,18,'KEY BENEFITS',15,'#005f30',750,'middle');
ticks(1166,35,['Significant cost savings (up to 72%)','Flexible usage across instance types, families, Regions','No need to predict exact capacity','Works with EC2, Fargate, and Lambda (Compute Plans)','Automatic application to your usage','Combine with other cost optimization strategies','Simple to purchase, manage and track'],10.6,14.5,G);
left=1477;right=1600;p+='<g transform="rotate(-8 1535 65)">';rect(1487,9,105,113,'#ffe86b',2,'#e7ce4e');circ(1493,16,3,'#b8b8a3');circ(1585,16,3,'#b8b8a3');lines(1539,31,['Same','Workloads','Lower Costs','Bigger','Possibilities'],13,'#392c16',700,'middle',15);circ(1576,102,8,'none','#e83821',1.8);path('M1572 103q4 5 8 0','#e83821',1.3);circ(1573,99,1.1,'#e83821');circ(1579,99,1.1,'#e83821');p+='</g>';
// 1
panel2(1,134,264,228,C,1,'What is AWS Savings Plans?');
square(11,173,46,45,B,[16,177,36,37]);
localMax=195;lines(65,176,['AWS Savings Plans is a flexible pricing model','that provides lower prices on compute usage','in exchange for a commitment to a consistent','amount of usage (measured in $/hour) for','1 or 3 years, compared to On-Demand prices.'],10.4,navy,500,'start',13.8);
localMax=Infinity;ticks(31,253,['Flexible across instance types, sizes and OS',['Supports EC2, Fargate and Lambda','(Compute Plans)'],'No instance commitment required','Automatically applied to eligible usage','Available to all AWS customers'],11,19);
// 2
panel2(270,134,239,228,C,2,'Types of Savings Plans');
const types=[
[160,69,O,[282,171,34,34],'Compute Savings Plans',['Most flexible. Applies to any EC2 instance','family, size, OS, Region, plus Fargate','and Lambda.']],
[237,57,O,[282,247,34,34],'EC2 Instance Savings Plans',['Applies to any instance family and size','in a specific Region.']],
[300,55,G,[282,310,34,34],'SageMaker Savings Plans',['Applies to SageMaker compute usage','in a specific Region.']]];
for(const [y,hh,c,b,t,ls] of types){localMax=174;rect(276,y,227,hh,'#fbfdff',4,border,.7);square(280,y+9,40,40,c,b);tx(329,y+17,t,10.9,navy,700);lines(329,y+31,ls,10.1,navy,550,'start',13);}
// 3
panel2(513,134,290,228,P,3,'Service at a Glance');
const glance=[
[[551,166,28,30],['Commitment','$/hour for 1 or 3 years'],B],
[[646,165,28,29],['Payment Options','No upfront, Partial','upfront, All upfront'],B],
[[739,165,28,29],['Automatic','applied to eligible','usage'],B],
[[549,262,34,33],['Flexible','across instance types,','sizes, AZs, Regions','(Compute Plans)'],B],
[[642,261,35,32],['Works With','EC2, Fargate,','Lambda, SageMaker'],P],
[[738,261,34,32],['Track & Manage','AWS Cost Explorer,','Budgets, CUR'],C]];
glance.forEach(([b,ls,c],i)=>{localMax=86;const x=517+(i%3)*95,y=i<3?159:254;rect(x,y,93,91,'#fbfdff',5,'#cbd9f3',.8);ic(b,c,'#fbfdff');if(i===5)ic([740,265,30,27],'#03a99b','#fbfdff');tx(x+46.5,y+47,ls[0],11.1,navy,700,'middle');lines(x+46.5,y+60,ls.slice(1),9.7,navy,500,'middle',11.5);});
// 4
panel2(807,134,306,228,G,4,'How It Works (Flow)');
localMax=90;rect(811,164,95,186,'#f9fdff',5,border);lines(858,180,['Your Applications','(EC2, Fargate, Lambda,','SageMaker)'],10,navy,700,'middle',11.6);
const apps=[[O,[820,221,20,21],'Amazon EC2'],[O,[820,252,20,23],'AWS Fargate'],[O,[820,284,20,24],'AWS Lambda'],[G,[820,316,20,23],'Amazon','SageMaker']];
apps.forEach(([c,b,t,u],i)=>{localMax=53;square(818,219+i*32,26,26,c,b);lines(850,233+i*32,u?[t,u]:[t],9.7,navy,600,'start',10.5);});
localMax=74;arrow(906,245,917,B);rect(921,188,78,90,P,8);circ(960,218,20,'none','#ffffff',1.5);glyph(947,205,26,26,'cube');lines(960,254,['AWS','Savings Plans'],12.2,white,700,'middle',15);lines(960,290,['Automatically','applies to eligible','usage based on','your commitment'],10.2,navy,600,'middle',12.5);
localMax=91;arrow(1000,245,1010,B);rect(1011,165,96,39,'#f9fdff',5,border);lines(1059,180,['Usage is matched','to your commitment'],10,navy,700,'middle',12);
rect(1011,205,96,145,'#f9fdff',5,border);
localMax=71;ticks(1023,228,['Instance type flexibility','Size flexibility',['Region flexibility','(Compute Plans)'],['No manual changes','required']],9.3,23,G);
//5
panel2(1117,134,230,228,O,5,'Eligibility & Coverage');
ticks(1137,177,[['EC2 instance usage',"(on-demand, RIs aren't required)"],'AWS Fargate (ECS/EKS)','AWS Lambda (Compute Plans only)','Amazon SageMaker (SageMaker Plans)','Applies to on-demand usage',['Across instance families, sizes and OS','(depending on plan type)'],['Global coverage (Compute Plans) or','single Region (EC2/SageMaker Plans)']],10.8,21.5,G);
//6
panel2(1351,134,244,228,C,6,'Key Components');
const comps=[[[1380,166,28,23],['Savings Plan','Commitment','$/hour']],[[1451,166,27,23],['Term','1 year or 3 years']],[[1533,166,24,23],['Payment Option','No / Partial / All upfront']],[[1376,253,32,29],['Eligible Usage','Automatically','matched']],[[1453,252,27,30],['Utilization','Measured in','$ value']],[[1535,252,22,29],['Unused Commitment','Not refunded']]];
comps.forEach(([b,ls],i)=>{localMax=72;let x=1355+(i%3)*79.5,y=i<3?160:247;rect(x,y,77,80,'#fbfdff',5,border,.7);ic(b,P,'#fbfdff');tx(x+38.5,y+43,ls[0],9.7,navy,750,'middle');lines(x+38.5,y+54,ls.slice(1),9.2,navy,550,'middle',11.2);});
// 7: console
panel2(1,367,312,247,C,7,'Purchase Options (Console)');
rect(12,394,289,16,'#eaf1f9',3);tx(19,405,'AWS Cost Management  ›  Savings Plans  ›  Purchase',10,navy,600);
function radio(x,y,labels,spacing){rect(x,y-12,278,24,'#f4f7fb',3,'#e7ecf1');let xx=x+12;labels.forEach((t,i)=>{circ(xx,y-1,4.8,white,i===0?B:'#a4b0c0',1.3);if(!i)circ(xx,y-1,2.5,B);tx(xx+11,y+3,t,10,navy,550);xx+=spacing[i]||85;});}
tx(20,425,'Choose a savings plan type',10.6,navy,700);radio(19,440,['Compute','EC2 Instance','SageMaker'],[82,101]);
tx(20,470,'Select a term',10.6,navy,700);radio(19,486,['1 year','3 years'],[82]);
tx(20,518,'Choose a payment option',10.6,navy,700);radio(19,533,['No upfront','Partial upfront','All upfront'],[89,100]);
tx(20,563,'Enter commitment amount (USD per hour)',10.6,navy,700);rect(19,570,278,22,'#f4f7fb',3,'#e1e5eb');tx(28,585,'$   10',11,navy,650);
rect(173,584,123,22,O,3);tx(234.5,599,'Review and Purchase',10.6,white,700,'middle');
//8
panel2(317,367,280,247,O,8,'Example Scenarios');
const scenarios=[[393,'#e6f6ff',B,[338,406,37,35],'Scenario 1 – Compute Plan',['Company runs mixed workloads','(EC2, Fargate, Lambda) globally.','Use Compute Savings Plans','for maximum flexibility.']],[469,'#fff3dc',R,[338,475,37,39],'Scenario 2 – EC2 Plan',['Steady EC2 usage in ap-south-1.','Use EC2 Instance Savings Plans','for higher savings in a specific','Region.']],[545,'#e4faef',G,[339,552,34,36],'Scenario 3 – SageMaker Plan',['Predictable ML training/inference','workloads. Use SageMaker Savings','Plans to reduce SageMaker costs.']]];
scenarios.forEach(([y,bg,c,b,t,ls])=>{rect(328,y,258,y===545?60:69,bg,5,border,.7);if(y===545)square(338,552,36,36,G,b);else ic(b,c,bg);tx(384,y+14,t,11.4,c,700);lines(384,y+27,ls,10.7,navy,550,'start',12.2);});
//9 chart
panel2(601,367,276,247,G,9,'Cost Savings Example');lines(726,413,['Relative Cost Comparison','(Example)'],11.4,navy,700,'middle',13);
for(let i=0;i<=6;i++){let y=581-i*23;path('M636 '+y+'h225','#d6e4ee',.65);tx(630,y+3,(i*20)+'%',9.2,navy,550,'end');}
path('M636 443V581H860','#164e9a',1.2);rect(656,466,29,115,'#ff7e16',2);rect(725,501,32,80,'#0089ed',2);rect(797,523,34,58,'#00a78d',2);
[['100%',670,461],['~70%',741,496],['~50%',814,518]].forEach(([t,x,y])=>tx(x,y,t,12,navy,700,'middle'));
lines(671,595,['On-Demand'],10,navy,600,'middle',12);lines(741,595,['1 Year','Savings Plan'],10,navy,600,'middle',12);lines(813,595,['3 Year','Savings Plan'],10,navy,600,'middle',12);
circ(827,440,40,'#fffedb','#f7da29',1.3);tx(827,421,'Save up to',10.5,'#d34c13',700,'middle');tx(827,441,'72%',21,'#d34c13',750,'middle');lines(827,454,['compared to','On-Demand'],10,'#d34c13',700,'middle',12);
//10
panel2(880,367,236,247,P,10,'Monitoring & Visibility');
const monitors=[[400,G,[899,400,27,29],'AWS Cost Explorer',['View Savings Plans utilization','See coverage and savings','Analyze usage and amortization']],[473,G,[899,473,27,28],'AWS Budgets',['Set alerts for utilization and unused','commitment']],[531,G,[900,533,26,28],'Cost & Usage Reports (CUR)',['Detailed line-item data']],[573,R,[900,575,26,27],'AWS Trusted Advisor',['Recommendations for cost optimization']]];
monitors.forEach(([y,c,b,t,ls])=>{square(898,y,29,30,c,b);tx(940,y+10,t,11.6,navy,700);ls.forEach((l,i)=>{if(l==='commitment')tx(949,y+42,l,10.2);else bul(942,y+26+i*16,[l],10.2,12);});});
//11
panel2(1119,367,231,247,C,11,'CLI / API Example');
rect(1123,390,223,222,'#071c42',4);
const code=[['# List your Savings Plans',1],['aws savingsplans describe-savings-plans \\',0],['  --region ap-south-1',0],['',0],['# View utilization',1],['aws savingsplans describe-savings-plans-',0],['  utilization --time-period Start=2025-09-01,',0],['  End=2025-09-30 --region ap-south-1',0],['',0],['# Purchase a Savings Plan (example)',1],['aws savingsplans create-savings-plan \\',0],['  --savings-plan-type compute \\',0],['  --commitment ("Amount":10,"Unit":"USD") \\',0],['  --term 3yr --payment-option AllUpfront',0],['  --region ap-south-1',0]];
code.forEach(([t,c],i)=>tx(1130,408+i*13.55,t,8.3,c?'#c9e66c':'#f4f8ff',500,'start','DejaVu Sans Mono'));
//12
panel2(1353,367,242,247,O,12,'Example: Lambda Usage (Compute Plan)',11.9);
square(1405,399,39,37,O,[1407,401,34,34]);lines(1452,414,['Your Lambda functions','(in multiple Regions)'],10.5,navy,550,'start',13);vert(1475,442,463);
rect(1383,467,184,45,P,6);lines(1475,484,['Compute Savings Plan','$10/hour commitment'],13,white,700,'middle',15);vert(1475,517,538);
rect(1383,543,184,61,'#e6faee',5,'#b1f1ce');check(1407,572,G,14);lines(1431,560,['Automatically applied to','Lambda on-demand usage','across all Regions'],10.8,navy,600,'start',15);
//13
panel2(1,618,399,130,C,13,'Integration with Other AWS Services');
const integr=[['AWS Organizations','(Multi-account)',R,[30,664,22,22]],['AWS Control Tower','',R,[95,662,24,23]],['AWS','Budgets',G,[159,662,24,24]],['AWS Cost','Explorer',G,[225,662,24,24]],['AWS Cost & Usage','Reports (CUR)',G,[291,662,25,24]],['AWS Trusted','Advisor',R,[357,662,24,24]]];
integr.forEach(([t,u,c,b],i)=>{localMax=59;let x=6+i*65.4;rect(x,645,63,82,'#fbfdff',4,border,.75);square(x+22,661,24,25,c,b);lines(x+31.5,700,u?[t,u]:[t],9.2,navy,650,'middle',12);});
//14
panel2(403,618,310,130,P,14,'Security & Governance');
ic([416,650,36,49],P,'#f8fbff');ticks(471,653,['Use IAM policies to control who can purchase/manage',['Integrate with AWS Organizations for centralized','management'],'Use Service Control Policies (SCPs) if required','Monitor usage and changes with AWS CloudTrail',"Follow your organization’s financial governance process"],10.1,16,G);
//15
panel2(716,618,239,130,C,15,'Pricing');square(734,645,26,29,G,[735,646,25,27]);
ticks(780,653,['Discounts up to 72% vs On-Demand',['Three payment options','(No, Partial, All upfront)'],'1 or 3 year term',['Pay only for what you commit','(USD per hour)'],'Unused commitment is not refunded','Check latest pricing on AWS Pricing page'],9.8,12.6,B);
//16
panel2(959,618,317,130,R,16,'Limitations');path('M991 653L1013 688Q1014 691 1010 691H974Q970 691 972 688Z',R,1,R);path('M993 664v12',white,3.3);circ(993,682,2,white);
ticks(1042,653,['Commitment is in $/hour, not specific capacity','Unused commitment is not refunded','Savings depend on consistent usage','Some services/usage (e.g., Spot, RIs) not covered','EC2 and SageMaker plans are Region-specific','Not available for all AWS services'],10.4,16.5,R);
//17
panel2(1280,618,315,130,G,17,'Best Practices');check(1317,659,G,15);
ticks(1361,653,['Use Compute Plans for maximum flexibility','Right-size workloads before purchasing','Analyze historical usage for commitment level','Combine with other strategies (RIs, Spot)','Monitor utilization regularly','Start with lower commitment and scale','Use AWS Budgets for alerts'],10.3,14.8,G);
//18
panel2(1,751,384,119,C,18,'Common Use Cases');
const uses=[[[31,785,24,26],B,['Steady-state','steady utilization','workloads']],[[106,784,22,25],O,['Containerized','applications','(ECS/EKS Fargate)']],[[162,784,23,25],B,['Serverless','workloads','(Lambda)']],[[216,784,22,25],G,['Machine learning','workloads','(SageMaker)']],[[278,787,28,19],B,['Multi-account','organizations']],[[342,783,25,27],B,['Global','workloads']]];
uses.forEach(([b,c,ls],i)=>{localMax=57;let x=6+i*63;rect(x,777,61,76,'#fbfdff',4,border,.7);if(i===3)square(217,785,21,22,G,b);else ic(b,c,'#fbfdff');lines(x+30.5,820,ls,9.6,navy,550,'middle',11.7);});
//19
panel2(389,751,283,119,C,19,'Real-World Business Value');
const value=[[[415,786,24,27],B,['Lower and','predictable cloud','costs']],[[483,785,28,30],P,['More budget','for innovation']],[[554,785,28,29],B,['Supports','business growth','at scale']],[[625,785,29,29],G,['Simple','management']]];
value.forEach(([b,c,ls],i)=>{localMax=64;let x=394+i*69;rect(x,777,67,83,'#fbfdff',3,border,.5);ic(b,c,'#fbfdff');if(i===0)ic([426,787,12,23],'#02a897','#fbfdff');lines(x+33.5,825,ls,10.1,navy,550,'middle',12);});
//20
panel2(675,751,230,119,R,20,'Troubleshooting & Tips');ic([679,784,29,34],navy,'#f8fbff');
ticks(726,786,['Check utilization in Cost Explorer','Ensure usage is eligible','Verify Region/plan type','Use CUR for detailed analysis','If low utilization, review commitment level','Open AWS Support case if needed'],9.7,15.2,G);
//21
panel2(909,751,231,119,C,21,'Related AWS Services');
const related=[['Amazon EC2',O,[941,778,20,21]],['AWS Fargate',O,[1014,778,20,21]],['AWS Lambda',O,[1090,778,20,21]],['Amazon SageMaker',G,[936,825,21,22]],['AWS Budgets',G,[1014,825,21,22]],['AWS Cost Explorer',G,[1088,825,21,22]]];
related.forEach(([t,c,b],i)=>{localMax=67;let x=913+i%3*74,y=i<3?774:822;rect(x,y,72,46,'#fbfdff',3,border,.7);square(x+26,y+3,21,22,c,b);tx(x+36,y+36,t,8.8,navy,600,'middle');});
//22
panel2(1143,751,222,119,R,22,'Exam Takeaways');
circ(1169,800,13,'#ffdf43','#f59d06',1.7);path('M1161 809l3 8h10l3-8M1164 820h10M1166 823h6M1169 780v-5M1151 795l-5-2M1186 795l5-2M1155 786l-4-4M1183 786l4-4','#f59d06',1.5);
ticks(1206,782,[['Three types: Compute, EC2 Instance,','SageMaker'],'1 or 3 year term, multiple payment options','Up to 72% savings','Flexible usage (Compute Plans)','Automatically applied to eligible usage','Non-refundable unused commitment','Region-specific for EC2/SageMaker plans'],9.1,11.6,G);
//23
panel2(1369,751,226,119,G,23,'Key Facts to Remember');
ic([1379,784,35,39],G,'#f8fbff');
ticks(1431,782,['Commit to a $/hour amount','Save up to 72%','Supports EC2, Fargate, Lambda','No instance commitment','3 plan types','Automatically applied','Monitor with Cost Explorer','Great for steady, predictable workloads'],9.3,11.6,G);
left=0;right=1600;localMax=Infinity;tx(30,889,'aws',24,'#101820',650,'middle');path('M10 893q20 12 42 0','#ff9800',2.3);tx(64,890,'|   Optimize Today. Innovate Tomorrow.',13,navy,600);tx(612,890,'AWS Savings Plans  |  Lower Costs  |  Greater Possibilities',14,navy,700);tx(1257,890,'aws.amazon.com/savingsplans  |',12.5,navy,600);ic([1452,877,34,19],'#009be7','#ffffff');
fs.writeFileSync(process.argv[3],'<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 1600 900">'+p+'</svg>');
,17,'#ffffff',700,'middle');}
p+='</g>';}

function tick(x,y,ls,s=11.2,lh=13,c=G,r=6){check(x,y-4,c,r);lines(x+12,y,Array.isArray(ls)?ls:[ls],s,navy,550,'start',lh)}
function ticks(x,y,arr,s=11,lh=16,c=G){let yy=y;for(const a of arr){tick(x,yy,a,s,13,c,5.5);yy+=(Array.isArray(a)?a.length-1:0)*13+lh;}}
function vert(x,y,y2,c=B){path('M'+x+' '+y+'V'+y2+'m-4 -6 4 6 4 -6',c,2.3)}
rect(0,0,1600,900,'#ffffff');
tx(64,40,'aws',55,'#101820',600,'middle');path('M19 51Q64 84 109 52M98 49L111 49L106 58','#ff9700',4);
tx(154,38,'AWS Savings Plans',42,'#071d55',800);
tx(154,65,'Lower your AWS costs with flexible, long-term pricing',19,navy,700);
lines(154,90,['Commit to a consistent amount of usage and get significant discounts','on compute services, with flexibility and no upfront instance commitment.'],14,navy,500,'start',19);
const tops=[[[662,12,51,43],['Reduce Costs','Up to 72% lower','than On-Demand']],[[796,12,43,43],['Flexible','Use across instance types,','sizes, AZs and Regions','(with Compute Plans)']],[[932,12,40,43],['Simple','One hourly commitment','across multiple services']],[[1056,12,43,43],['Predictable','Better cost planning','and forecasting']]];
let xs=[628,750,884,1017],ws=[122,134,133,118];tops.forEach(([b,ls],i)=>{rect(xs[i],5,ws[i],117,'#eaf8ff',7,border,1);ic(b,B,'#eaf8ff');tx(xs[i]+ws[i]/2,65,ls[0],12,navy,700,'middle');lines(xs[i]+ws[i]/2,82,ls.slice(1),10.7,navy,550,'middle',13);});
rect(1146,5,321,123,'#e6faec',6,'#75e0c0');tx(1306,18,'KEY BENEFITS',15,'#005f30',750,'middle');
ticks(1166,35,['Significant cost savings (up to 72%)','Flexible usage across instance types, families, Regions','No need to predict exact capacity','Works with EC2, Fargate, and Lambda (Compute Plans)','Automatic application to your usage','Combine with other cost optimization strategies','Simple to purchase, manage and track'],10.6,14.5,G);
p+='<g transform="rotate(-8 1535 65)">';rect(1487,9,105,113,'#ffe86b',2,'#e7ce4e');circ(1493,16,3,'#b8b8a3');circ(1585,16,3,'#b8b8a3');lines(1539,31,['Same','Workloads','Lower Costs','Bigger','Possibilities'],13,'#392c16',700,'middle',15);circ(1576,102,8,'none','#e83821',1.8);path('M1572 103q4 5 8 0','#e83821',1.3);circ(1573,99,1.1,'#e83821');circ(1579,99,1.1,'#e83821');p+='</g>';
// 1
panel2(1,134,264,228,C,1,'What is AWS Savings Plans?');
square(11,173,46,45,B,[16,177,36,37]);
lines(65,176,['AWS Savings Plans is a flexible pricing model','that provides lower prices on compute usage','in exchange for a commitment to a consistent','amount of usage (measured in $/hour) for','1 or 3 years, compared to On-Demand prices.'],10.4,navy,500,'start',13.8);
ticks(31,253,['Flexible across instance types, sizes and OS',['Supports EC2, Fargate and Lambda','(Compute Plans)'],'No instance commitment required','Automatically applied to eligible usage','Available to all AWS customers'],11,19);
// 2
panel2(270,134,239,228,C,2,'Types of Savings Plans');
const types=[
[160,69,O,[282,171,34,34],'Compute Savings Plans',['Most flexible. Applies to any EC2 instance','family, size, OS, Region, plus Fargate','and Lambda.']],
[237,57,O,[282,247,34,34],'EC2 Instance Savings Plans',['Applies to any instance family and size','in a specific Region.']],
[300,55,G,[282,310,34,34],'SageMaker Savings Plans',['Applies to SageMaker compute usage','in a specific Region.']]];
for(const [y,hh,c,b,t,ls] of types){rect(276,y,227,hh,'#fbfdff',4,border,.7);square(280,y+9,40,40,c,b);tx(329,y+17,t,10.9,navy,700);lines(329,y+31,ls,10.1,navy,550,'start',13);}
// 3
panel2(513,134,290,228,P,3,'Service at a Glance');
const glance=[
[[551,166,28,30],['Commitment','$/hour for 1 or 3 years'],B],
[[646,165,28,29],['Payment Options','No upfront, Partial','upfront, All upfront'],B],
[[739,165,28,29],['Automatic','applied to eligible','usage'],B],
[[549,262,34,33],['Flexible','across instance types,','sizes, AZs, Regions','(Compute Plans)'],B],
[[642,261,35,32],['Works With','EC2, Fargate,','Lambda, SageMaker'],P],
[[738,261,34,32],['Track & Manage','AWS Cost Explorer,','Budgets, CUR'],C]];
glance.forEach(([b,ls,c],i)=>{const x=517+(i%3)*95,y=i<3?159:254;rect(x,y,93,91,'#fbfdff',5,'#cbd9f3',.8);ic(b,c,'#fbfdff');if(i===5)ic([740,265,30,27],'#03a99b','#fbfdff');tx(x+46.5,y+47,ls[0],11.1,navy,700,'middle');lines(x+46.5,y+60,ls.slice(1),9.7,navy,500,'middle',11.5);});
// 4
panel2(807,134,306,228,G,4,'How It Works (Flow)');
rect(811,164,95,186,'#f9fdff',5,border);lines(858,180,['Your Applications','(EC2, Fargate, Lambda,','SageMaker)'],10,navy,700,'middle',11.6);
const apps=[[O,[820,221,20,21],'Amazon EC2'],[O,[820,252,20,23],'AWS Fargate'],[O,[820,284,20,24],'AWS Lambda'],[G,[820,316,20,23],'Amazon','SageMaker']];
apps.forEach(([c,b,t,u],i)=>{square(818,219+i*32,26,26,c,b);lines(850,233+i*32,u?[t,u]:[t],9.7,navy,600,'start',10.5);});
arrow(906,245,917,B);rect(921,188,78,90,P,8);ic([940,197,39,41],'#ffffff',P,true);lines(960,254,['AWS','Savings Plans'],12.2,white,700,'middle',15);lines(960,290,['Automatically','applies to eligible','usage based on','your commitment'],10.2,navy,600,'middle',12.5);
arrow(1000,245,1010,B);rect(1011,165,96,39,'#f9fdff',5,border);lines(1059,180,['Usage is matched','to your commitment'],10,navy,700,'middle',12);
rect(1011,205,96,145,'#f9fdff',5,border);
ticks(1023,228,['Instance type flexibility','Size flexibility',['Region flexibility','(Compute Plans)'],['No manual changes','required']],9.3,23,G);
//5
panel2(1117,134,230,228,O,5,'Eligibility & Coverage');
ticks(1137,177,[['EC2 instance usage',"(on-demand, RIs aren't required)"],'AWS Fargate (ECS/EKS)','AWS Lambda (Compute Plans only)','Amazon SageMaker (SageMaker Plans)','Applies to on-demand usage',['Across instance families, sizes and OS','(depending on plan type)'],['Global coverage (Compute Plans) or','single Region (EC2/SageMaker Plans)']],10.8,21.5,G);
//6
panel2(1351,134,244,228,C,6,'Key Components');
const comps=[[[1380,166,28,23],['Savings Plan','Commitment','$/hour']],[[1451,166,27,23],['Term','1 year or 3 years']],[[1533,166,24,23],['Payment Option','No / Partial / All upfront']],[[1376,253,32,29],['Eligible Usage','Automatically','matched']],[[1453,252,27,30],['Utilization','Measured in','$ value']],[[1535,252,22,29],['Unused Commitment','Not refunded']]];
comps.forEach(([b,ls],i)=>{let x=1355+(i%3)*79.5,y=i<3?160:247;rect(x,y,77,80,'#fbfdff',5,border,.7);ic(b,P,'#fbfdff');tx(x+38.5,y+43,ls[0],9.7,navy,750,'middle');lines(x+38.5,y+54,ls.slice(1),9.2,navy,550,'middle',11.2);});
// 7: console
panel2(1,367,312,247,C,7,'Purchase Options (Console)');
rect(12,394,289,16,'#eaf1f9',3);tx(19,405,'AWS Cost Management  ›  Savings Plans  ›  Purchase',10,navy,600);
function radio(x,y,labels,spacing){rect(x,y-12,278,24,'#f4f7fb',3,'#e7ecf1');let xx=x+12;labels.forEach((t,i)=>{circ(xx,y-1,4.8,white,i===0?B:'#a4b0c0',1.3);if(!i)circ(xx,y-1,2.5,B);tx(xx+11,y+3,t,10,navy,550);xx+=spacing[i]||85;});}
tx(20,425,'Choose a savings plan type',10.6,navy,700);radio(19,440,['Compute','EC2 Instance','SageMaker'],[82,101]);
tx(20,470,'Select a term',10.6,navy,700);radio(19,486,['1 year','3 years'],[82]);
tx(20,518,'Choose a payment option',10.6,navy,700);radio(19,533,['No upfront','Partial upfront','All upfront'],[89,100]);
tx(20,563,'Enter commitment amount (USD per hour)',10.6,navy,700);rect(19,570,278,22,'#f4f7fb',3,'#e1e5eb');tx(28,585,'$   10',11,navy,650);
rect(173,584,123,22,O,3);tx(234.5,599,'Review and Purchase',10.6,white,700,'middle');
//8
panel2(317,367,280,247,O,8,'Example Scenarios');
const scenarios=[[393,'#e6f6ff',B,[338,406,37,35],'Scenario 1 – Compute Plan',['Company runs mixed workloads','(EC2, Fargate, Lambda) globally.','Use Compute Savings Plans','for maximum flexibility.']],[469,'#fff3dc',R,[338,475,37,39],'Scenario 2 – EC2 Plan',['Steady EC2 usage in ap-south-1.','Use EC2 Instance Savings Plans','for higher savings in a specific','Region.']],[545,'#e4faef',G,[339,552,34,36],'Scenario 3 – SageMaker Plan',['Predictable ML training/inference','workloads. Use SageMaker Savings','Plans to reduce SageMaker costs.']]];
scenarios.forEach(([y,bg,c,b,t,ls])=>{rect(328,y,258,y===545?60:69,bg,5,border,.7);if(y===545)square(338,552,36,36,G,b);else ic(b,c,bg);tx(384,y+14,t,11.4,c,700);lines(384,y+27,ls,10.7,navy,550,'start',12.2);});
//9 chart
panel2(601,367,276,247,G,9,'Cost Savings Example');lines(726,413,['Relative Cost Comparison','(Example)'],11.4,navy,700,'middle',13);
for(let i=0;i<=6;i++){let y=581-i*23;path('M636 '+y+'h225','#d6e4ee',.65);tx(630,y+3,(i*20)+'%',9.2,navy,550,'end');}
path('M636 443V581H860','#164e9a',1.2);rect(656,466,29,115,'#ff7e16',2);rect(725,501,32,80,'#0089ed',2);rect(797,523,34,58,'#00a78d',2);
[['100%',670,461],['~70%',741,496],['~50%',814,518]].forEach(([t,x,y])=>tx(x,y,t,12,navy,700,'middle'));
lines(671,595,['On-Demand'],10,navy,600,'middle',12);lines(741,595,['1 Year','Savings Plan'],10,navy,600,'middle',12);lines(813,595,['3 Year','Savings Plan'],10,navy,600,'middle',12);
circ(827,440,40,'#fffedb','#f7da29',1.3);tx(827,421,'Save up to',10.5,'#d34c13',700,'middle');tx(827,441,'72%',21,'#d34c13',750,'middle');lines(827,454,['compared to','On-Demand'],10,'#d34c13',700,'middle',12);
//10
panel2(880,367,236,247,P,10,'Monitoring & Visibility');
const monitors=[[400,G,[899,400,27,29],'AWS Cost Explorer',['View Savings Plans utilization','See coverage and savings','Analyze usage and amortization']],[473,G,[899,473,27,28],'AWS Budgets',['Set alerts for utilization and unused','commitment']],[531,G,[900,533,26,28],'Cost & Usage Reports (CUR)',['Detailed line-item data']],[573,R,[900,575,26,27],'AWS Trusted Advisor',['Recommendations for cost optimization']]];
monitors.forEach(([y,c,b,t,ls])=>{square(898,y,29,30,c,b);tx(940,y+10,t,11.6,navy,700);ls.forEach((l,i)=>{if(l==='commitment')tx(949,y+42,l,10.2);else bul(942,y+26+i*16,[l],10.2,12);});});
//11
panel2(1119,367,231,247,C,11,'CLI / API Example');
rect(1123,390,223,222,'#071c42',4);
const code=[['# List your Savings Plans',1],['aws savingsplans describe-savings-plans \\',0],['  --region ap-south-1',0],['',0],['# View utilization',1],['aws savingsplans describe-savings-plans-',0],['  utilization --time-period Start=2025-09-01,',0],['  End=2025-09-30 --region ap-south-1',0],['',0],['# Purchase a Savings Plan (example)',1],['aws savingsplans create-savings-plan \\',0],['  --savings-plan-type compute \\',0],['  --commitment ("Amount":10,"Unit":"USD") \\',0],['  --term 3yr --payment-option AllUpfront',0],['  --region ap-south-1',0]];
code.forEach(([t,c],i)=>tx(1130,408+i*13.55,t,8.3,c?'#c9e66c':'#f4f8ff',500,'start','DejaVu Sans Mono'));
//12
panel2(1353,367,242,247,O,12,'Example: Lambda Usage (Compute Plan)',11.9);
square(1405,399,39,37,O,[1407,401,34,34]);lines(1452,414,['Your Lambda functions','(in multiple Regions)'],10.5,navy,550,'start',13);vert(1475,442,463);
rect(1383,467,184,45,P,6);lines(1475,484,['Compute Savings Plan','$10/hour commitment'],13,white,700,'middle',15);vert(1475,517,538);
rect(1383,543,184,61,'#e6faee',5,'#b1f1ce');check(1407,572,G,14);lines(1431,560,['Automatically applied to','Lambda on-demand usage','across all Regions'],10.8,navy,600,'start',15);
//13
panel2(1,618,399,130,C,13,'Integration with Other AWS Services');
const integr=[['AWS Organizations','(Multi-account)',R,[30,664,22,22]],['AWS Control Tower','',R,[95,662,24,23]],['AWS','Budgets',G,[159,662,24,24]],['AWS Cost','Explorer',G,[225,662,24,24]],['AWS Cost & Usage','Reports (CUR)',G,[291,662,25,24]],['AWS Trusted','Advisor',R,[357,662,24,24]]];
integr.forEach(([t,u,c,b],i)=>{let x=6+i*65.4;rect(x,645,63,82,'#fbfdff',4,border,.75);square(x+22,661,24,25,c,b);lines(x+31.5,700,u?[t,u]:[t],9.2,navy,650,'middle',12);});
//14
panel2(403,618,310,130,P,14,'Security & Governance');
ic([416,650,36,49],P,'#f8fbff');ticks(471,653,['Use IAM policies to control who can purchase/manage',['Integrate with AWS Organizations for centralized','management'],'Use Service Control Policies (SCPs) if required','Monitor usage and changes with AWS CloudTrail',"Follow your organization’s financial governance process"],10.1,16,G);
//15
panel2(716,618,239,130,C,15,'Pricing');square(734,645,26,29,G,[735,646,25,27]);
ticks(780,653,['Discounts up to 72% vs On-Demand',['Three payment options','(No, Partial, All upfront)'],'1 or 3 year term',['Pay only for what you commit','(USD per hour)'],'Unused commitment is not refunded','Check latest pricing on AWS Pricing page'],9.8,12.6,B);
//16
panel2(959,618,317,130,R,16,'Limitations');path('M991 653L1013 688Q1014 691 1010 691H974Q970 691 972 688Z',R,1,R);path('M993 664v12',white,3.3);circ(993,682,2,white);
ticks(1042,653,['Commitment is in $/hour, not specific capacity','Unused commitment is not refunded','Savings depend on consistent usage','Some services/usage (e.g., Spot, RIs) not covered','EC2 and SageMaker plans are Region-specific','Not available for all AWS services'],10.4,16.5,R);
//17
panel2(1280,618,315,130,G,17,'Best Practices');check(1317,659,G,15);
ticks(1361,653,['Use Compute Plans for maximum flexibility','Right-size workloads before purchasing','Analyze historical usage for commitment level','Combine with other strategies (RIs, Spot)','Monitor utilization regularly','Start with lower commitment and scale','Use AWS Budgets for alerts'],10.3,14.8,G);
//18
panel2(1,751,384,119,C,18,'Common Use Cases');
const uses=[[[31,785,24,26],B,['Steady-state','steady utilization','workloads']],[[106,784,22,25],O,['Containerized','applications','(ECS/EKS Fargate)']],[[162,784,23,25],B,['Serverless','workloads','(Lambda)']],[[216,784,22,25],G,['Machine learning','workloads','(SageMaker)']],[[278,787,28,19],B,['Multi-account','organizations']],[[342,783,25,27],B,['Global','workloads']]];
uses.forEach(([b,c,ls],i)=>{let x=6+i*63;rect(x,777,61,76,'#fbfdff',4,border,.7);if(i===3)square(217,785,21,22,G,b);else ic(b,c,'#fbfdff');lines(x+30.5,820,ls,9.6,navy,550,'middle',11.7);});
//19
panel2(389,751,283,119,C,19,'Real-World Business Value');
const value=[[[415,786,24,27],B,['Lower and','predictable cloud','costs']],[[483,785,28,30],P,['More budget','for innovation']],[[554,785,28,29],B,['Supports','business growth','at scale']],[[625,785,29,29],G,['Simple','management']]];
value.forEach(([b,c,ls],i)=>{let x=394+i*69;rect(x,777,67,83,'#fbfdff',3,border,.5);ic(b,c,'#fbfdff');if(i===0)ic([426,787,12,23],'#02a897','#fbfdff');lines(x+33.5,825,ls,10.1,navy,550,'middle',12);});
//20
panel2(675,751,230,119,R,20,'Troubleshooting & Tips');ic([679,784,29,34],navy,'#f8fbff');
ticks(726,786,['Check utilization in Cost Explorer','Ensure usage is eligible','Verify Region/plan type','Use CUR for detailed analysis','If low utilization, review commitment level','Open AWS Support case if needed'],9.7,15.2,G);
//21
panel2(909,751,231,119,C,21,'Related AWS Services');
const related=[['Amazon EC2',O,[941,778,20,21]],['AWS Fargate',O,[1014,778,20,21]],['AWS Lambda',O,[1090,778,20,21]],['Amazon SageMaker',G,[936,825,21,22]],['AWS Budgets',G,[1014,825,21,22]],['AWS Cost Explorer',G,[1088,825,21,22]]];
related.forEach(([t,c,b],i)=>{let x=913+i%3*74,y=i<3?774:822;rect(x,y,72,46,'#fbfdff',3,border,.7);square(x+26,y+3,21,22,c,b);tx(x+36,y+36,t,8.8,navy,600,'middle');});
//22
panel2(1143,751,222,119,R,22,'Exam Takeaways');
ic([1150,782,40,48],'#ff9c09','#f8fbff');ic([1156,794,28,34],'#fed82b','#f8fbff');
ticks(1206,784,[['Three types: Compute, EC2 Instance,','SageMaker'],'1 or 3 year term, multiple payment options','Up to 72% savings','Flexible usage (Compute Plans)','Automatically applied to eligible usage','Non-refundable unused commitment','Region-specific for EC2/SageMaker plans'],9.1,12.2,G);
//23
panel2(1369,751,226,119,G,23,'Key Facts to Remember');
ic([1379,784,35,39],G,'#f8fbff');
ticks(1431,784,['Commit to a $/hour amount','Save up to 72%','Supports EC2, Fargate, Lambda','No instance commitment','3 plan types','Automatically applied','Monitor with Cost Explorer','Great for steady, predictable workloads'],9.3,12.1,G);
tx(30,889,'aws',24,'#101820',650,'middle');path('M10 893q20 12 42 0','#ff9800',2.3);tx(64,890,'|   Optimize Today. Innovate Tomorrow.',13,navy,600);tx(612,890,'AWS Savings Plans  |  Lower Costs  |  Greater Possibilities',14,navy,700);tx(1257,890,'aws.amazon.com/savingsplans  |',12.5,navy,600);ic([1452,877,34,19],'#009be7','#ffffff');
fs.writeFileSync(process.argv[3],'<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 1600 900">'+p+'</svg>');
