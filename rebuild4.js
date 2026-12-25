(function(){'use strict';
var $=function(i){return document.getElementById(i)},calm=matchMedia('(prefers-reduced-motion: reduce)');
var RED=[.886,.082,0],GRAY=[.8,.82,.85],DARK=[.11,.115,.13];
var COLOR={case:[.3,.31,.34],face:[.085,.09,.1],hole:[.015,.015,.018],alu:[.68,.7,.74],red:RED,pcb:[.045,.13,.11],chip:[.5,.53,.6],dark:[.06,.065,.075],gold:[.83,.64,.28],lamp:DARK};
var wires={},on=false,swapped=0,lift=0,pull=[],TINT=[[.95,.95,.97],[1,.62,.45],[.55,.75,1],[.95,.85,.5]];
$('swap').addEventListener('click',function(){on=!on;swapped=performance.now();$('count').textContent=on?'276명':'123명';$('who').textContent=on?'RNGD 서버 6대':'RTX PRO 6000 서버 3대';this.textContent=on?'GPU에 연결':'RNGD로 연결';this.setAttribute('aria-pressed',String(on))});

// 모델 이름 확인과 출처 목록
var models=[],input=$('model');
// 대충 쳐도 찾는다: 띄어쓰기·기호 무시, 한글 이름, 글자 하나 틀림까지
var KO={'큐웬':'qwen','퀜':'qwen','라마':'llama','엑사원':'exaone','솔라':'solar','젬마':'gemma','미스트랄':'mistral','지피티':'gpt','플럭스':'flux','욜로':'yolo','줄리아':'julia'};
function off(w,s){ // s 어딘가에 w가 글자 하나 차이로 있는가
for(var n=w.length-1;n<=w.length+1;n++){for(var i=0;i+n<=s.length;i++){var t=s.substr(i,n),p=0;while(p<w.length&&w[p]===t[p]){p++}
if(w.slice(p+1)===t.slice(p+1)||w.slice(p+1)===t.slice(p)||w.slice(p)===t.slice(p+1)){return p}}}return -1}
function find(q,list){q=q.toLowerCase();Object.keys(KO).forEach(function(k){q=q.split(k).join(KO[k])});
var parts=q.match(/[a-z]+|[0-9]+/g);if(!parts||parts.join('').length<2){return[]}
function hit(m,loose){var s=m.name.toLowerCase().replace(/[^a-z0-9]/g,''),at=0;return parts.every(function(w){var i=s.indexOf(w,at);
if(i<0&&loose&&w.length>=4){var t=off(w,s.slice(at));if(t>=0){i=at}}if(i<0){return false}at=i+(loose?1:w.length);return true})}
var r=list.filter(function(m){return hit(m,false)});if(!r.length){r=list.filter(function(m){return hit(m,true)})}
return r.sort(function(a,b){return a.rank-b.rank})}
var NOTE=['공식 지원','공식 지원 · 성능 조정 중','커뮤니티(FuryAwesome)'];
function check(){var q=input.value.trim(),r=find(q,models),more=r.length-4;
$('state').textContent=q.length<2?'':r.length?r.slice(0,4).map(function(m){return m.name+' — '+NOTE[m.rank]}).join('\n')+(more>0?'\n그 밖에 '+more+'개':''):'목록에서 못 찾았습니다. 문의해 주세요.';
$('apply').href='https://furiosa.ai/contact'+(q?'?model='+encodeURIComponent(q):'')}
input.addEventListener('input',check);$('ask').addEventListener('submit',function(e){e.preventDefault();check()});
function get(u,f){fetch(u).then(function(r){if(!r.ok){throw 0}return r.json()}).then(f).catch(function(){})}
get('models.json',function(d){(d.models||[]).filter(function(m){return m.name}).forEach(function(m){models.push({name:m.name,rank:m.perf==='통과'?0:1});});check()});
// 커뮤니티 목록은 지원모델 페이지가 원본이다
fetch('models.html').then(function(r){return r.text()}).then(function(t){new DOMParser().parseFromString(t,'text/html').querySelectorAll('.cards [data-src=fury] h3').forEach(function(h){models.push({name:h.textContent,rank:2})});check()});
get('facts.json',function(d){var keys=['업스테이지','다음','LG','래블업','삼성SDS','46명','1.66배','SDK2026.4'];d.forEach(function(f){var s=String(f.text).split(' ').join('');if(!/^https?:/.test(f.url||'')||!keys.some(function(k){return s.indexOf(k)>-1})){return}var li=document.createElement('li'),a=document.createElement('a');a.href=f.url;a.target='_blank';a.rel='noopener';a.textContent=f.text;li.appendChild(a);$('facts').appendChild(li)})});

var canvas=$('gl'),gl=canvas.getContext('webgl',{antialias:true});
if(!gl){return}
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var P=gl.createProgram();
gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec3 v,n;uniform mat4 VP,M;varying vec3 N,W;void main(){vec4 w=M*vec4(v,1.);W=w.xyz;N=mat3(M)*n;gl_Position=VP*w;}'));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform vec3 col,eye;uniform float glow,far;varying vec3 N,W;void main(){vec3 n=normalize(N),v=normalize(eye-W);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.4,.8,.6)),r=reflect(-v,n);float d=max(dot(n,l),0.),f=max(dot(n,normalize(vec3(.8,.1,.4))),0.),s=pow(max(dot(r,l),0.),24.),rim=pow(1.-max(dot(n,v),0.),3.),env=smoothstep(-.2,.9,r.y);vec3 c=col*(.34+.62*d+.22*f+.2*env)+s*.4+rim*.16+env*.05;c=mix(c,col*1.25+.08,glow);float fog=smoothstep(far*1.25,far*3.,length(eye-W));gl_FragColor=vec4(mix(c,vec3(.043),fog),1.);}'));
gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){return}
gl.useProgram(P);gl.enable(gl.DEPTH_TEST);gl.clearColor(.043,.043,.043,1);
var av=gl.getAttribLocation(P,'v'),an=gl.getAttribLocation(P,'n');gl.enableVertexAttribArray(av);gl.enableVertexAttribArray(an);
var U={};['VP','M','col','eye','glow','far'].forEach(function(k){U[k]=gl.getUniformLocation(P,k)});
function buffer(a){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return{b:b,n:a.length/6}}
var G={};Object.keys(MESH).forEach(function(k){G[k]=Object.keys(MESH[k]).map(function(m){var g=buffer(MESH[k][m]);g.m=m;return g})});

// 행렬: 옮기기·키우기·돌리기(x 다음 y 다음 z)
function model(x,y,z,s,ry,rx,rz){ry=ry||0;rx=rx||0;rz=rz||0;var a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
return[s*c*e,s*c*f,-s*d,0,s*(b*d*e-a*f),s*(b*d*f+a*e),s*b*c,0,s*(a*d*e+b*f),s*(a*d*f-b*e),s*a*c,0,x,y,z,1]}
function part(g,M,col,glow){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.vertexAttribPointer(av,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(U.M,false,M);gl.uniform3fv(U.col,col);gl.uniform1f(U.glow,glow||0);gl.drawArrays(gl.TRIANGLES,0,g.n)}
function draw(name,M,over){G[name].forEach(function(g){var o=over&&over[g.m];part(g,M,o?o[0]:COLOR[g.m]||RED,o?o[1]:0)})}

// 전선: 점들을 부드럽게 잇는 관
function tube(pts,r){var path=[],i,j,k;function at(i){return pts[Math.max(0,Math.min(pts.length-1,i))]}
for(i=0;i<pts.length-1;i++){for(j=0;j<14;j++){var t=j/14,p=[0,0,0];for(k=0;k<3;k++){var a=at(i-1)[k],b=at(i)[k],c=at(i+1)[k],d=at(i+2)[k];p[k]=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}path.push(p)}}path.push(pts[pts.length-1]);
var rings=path.map(function(p,i){var a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),s=unit(cross(t,Math.abs(t[2])>.9?[0,1,0]:[0,0,1])),u=cross(s,t),o=[];for(var j=0;j<=10;j++){var q=j/10*Math.PI*2,n=[0,1,2].map(function(k){return s[k]*Math.cos(q)+u[k]*Math.sin(q)});o.push([p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r,n[0],n[1],n[2]])}return o});
var out=[];for(i=0;i<rings.length-1;i++){for(j=0;j<10;j++){[rings[i][j],rings[i+1][j],rings[i+1][j+1],rings[i][j],rings[i+1][j+1],rings[i][j+1]].forEach(function(v){out.push.apply(out,v)})}}return out}
function unit(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot3(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}

var STEP=30,FLOOR=-4.4,I=model(0,0,0,1);
var floor=buffer(tube([[-30,FLOOR,0],[0,FLOOR,-1],[STEP,FLOOR,-1],[2*STEP,FLOOR,-1],[3*STEP,FLOOR,-1],[4*STEP,FLOOR,-1],[5*STEP,FLOOR,-1],[6*STEP,FLOOR,-1],[6*STEP+30,FLOOR,-1]],.14));
var LEAD=[[STEP-14,FLOOR,-.6],[STEP-8,FLOOR,0],[STEP-5,-2.2,0],[STEP-4,0,0],[STEP-2.3,0,0]],lead1=buffer(tube(LEAD,.3));
var dyn=gl.createBuffer();

var portrait=false,W=1,H=1;
function size(){var k=Math.min(2,devicePixelRatio||1);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*k;canvas.height=H*k;gl.viewport(0,0,canvas.width,canvas.height);portrait=W<H*1.1}
addEventListener('resize',size);size();

// 장면마다 담아야 할 크기(w,h), 화면에서 놓을 곳(cx,cy: 0~1), 보는 각
function view(i){var p=portrait,a=p?{cx:.5,cy:.64,fw:.92,fh:.5}:{cx:.65,cy:.54,fw:.62,fh:.76};
var v=[p?{w:12,h:12,yaw:-.3,pit:.6,cy:.62,fh:.4}:{w:17,h:11,yaw:-.35,pit:.65,cy:.56},{w:8,h:6,yaw:-.35,pit:.22},{w:8,h:7,yaw:-.5,pit:.25},{w:9,h:5,yaw:-.45,pit:.3},p?{w:11,h:15,yaw:0,pit:.12,cy:.66,fh:.56}:{w:17,h:8,yaw:-.1,pit:.12,cx:.65},p?{w:10,h:10,yaw:0,pit:.3,cy:.5,fh:.44}:{w:17,h:7,yaw:0,pit:.35,cx:.5,fw:.9,cy:.52,fh:.6},p?{w:10,h:10,yaw:-.2,pit:.3,cy:.74,fh:.4}:{w:14,h:8,yaw:-.2,pit:.3}][i];
for(var k in a){if(v[k]===undefined){v[k]=a[k]}}
var t=Math.tan(15*Math.PI/180),asp=W/H;v.d=Math.max(v.h/(2*t*v.fh),v.w/(2*t*asp*v.fw));v.x=i*STEP;return v}
var cam={eye:[0,0,20],vp:null};
function look(a,b,u,mx,my){var L=function(k){return a[k]+(b[k]-a[k])*u};var yaw=L('yaw')+mx*.18,pit=L('pit')+my*.1,d=L('d'),T=[L('x'),0,0];
var z=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],x=unit(cross([0,1,0],z)),y=cross(z,x),e=[T[0]+z[0]*d,T[1]+z[1]*d,T[2]+z[2]*d];
var f=1/Math.tan(15*Math.PI/180),asp=W/H,n=.5,far=200,ox=2*L('cx')-1,oy=1-2*L('cy');
var V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot3(x,e),-dot3(y,e),-dot3(z,e),1],Pm=[f/asp,0,0,0,0,f,0,0,-ox,-oy,-(far+n)/(far-n),-1,0,0,-2*far*n/(far-n),0],o=[],i,j;
for(j=0;j<4;j++){for(i=0;i<4;i++){o[j*4+i]=Pm[i]*V[j*4]+Pm[4+i]*V[j*4+1]+Pm[8+i]*V[j*4+2]+Pm[12+i]*V[j*4+3]}}
cam.eye=e;cam.vp=o;cam.d=d}
function screen(p){var m=cam.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w+1)/2*W,(1-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w)/2*H]}

var mx=0,my=0,sx=0,sy=0,since=[0,null,null,null,null,null,null],pins=[].slice.call(document.querySelectorAll('.pin')),chips=[].slice.call(document.querySelectorAll('.chip'));
var spin=[0,0,0,0,0,0,0],drag=null,now_=0,open_=true,out=[],ripple={x:0,z:0,t:-9},pulse=-9,burst=-9,burstAt=0,cur=0;
var HINT=['눌러서 물결 · 끌면 돌아갑니다','플러그를 눌러 보세요','눌러서 덮개 여닫기','카드를 눌러 빼고 꽂기','서버를 눌러 연결','자리를 눌러 보세요','눌러서 모두 켜기'];
addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&!calm.matches){mx=e.clientX/W-.5;my=e.clientY/H-.5}if(drag){var d=e.clientX-drag.x;if(Math.abs(d)>5){drag.moved=true}if(drag.moved&&cur<6){spin[cur]=drag.a-d/W*3}}});
canvas.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,a:spin[cur],moved:false}});
addEventListener('pointercancel',function(){drag=null});
addEventListener('pointerup',function(e){var d=drag;drag=null;if(d&&!d.moved&&Math.abs(e.clientY-d.y)<6){tap(e.clientX,e.clientY)}});
function seat(n){return portrait?[(n%2?2.4:-2.4),n<2?1.2:-2.8]:[-6+n*4,-1.4]}
function near(pts,x,y){var best=0,dist=1e9;pts.forEach(function(p,i){var s=screen(p),d=Math.hypot(s[0]-x,s[1]-y);if(d<dist){dist=d;best=i}});return best}
function tap(x,y){var t=now_/1000;
if(cur===0){ripple={x:(x/W-.5)*13,z:(y/H-.55)*9,t:t}}
if(cur===1){pulse=t}
if(cur===2){open_=!open_}
if(cur===3){var k=near([0,1,2,3,4,5,6,7].map(function(k){return[3*STEP+(-3.05+k*.76)*1.1,0,.8]}),x,y);out[k]=!out[k]}
if(cur===4){var want=portrait?x>W/2:y>screen([4*STEP-5.8,2.1,0])[1];if(want!==on){$('swap').click()}}
if(cur===5){burst=t;burstAt=near(pins.map(function(el,n){return[5*STEP+seat(n)[0],seat(n)[1],0]}),x,y)}
if(cur===6){burst=t}}
function ease(p){p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)}
var PEOPLE=276,order=[];
function crowd(cols){var rows=PEOPLE/cols,o=[];for(var x=0;x<cols;x++){for(var y=0;y<rows;y++){o.push([x,y,(x+1)*(x+1)+(y-rows/2)*(y-rows/2)])}}return o.sort(function(a,b){return a[2]-b[2]})}
var wide=crowd(23),tall=crowd(12),lit=0,plugY=0,last=0;

function frame(now){requestAnimationFrame(frame);
var dt=Math.min(.05,(now-last)/1000);last=now;now_=now;
var p=Math.max(0,Math.min(6,scrollY/(document.querySelector('section').offsetHeight||1))),i=Math.min(5,Math.floor(p)),still=calm.matches,T=still?0:now/1000;
cur=Math.round(p);if($('hint').textContent!==HINT[cur]){$('hint').textContent=HINT[cur]}
if(since[cur]===null){since[cur]=now}
function age(k){return still?99:since[k]===null?0:(now-since[k])/1000}
sx+=(mx-sx)*.06;sy+=(my-sy)*.06;
var A=view(i),B=view(i+1);A.yaw+=spin[i];B.yaw+=spin[i+1];var move=1-ease(p-5);look(A,B,still?Math.round(p-i):ease(p-i),sx*move,sy*move);
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U.VP,false,cam.vp);gl.uniform3fv(U.eye,cam.eye);gl.uniform1f(U.far,cam.d);
if(!(portrait&&p>5.5)){part(floor,I,RED,.5)}

var t=now/1000;
// 0 모토: 눌린 자리에서 물결이 퍼지는 판
if(p<1){for(var gx=-8;gx<=8;gx++){for(var gz=-5;gz<=5;gz++){var cx=gx*.8,cz=gz*.8,r=Math.hypot(cx-ripple.x,cz-ripple.z),age0=t-ripple.t,hit=Math.max(0,1-Math.abs(r-age0*6))*Math.max(0,1-age0/2),h=still?0:Math.max(0,Math.sin(r*1.1-T*1.6))*.35+hit*1.6,warm=Math.min(1,h*1.3);
part(G.cube[0],model(cx,-2.2+h/2,cz,.62,0,0,0),[.14+warm*.75,.15-warm*.07,.165-warm*.165],warm*.5)}}}
// 1 전기: 누르면 전선을 따라 불빛이 흐른다
if(p>.2&&p<2){var age1=t-pulse,j=Math.max(0,1-age1);part(lead1,I,RED,.15+j*.3);draw('plug',model(STEP+Math.sin(age1*40)*j*.15,Math.sin(T*1.3)*.1,0,2,Math.sin(T*.6)*.12))
if(age1<1){var u=age1*(LEAD.length-1),n=Math.min(LEAD.length-2,Math.floor(u)),f=u-n,q=[0,1,2].map(function(k){return LEAD[n][k]+(LEAD[n+1][k]-LEAD[n][k])*f});part(G.cube[0],model(q[0],q[1],q[2],.8,age1*6,age1*4),[1,.55,.4],1)}}
// 2 카드: 덮개가 들리며 칩이 보인다
if(p>1.5&&p<3.5){lift+=((open_&&age(2)>.4?1:0)-lift)*(still?1:.07);var o=lift,x=2*STEP,ry=Math.sin(T*.5)*.18-.15;
draw('card',model(x,-1.1,0,1.1,ry));draw('shroud',model(x-o*.5,-1.1+o*2.4,o*.9,1.1,ry))}
// 3 서버: 카드 8장이 꽂힌다. 누른 카드는 빠진다
if(p>2.5&&p<4.5){var x3=3*STEP,a=age(3);draw('srv',model(x3,0,0,1.1));
for(var k=0;k<8;k++){pull[k]=(pull[k]||0)+((out[k]?1:0)-(pull[k]||0))*(still?1:.1);var q=Math.min(ease((a-.3-k*.14)/.7),1-pull[k]),cx=x3+(-3.05+k*.76)*1.1;
if(q<.995){draw('card',model(cx+.05,(1-q)*1.1,.6+(1-q)*2.6,.24,Math.PI/2,0,Math.PI/2))}
part(G['slot'+k][0],model(x3,0,0,1.1),q>=.995?RED:DARK,q>=.995?1:0)}}
// 4 사람
if(p>3.5&&p<5.5){var x4=4*STEP,want=on?276:123,shown=ease((age(4)-.2)/1.2)*want;
lit+=Math.max(-240*dt,Math.min(240*dt,shown-lit));if(still){lit=want}
var rack=function(n,y0,active,color){for(var s=0;s<n;s++){var M=portrait?model(x4+(n===3?-2.7:2.7),y0-s*.6,0,.56):model(x4-5.8,y0-s*.66,0,.62);draw('srv',M);for(var k=0;k<8;k++){part(G['slot'+k][0],M,active?color:DARK,active?1:0)}}};
rack(3,portrait?6.6:3.5,!on,GRAY);rack(6,portrait?6.6:.7,on,RED);
var list=portrait?tall:wide,cols=portrait?12:23,rows=PEOPLE/cols,gap=portrait?.62:.5,x0=portrait?x4-(cols-1)*gap/2:x4-2.1,y1=portrait?1.9:2.9;
for(var k=0;k<PEOPLE;k++){var c=list[k],isLit=k<lit;
part(G.person[0],model(x0+c[0]*gap,y1-c[1]*(portrait?.4:.52),portrait?c[1]*.04:0,portrait?.46:.5),isLit?(on?RED:GRAY):DARK,isLit?.6:0)}
var ty=on?1:0;plugY+=(ty-plugY)*(still?1:.1);
var py=portrait?4.2:2.85+(-2.95)*plugY,px=portrait?x4-2.7+5.4*plugY:x4-9.2;
if(!portrait){var pts=tube([[x4-18,FLOOR,-1],[x4-12,FLOOR,0],[x4-10.8,py,0],[x4-10,py,0]],.14);gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.DYNAMIC_DRAW);part({b:dyn,n:pts.length/6},I,on?RED:GRAY,.3);
draw('plug',model(px,py,0,.72),{red:[on?RED:GRAY,.2]})}}
// 5 고객사: 누른 자리는 불빛이 깜빡인다
if(p>4.5){pins.forEach(function(el,n){var x=5*STEP+seat(n)[0],y=seat(n)[1],S=model(x,y+.65,0,.42),blink=burstAt===n&&t-burst<1.5&&Math.sin(t*18)<0;
draw('pad',model(x,y,0,.9),{lamp:[blink?DARK:RED,blink?0:.9]});draw('srv',S);for(var k=0;k<8;k++){part(G['slot'+k][0],S,blink?DARK:RED,blink?0:1)}
var at=screen([x,y+2.5,0]);el.style.left=at[0]+'px';el.style.top=(at[1]-30)+'px';el.style.display=Math.abs(p-5)<.06?'block':'none'})}
else{pins.forEach(function(el){el.style.display='none'})}
// 6 서버는 가만히 있고, 불빛만 카드 사이를 좌우로 오간다. 누르면 잠깐 모두 켜진다
if(p>5.3){var x6=6*STEP,all=t-burst<1.5,at=still?3.5:3.5+3.5*Math.sin(T*1.6),S=model(x6,0,0,1.1);draw('srv',S);
for(var k=0;k<8;k++){var near6=all||still?1:Math.max(0,1-Math.abs(k-at)/2.2);part(G['slot'+k][0],S,[.13+.76*near6,.135-.053*near6,.15-.15*near6],near6)}
var ends=portrait?[[-3.6,2.6],[3.6,3.2],[-4,-1.6],[4,-1.2]]:[[-6,3],[6,3.6],[-6.5,-2],[6.5,-1.6]];
ends.forEach(function(c,n){var on6=all?1:still?.5:Math.pow(.5+.5*Math.sin(T*1.6-n*1.57),2),key=(portrait?'p':'w')+n;
if(!wires[key]){wires[key]=buffer(tube([[x6+c[0],c[1],0],[x6+c[0]*.6,c[1]*.75,.4],[x6+(n%2?3:-3),c[1]>0?.55:-.55,.3]],.035))}
part(wires[key],I,[.25+.65*on6,.26-.18*on6,.28-.28*on6],on6*.8);
var sp=screen([x6+c[0],c[1],0]),el=chips[n];el.style.left=Math.max(70,Math.min(W-70,sp[0]))+'px';el.style.top=sp[1]+'px';el.style.display=Math.abs(p-6)<.06?'block':'none'})}
else{chips.forEach(function(el){el.style.display='none'})}
}
requestAnimationFrame(frame);
})();
