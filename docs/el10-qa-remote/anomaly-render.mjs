import fs from 'node:fs';
import {traceIcon} from './source-icon-trace.mjs';
const raw=fs.readFileSync(process.argv[2]);
let p='';const navy='#0a2048',white='#ffffff',blue='#0874cc',green='#078d2c',purple='#6e2dc3',red='#de1f2b',orange='#f04d0a';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;');
const font='Liberation Sans';
function rect(x,y,w,h,c,r=0,stroke='none',sw=1){p+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';}
function tx(x,y,t,s=11,c=navy,w=500,a='start',f=font){p+='<text x="'+x+'" y="'+y+'" font-family="'+f+'" font-size="'+s+'" fill="'+c+'" font-weight="'+w+'" text-anchor="'+a+'">'+esc(t)+'</text>';}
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
rect(0,0,1600,900,'#ffffff');rect(0,0,1600,68,'#0c3154');
tx(68,35,'aws',41,white,600,'middle');path('M29 44Q68 73 108 45M99 42L110 43L105 52','#ffad12',3.5);
p+='<text x="150" y="47" font-family="'+font+'" font-weight="800" font-size="42"><tspan fill="white">AWS&#160;</tspan><tspan fill="#ffcc63">Cost Anomaly Detection</tspan></text>';
tx(1046,38,'Detect unexpected spend. Investigate. Take action. Keep costs under control.',14.2,white,700,'middle');
rect(1325,5,178,58,'#069a37',8);icon([1337,12,34,43],[255,255,255],[4,151,50],true);
lines(1385,20,['VISIBILITY','ALERTS','LOWER BILLS','HIGHER CONFIDENCE'],10.5,white,750,'start',12);
lines(1521,21,['SPEND','SMARTER','ON AWS'],12,'#b4d1e9',750,'start',16);
// Panel 1 source icon: magnifier, bars, and orange dollar coin, reconstructed with original silhouette and colors.
panel(5,74,308,234,orange,'1','What is AWS Cost Anomaly Detection?',14);
rect(19,168,12,33,'#078bdf',1);rect(34,156,11,45,'#168bdb',1);rect(48,144,11,57,'#159cdd',1);
path('M19 196L41 164','#134f91',9);
circ(55,150,25,'#ffffff','#355c81',4.5);circ(55,150,20,'#fff8e8','#154a83',1.6);
rect(41,154,7,13,'#f7b429',1);rect(50,146,7,21,'#f5a818',1);rect(59,139,7,28,'#e6920c',1);
circ(79,193,19,'#f79e0d');tx(79,202,'$',28,white,700,'middle');
lines(109,132,['AWS Cost Anomaly Detection','automatically detects unusual','spending patterns in your AWS costs','and usage. It uses machine learning','to learn your normal spend patterns','and alerts you when it finds','significant deviations.'],11.6,navy,500,'start',15.5);
callout(12,241,294,59,'#fff0d5',['Find unexpected costs early, so you can investigate','and take action before your bill gets out of control.'],11.1);
panel(320,74,275,234,blue,'2','Why does it exist?');
// Source yellow bulb with blue outline and base.
path('M344 159C344 147 352 141 363 141C374 141 382 150 382 162C382 176 372 177 372 186H354C354 177 344 174 344 159Z','#163b75',3,'#ffdc3b');
path('M356 187h14M356 192h14M359 197h8','#0a7cc8',3.1);path('M362 133v-4M345 140l-4-4M380 140l4-4M337 162h-5M388 162h5M344 180l-5 5','#123c7c',2.2);
bul(402,131,['Cloud spend can change quickly','due to misconfigurations, increased','usage, or unintended resources.'],11,15);
bul(402,186,['Helps you detect unexpected costs','early and reduce financial risk.'],11,15);bul(402,225,['Complements cost management','practices like tagging and budgets.'],11,15);
callout(327,262,261,38,'#d6ecfa',['Gives you a safety net for unexpected spend.'],10.8);
panel(601,74,363,234,green,'3','Relationship with Cost Explorer & Billing',14.2);
rect(641,124,45,47,green,5);rect(651,145,5.5,19,white,1);rect(660,134,5.5,30,white,1);rect(669,146,5.5,18,white,1);rect(757,120,55,56,'#8436d8',7);for(const [i,h] of [8,14,13,22].entries())rect(765+i*10,163-h,6,h,white,1);path('M766 150L777 138L787 145L801 131M794 132L802 131L802 139',white,2.1);circ(902,147,28,'#f59305');circ(900,144,12,'none',white,2);circ(900,144,8,'none',white,1.3);path('M909 153l10 10',white,3);
arrow(711,147,735);arrow(831,147,855);
for(const [i,[title,ls]] of [['AWS Billing',['(cost and usage data)','Collects and processes','your cost and usage data.']],['AWS Cost Explorer',['Visualize and analyze','your historical costs.','Use it to investigate','anomalies.']],['Cost Anomaly Detection',['Uses the same cost and','usage data to detect','anomalies automatically.']]].entries()){let x=[665,785,902][i];tx(x,194,title,i===2?10.0:11.3,navy,750,'middle');lines(x,209,ls,10.4,navy,500,'middle',15);}
callout(608,272,350,28,'#d9f4e2',['Cost Anomaly Detection and Cost Explorer use the same billing data source.'],9.1);
panel(971,74,320,234,purple,'4','Anomaly Monitor Types');
rect(978,113,151,163,'#fae7ef',6);rect(1133,113,151,163,'#eae3fc',6);icon([1025,123,49,37],[190,20,124],[250,231,239]);icon([1187,118,49,46],[61,24,192],[234,227,252]);
tx(1053,182,'Account-level monitor',11.5,navy,750,'middle');bul(990,203,['Monitors total spend for','a single AWS account.'],10.9,15);bul(990,239,['Good for individual','accounts or specific','departments.'],10.9,14);
tx(1209,182,'Organization-level monitor',10.6,navy,750,'middle');bul(1145,203,['Monitors total spend','across all accounts in','your AWS Organization.'],10.7,14);bul(1145,253,['Use AWS Organizations','for consolidated visibility.'],10.6,14);
callout(978,281,306,20,'#e6dafa',['Create one or more monitors based on how you manage costs.'],9.9);
panel(1297,74,298,234,red,'5','Cost Dimensions');
lines(1309,122,['You can analyze anomalies by different','dimensions to find the source:'],11.1,navy,600,'start',15);
const dims=[['Service','(e.g., EC2, S3)',[1317,144,23,22],[0,144,53]],['Linked account','(in an organization)',[1317,170,23,23],[0,154,231]],['Region','(e.g., us-east-1)',[1317,198,23,22],[0,95,190]],['Usage type','(e.g., BoxUsage, Requests)',[1317,224,23,23],[0,152,228]],['Cost category','(your custom categories)',[1317,253,23,22],[232,27,43]],['Tag','(e.g., Environment = Prod)',[1317,279,23,22],[242,135,0]]];
for(const [i,[a,b,bx,fg]] of dims.entries()){let y=158+i*27;rect(1308,y-14,277,26,i%2?'#f5f7f9':'#fff');icon(bx,fg,[250,250,250]);tx(1358,y,a,10.9,navy,700);tx(1449,y,b,10.4);}
// Row two.
panel(5,316,282,228,purple,'6','Detection Model and Baseline',14.4,'#f6f2fd');
icon([14,360,65,98],[101,41,174],[246,242,253]);bul(95,372,['Uses machine learning to learn','your normal spending patterns','(baseline).'],10.7,15);bul(95,422,['Continuously analyzes new cost','data and compares it to the baseline.'],10.5,15);bul(95,458,['Detects statistically significant','deviations (both higher and lower','spend) as anomalies.'],10.5,14);
callout(11,501,270,37,'#e7dbfb',['The more consistent your historical data, the more','accurate the model becomes over time.'],10.1);
panel(293,316,403,228,green,'7','Alert Workflow',15,'#f4fcf6');
const flow=[['1. Spend',['Cost and usage','data is','collected'],[305,369,46,52],[0,144,53]],['2. Monitor',['ML analyzes','spend vs baseline'],[382,367,50,51],[111,43,184]],['3. Anomaly',['Unusual spend','detected'],[466,369,50,50],[238,29,27]],['4. Alert',['Notification','is sent'],[547,369,39,49],[0,149,228]],['5. Investigate',['Use Cost Explorer','to find the root cause','and take action'],[624,367,48,54],[242,112,0]]];
for(const [i,[t,ls,b,fg]] of flow.entries()){const x=[331,410,494,568,649][i];if(i===0){rect(306,378,27,29,'#07983f',7);p+='<ellipse cx="319.5" cy="378" rx="13.5" ry="5" fill="#07983f" stroke="white" stroke-width="1.3"/>';path('M306 388Q319 395 333 388M306 397Q319 404 333 397',white,1.4);circ(338,407,11,'#088c43',white,1.3);tx(338,411,'
callout(299,506,390,32,'#ccf1df',['Automatic detection. Fast alerts. Faster action.'],11.7);
panel(701,316,266,228,orange,'8','Subscription and Thresholds',14.0);
for(const [i,[t,ls]] of [['Create a monitor and subscribe to it.',[]],['Choose the monitor type (account or',['organization).']],['Set a sensitivity threshold:',[]]].entries()){let y=[374,397,431][i];check(718,y-4,'#23354c',6.6);tx(735,y,t,10.9);lines(735,y+14,ls,10.9);}
for(const [i,[a,b,ls]] of [['Low','Fewer alerts, only major anomalies.',[]],['Medium (default)','Balanced sensitivity.',[]],['High','More sensitive, may generate',['more alerts.']]].entries()){let y=[444,470,495][i],h=[25,24,42][i];rect(708,y,252,h,['#fbd6dd','#fff0d4','#d2ecfd'][i]);path('M796 '+y+'v'+h,white,1);tx(718,y+17,a,10.1,i===0?red:navy,750);tx(803,y+16,b,9.5);lines(803,y+29,ls,9.5);}
panel(973,316,278,228,blue,'9','SNS, Email and Chatbot Integrations',13.3,'#f3f9fd');
rect(990,367,47,49,'#dc157d',5);icon([995,371,38,40],[255,255,255],[219,20,124],true);icon([1088,375,42,37],[5,30,84],[243,249,253]);rect(1180,367,48,49,purple,5);icon([1184,370,39,42],[255,255,255],[110,45,195],true);arrow(1052,391,1073);arrow(1144,391,1165);
for(const [i,[t,ls]] of [['Amazon SNS',['Sends notifications','to a topic.']],['Email',['Receive alerts','in your inbox.']],['AWS Chatbot',['Receive alerts','in Slack or','Microsoft Teams.']]].entries()){let x=[1015,1109,1204][i];tx(x,440,t,11.3,navy,750,'middle');lines(x,455,ls,10.2,navy,500,'middle',13);}
callout(979,500,266,39,'#d4ebfb',['Subscribe your monitor to an SNS topic and use','email or AWS Chatbot as the notification target.'],10.3);
panel(1257,316,338,228,green,'10','Budgets vs. Cost Anomaly Detection',14.0,'#f0fbf5');
const cols=[1260,1335,1445,1592];const rows=[['Feature','AWS Budgets','Cost Anomaly Detection'],['Purpose',['Track spend against','a defined budget'],['Detect unexpected','spending patterns']],['Trigger',['When actual or','forecasted spend','exceeds a threshold'],['When spend deviates','from the learned baseline']],['Configuration',['You set the threshold','(e.g., 80% of $1,000)'],['ML determines normal','spend and detects anomalies']],['Detects','Known limits',['Unexpected changes','(higher or lower)']],['Use together?','Yes – they complement each other!','']];
let yy=348;for(const [i,row] of rows.entries()){let h=[19,30,46,33,30,29][i];rect(cols[0],yy,332,h,i===0?'#c6eed7':i%2?'#f0f8f7':'#e7f1f4',0,'#aac2c8',.5);if(i===5){path('M1335 '+yy+'v'+h,'#aac2c8',.5);tx(1267,yy+17,row[0],9.5,navy,750);check(1366,yy+14);tx(1381,yy+18,row[1],10,navy,650);}else{for(let j=0;j<3;j++){if(j)path('M'+cols[j]+' '+yy+'v'+h,'#aac2c8',.6);let t=Array.isArray(row[j])?row[j]:[row[j]];lines(i===0?(cols[j]+cols[j+1])/2:cols[j]+6,yy+13,t,9.6,navy,i===0||j===0?750:500,i===0?'middle':'start',12);}}yy+=h;}
// Row three: source sequence, printed CLI illustration and monitoring table.
panel(5,552,298,209,red,'11','Root-Cause Analysis',15,'#fff8f8');
const root=[['Open the anomaly in the console.'],['View the contributing cost drivers.'],['Use Cost Explorer to break down costs','by service, account, region, usage type, tags, etc.'],['Identify what changed (new resources, higher usage,','configuration changes).'],['Take action (e.g., stop resources, fix configuration).']];
for(const [i,ls] of root.entries()){let y=[600,621,642,676,710][i];circ(28,y-4,9,red);tx(28,y,i+1,11,white,750,'middle');lines(46,y,ls,10.6,navy,500,'start',14);}
callout(12,727,284,27,'#f9dce3',['Cost Explorer helps you quickly find the source of the anomaly.'],9.2);
panel(308,552,306,209,blue,'12','Account and Organization Behavior',13.5,'#f4fafe');
icon([316,590,41,50],[0,112,203],[244,250,254]);
for(const [i,ls] of [['In a single account, you can create one or more','account-level monitors.'],['In AWS Organizations, you can create an','organization-level monitor to detect anomalies','across all accounts.'],['Anomalies can be analyzed by linked account','to identify which account contributed to the spike.'],['New accounts may take time to build a baseline.']].entries()){bul(363,[601,631,672,709][i],ls,10.2,13);}
callout(314,718,294,36,'#d5ecfa',['Use organization-level monitoring for centralized visibility','in multi-account environments.'],10.0);
panel(619,552,275,209,purple,'13','IAM and Security',14.5,'#faf7fe');
for(const [i,ls] of [['Use IAM to control who can create, update, and','view anomaly monitors and subscriptions.'],['Grant least privilege (e.g., cad:*, cad:CreateMonitor,','cad:UpdateMonitor, cad:DeleteMonitor, cad:List*).'],['Anomaly data is part of your billing data and','is protected by AWS security and encryption.'],['Use AWS Organizations and SCPs to centrally','manage permissions if needed.']].entries()){let y=[601,637,671,706][i];check(640,y-1,i===3?'#244363':green,8);lines(658,y,ls,9.8,navy,500,'start',13);}
callout(626,728,261,26,'#e9dafa',['Only authorized users should manage and view cost anomalies.'],8.6);
panel(899,552,360,209,green,'14','APIs and CLI Examples',15,'#f4fcf8');
tx(907,597,'Create a monitor (AWS CLI)',11.2,navy,750);rect(907,602,343,62,'#112541',5);
const command1=['aws ce create-anomaly-monitor \\','  --monitor-name "ProdAccountMonitor" \\','  --monitor-type DIMENSIONAL','  --monitor-dimension SERVICE'];
for(const [i,t] of command1.entries())tx(918,617+i*12,t,9.2,i===1?'#b4e36b':white,500,'start','DejaVu Sans Mono');
tx(907,681,'Create a subscription to an SNS topic',11.2,navy,750);rect(907,686,343,67,'#112541',5);
const command2=['aws ce create-anomaly-subscription \\','  --subscription-name "ProdAlerts"','  --monitor-arn arn:aws:ce:us-east-1:123456789012:anomaly-monitor/abcd-1234','  --sns-topic-arn arn:aws:sns:us-east-1:123456789012:cost-alerts'];
for(const [i,t] of command2.entries())tx(915,701+i*12,t,i===2?7.2:i===3?8.0:9.1,i===1?'#b4e36b':white,500,'start','DejaVu Sans Mono');
panel(1265,552,330,209,orange,'15','Monitoring and Metrics',15,'#fffaf6');
lines(1275,598,['You can view metrics for Cost Anomaly Detection','in Amazon CloudWatch, such as:'],11.6,navy,500,'start',15);
const met=[['Metric','Description'],['AnomaliesDetected','Number of anomalies detected'],['AnomalySubscriptions','Number of active subscriptions'],['AnomalyMonitors','Number of active monitors']];
for(const [i,row] of met.entries()){let y=621+i*21;rect(1276,y,307,21,i===0?'#bbe2fa':i%2?'#f4f8fa':'#e5f2fa',0,'#bad4e2',.6);path('M1411 '+y+'v21','#bad4e2',.6);tx(1283,y+14,row[0],10.1,navy,750);tx(1420,y+14,row[1],10,navy,i===0?750:500);}
callout(1273,714,314,40,'#fff0d2',['Use CloudWatch metrics to monitor the health and usage','of Cost Anomaly Detection.'],10.5);
// Bottom: preserve source's five compact sections.
panel(5,769,248,127,green,'$','Pricing',14,'#f1faf3');check(23,808,green,6);lines(38,811,['There is no additional charge for AWS Cost','Anomaly Detection.'],10.1,navy,500,'start',12.5);check(23,837,green,6);lines(38,840,['You pay only for the underlying AWS usage','that is analyzed (the same costs that appear','in your AWS bill).'],10.0,navy,500,'start',12.5);callout(12,872,234,19,'#d0f2db',['Enable it and start using it at no extra cost.'],9.9);
panel(260,769,340,127,blue,'17','Limitations',14,'#f2f8fd');
const limits=[['May take time (several days to weeks) to build an accurate baseline.'],['New accounts or services with little historical data may have','reduced accuracy.'],['May generate false positives, especially with highly variable workloads.'],['Does not predict future costs (use Budgets for forecast-based alerts).'],['Only analyzes costs within AWS (does not include external or','third-party costs).']];
for(const [i,ls] of limits.entries())bul(273,[808,822,848,862,876][i],ls,9.6,12.4,blue);
panel(607,769,339,127,red,'✓','Best Practices',14,'#fff8f8');
for(const [i,t] of ['Use both account-level and organization-level monitors.','Start with medium sensitivity and adjust as needed.','Use cost allocation tags and cost categories for easier investigation.','Subscribe multiple stakeholders (FinOps, Engineering, Management).','Combine with AWS Budgets for proactive and reactive cost management.','Regularly review anomalies and take action.'].entries()){let y=808+i*15.3;check(625,y-3,red,5.7);tx(637,y,t,9.1);}
panel(952,769,310,127,purple,'','Exam Tips',14,'#f7f2fe');
path('M959 780l11 -5 11 5 -11 5z','#6e2dc3',1,'#6e2dc3');path('M964 782v5q6 4 12 0v-5M981 780v6',purple,1.2);
for(const [i,t] of ['Know that Cost Anomaly Detection uses machine learning.','It’s free to use (no additional charge).','It uses the same data as Cost Explorer and Billing.','Can monitor single accounts or all accounts in an organization.','Integrates with Amazon SNS (email, AWS Chatbot).','Works alongside AWS Budgets.','Good for questions about detecting unexpected spending,','not forecasting (that’s Budgets).'].entries()){let y=808+i*11.4;if(i!==7)check(971,y-3,purple,4.1);tx(984,y,t,9.4);}
panel(1269,769,326,127,blue,'20','Key Takeaways',14,'#edf8fe');
for(const [i,t] of ['Automatically detects unusual spending using ML.','Uses Cost Explorer/Billing data.','Supports account-level and organization-level monitors.','Integrates with SNS, email, and AWS Chatbot.','Free to use, with no additional charges.','Helps you find and fix unexpected costs early.'].entries()){let y=808+i*12.2;path('M1288 '+(y-4)+'l4 4 7 -9',navy,3);tx(1318,y,t,10.3,navy,750);}
callout(1276,875,310,17,'#fff0cc',['Detect. Investigate. Take action. Save money.'],11.0);
fs.writeFileSync(process.argv[3],'<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 1600 900">'+p+'</svg>');
,14,white,700,'middle');}else if(i===1){rect(384,368,46,48,'#6e2dc3',5);for(const [j,h] of [9,17,12,27].entries())rect(392+j*8,409-h,5,h,white,1);}else if(i===2){path('M487 372Q493 363 499 372L517 406Q520 414 512 414H475Q467 414 471 406Z','#e51f25',1,'#e51f25');path('M494 380v17',white,4);circ(494,405,2.8,white);}else if(i===3){path('M550 403Q552 399 552 389Q552 376 565 376Q578 376 578 389Q578 399 583 403Q584 408 579 408H552Q546 408 550 403Z','#049be0',1,'#049be0');circ(565,371,3,'#049be0');circ(566,412,4,'#049be0');}else{circ(641,385,17,'#f59305');circ(641,385,12,'none',white,2);circ(641,385,7,'none',white,1.2);path('M653 397l14 14','#f59305',8);}tx(x,439,t,11.3,navy,750,'middle');lines(x,454,ls,9.9,navy,500,'middle',13);if(i<4)arrow([353,440,521,591][i],392,[374,459,542,615][i],navy);}
callout(299,506,390,32,'#ccf1df',['Automatic detection. Fast alerts. Faster action.'],11.7);
panel(701,316,266,228,orange,'8','Subscription and Thresholds',14.0);
for(const [i,[t,ls]] of [['Create a monitor and subscribe to it.',[]],['Choose the monitor type (account or',['organization).']],['Set a sensitivity threshold:',[]]].entries()){let y=[374,397,431][i];check(718,y-4,'#23354c',6.6);tx(735,y,t,10.9);lines(735,y+14,ls,10.9);}
for(const [i,[a,b,ls]] of [['Low','Fewer alerts, only major anomalies.',[]],['Medium (default)','Balanced sensitivity.',[]],['High','More sensitive, may generate',['more alerts.']]].entries()){let y=[444,470,495][i],h=[25,24,42][i];rect(708,y,252,h,['#fbd6dd','#fff0d4','#d2ecfd'][i]);path('M796 '+y+'v'+h,white,1);tx(718,y+17,a,10.1,i===0?red:navy,750);tx(803,y+16,b,9.5);lines(803,y+29,ls,9.5);}
panel(973,316,278,228,blue,'9','SNS, Email and Chatbot Integrations',13.3,'#f3f9fd');
rect(990,367,47,49,'#dc157d',5);icon([995,371,38,40],[255,255,255],[219,20,124],true);icon([1088,375,42,37],[5,30,84],[243,249,253]);rect(1180,367,48,49,purple,5);icon([1184,370,39,42],[255,255,255],[110,45,195],true);arrow(1052,391,1073);arrow(1144,391,1165);
for(const [i,[t,ls]] of [['Amazon SNS',['Sends notifications','to a topic.']],['Email',['Receive alerts','in your inbox.']],['AWS Chatbot',['Receive alerts','in Slack or','Microsoft Teams.']]].entries()){let x=[1011,1109,1204][i];tx(x,440,t,11.3,navy,750,'middle');lines(x,455,ls,10.2,navy,500,'middle',13);}
callout(979,500,266,39,'#d4ebfb',['Subscribe your monitor to an SNS topic and use','email or AWS Chatbot as the notification target.'],10.3);
panel(1257,316,338,228,green,'10','Budgets vs. Cost Anomaly Detection',14.0,'#f0fbf5');
const cols=[1260,1335,1445,1592];const rows=[['Feature','AWS Budgets','Cost Anomaly Detection'],['Purpose',['Track spend against','a defined budget'],['Detect unexpected','spending patterns']],['Trigger',['When actual or','forecasted spend','exceeds a threshold'],['When spend deviates','from the learned baseline']],['Configuration',['You set the threshold','(e.g., 80% of $1,000)'],['ML determines normal','spend and detects anomalies']],['Detects','Known limits',['Unexpected changes','(higher or lower)']],['Use together?','Yes – they complement each other!','']];
let yy=348;for(const [i,row] of rows.entries()){let h=[19,30,46,33,30,29][i];rect(cols[0],yy,332,h,i===0?'#c6eed7':i%2?'#f0f8f7':'#e7f1f4',0,'#aac2c8',.5);if(i===5){path('M1335 '+yy+'v'+h,'#aac2c8',.5);tx(1267,yy+17,row[0],9.5,navy,750);check(1366,yy+14);tx(1381,yy+18,row[1],10,navy,650);}else{for(let j=0;j<3;j++){if(j)path('M'+cols[j]+' '+yy+'v'+h,'#aac2c8',.6);let t=Array.isArray(row[j])?row[j]:[row[j]];lines(i===0?(cols[j]+cols[j+1])/2:cols[j]+6,yy+13,t,9.6,navy,i===0||j===0?750:500,i===0?'middle':'start',12);}}yy+=h;}
// Row three: source sequence, printed CLI illustration and monitoring table.
panel(5,552,298,209,red,'11','Root-Cause Analysis',15,'#fff8f8');
const root=[['Open the anomaly in the console.'],['View the contributing cost drivers.'],['Use Cost Explorer to break down costs','by service, account, region, usage type, tags, etc.'],['Identify what changed (new resources, higher usage,','configuration changes).'],['Take action (e.g., stop resources, fix configuration).']];
for(const [i,ls] of root.entries()){let y=[600,621,642,676,710][i];circ(28,y-4,9,red);tx(28,y,i+1,11,white,750,'middle');lines(46,y,ls,10.6,navy,500,'start',14);}
callout(12,727,284,27,'#f9dce3',['Cost Explorer helps you quickly find the source of the anomaly.'],9.2);
panel(308,552,306,209,blue,'12','Account and Organization Behavior',13.5,'#f4fafe');
icon([316,590,41,50],[0,112,203],[244,250,254]);
for(const [i,ls] of [['In a single account, you can create one or more','account-level monitors.'],['In AWS Organizations, you can create an','organization-level monitor to detect anomalies','across all accounts.'],['Anomalies can be analyzed by linked account','to identify which account contributed to the spike.'],['New accounts may take time to build a baseline.']].entries()){bul(363,[601,631,672,709][i],ls,10.2,13);}
callout(314,718,294,36,'#d5ecfa',['Use organization-level monitoring for centralized visibility','in multi-account environments.'],10.0);
panel(619,552,275,209,purple,'13','IAM and Security',14.5,'#faf7fe');
for(const [i,ls] of [['Use IAM to control who can create, update, and','view anomaly monitors and subscriptions.'],['Grant least privilege (e.g., cad:*, cad:CreateMonitor,','cad:UpdateMonitor, cad:DeleteMonitor, cad:List*).'],['Anomaly data is part of your billing data and','is protected by AWS security and encryption.'],['Use AWS Organizations and SCPs to centrally','manage permissions if needed.']].entries()){let y=[601,637,671,706][i];check(640,y-1,i===3?'#244363':green,8);lines(658,y,ls,9.8,navy,500,'start',13);}
callout(626,728,261,26,'#e9dafa',['Only authorized users should manage and view cost anomalies.'],9.0);
panel(899,552,360,209,green,'14','APIs and CLI Examples',15,'#f4fcf8');
tx(907,597,'Create a monitor (AWS CLI)',11.2,navy,750);rect(907,602,343,62,'#112541',5);
const command1=['aws ce create-anomaly-monitor \\','  --monitor-name "ProdAccountMonitor" \\','  --monitor-type DIMENSIONAL','  --monitor-dimension SERVICE'];
for(const [i,t] of command1.entries())tx(918,617+i*12,t,9.2,i===1?'#b4e36b':white,500,'start','DejaVu Sans Mono');
tx(907,681,'Create a subscription to an SNS topic',11.2,navy,750);rect(907,686,343,67,'#112541',5);
const command2=['aws ce create-anomaly-subscription \\','  --subscription-name "ProdAlerts"','  --monitor-arn arn:aws:ce:us-east-1:123456789012:anomaly-monitor/abcd-1234','  --sns-topic-arn arn:aws:sns:us-east-1:123456789012:cost-alerts'];
for(const [i,t] of command2.entries())tx(915,701+i*12,t,i===2?7.5:i===3?8.0:9.1,i===1?'#b4e36b':white,500,'start','DejaVu Sans Mono');
panel(1265,552,330,209,orange,'15','Monitoring and Metrics',15,'#fffaf6');
lines(1275,598,['You can view metrics for Cost Anomaly Detection','in Amazon CloudWatch, such as:'],11.6,navy,500,'start',15);
const met=[['Metric','Description'],['AnomaliesDetected','Number of anomalies detected'],['AnomalySubscriptions','Number of active subscriptions'],['AnomalyMonitors','Number of active monitors']];
for(const [i,row] of met.entries()){let y=621+i*21;rect(1276,y,307,21,i===0?'#bbe2fa':i%2?'#f4f8fa':'#e5f2fa',0,'#bad4e2',.6);path('M1411 '+y+'v21','#bad4e2',.6);tx(1283,y+14,row[0],10.1,navy,750);tx(1420,y+14,row[1],10,navy,i===0?750:500);}
callout(1273,714,314,40,'#fff0d2',['Use CloudWatch metrics to monitor the health and usage','of Cost Anomaly Detection.'],10.5);
// Bottom: preserve source's five compact sections.
panel(5,769,248,127,green,'$','Pricing',14,'#f1faf3');check(23,808,green,6);lines(38,811,['There is no additional charge for AWS Cost','Anomaly Detection.'],10.1,navy,500,'start',12.5);check(23,837,green,6);lines(38,840,['You pay only for the underlying AWS usage','that is analyzed (the same costs that appear','in your AWS bill).'],10.0,navy,500,'start',12.5);callout(12,872,234,19,'#d0f2db',['Enable it and start using it at no extra cost.'],9.9);
panel(260,769,340,127,blue,'17','Limitations',14,'#f2f8fd');
const limits=[['May take time (several days to weeks) to build an accurate baseline.'],['New accounts or services with little historical data may have','reduced accuracy.'],['May generate false positives, especially with highly variable workloads.'],['Does not predict future costs (use Budgets for forecast-based alerts).'],['Only analyzes costs within AWS (does not include external or','third-party costs).']];
for(const [i,ls] of limits.entries())bul(273,[808,822,848,862,876][i],ls,9.6,12.4,blue);
panel(607,769,339,127,red,'✓','Best Practices',14,'#fff8f8');
for(const [i,t] of ['Use both account-level and organization-level monitors.','Start with medium sensitivity and adjust as needed.','Use cost allocation tags and cost categories for easier investigation.','Subscribe multiple stakeholders (FinOps, Engineering, Management).','Combine with AWS Budgets for proactive and reactive cost management.','Regularly review anomalies and take action.'].entries()){let y=808+i*15.3;check(625,y-3,red,5.7);tx(637,y,t,9.6);}
panel(952,769,310,127,purple,'','Exam Tips',14,'#f7f2fe');
path('M959 780l11 -5 11 5 -11 5z','#6e2dc3',1,'#6e2dc3');path('M964 782v5q6 4 12 0v-5M981 780v6',purple,1.2);
for(const [i,t] of ['Know that Cost Anomaly Detection uses machine learning.','It’s free to use (no additional charge).','It uses the same data as Cost Explorer and Billing.','Can monitor single accounts or all accounts in an organization.','Integrates with Amazon SNS (email, AWS Chatbot).','Works alongside AWS Budgets.','Good for questions about detecting unexpected spending,','not forecasting (that’s Budgets).'].entries()){let y=808+i*11.4;if(i!==7)check(971,y-3,purple,4.1);tx(984,y,t,9.4);}
panel(1269,769,326,127,blue,'20','Key Takeaways',14,'#edf8fe');
for(const [i,t] of ['Automatically detects unusual spending using ML.','Uses Cost Explorer/Billing data.','Supports account-level and organization-level monitors.','Integrates with SNS, email, and AWS Chatbot.','Free to use, with no additional charges.','Helps you find and fix unexpected costs early.'].entries()){let y=808+i*12.2;path('M1288 '+(y-4)+'l4 4 7 -9',navy,3);tx(1318,y,t,10.3,navy,750);}
callout(1276,875,310,17,'#fff0cc',['Detect. Investigate. Take action. Save money.'],11.0);
fs.writeFileSync(process.argv[3],'<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 1600 900">'+p+'</svg>');
