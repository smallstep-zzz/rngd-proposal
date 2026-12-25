// shortcut: 렌더러 앞부분은 rebuild4.js와 같다. 세 번째 페이지가 생기면 gl.js로 뺀다.
(function(){'use strict';
var $=function(i){return document.getElementById(i)},calm=matchMedia('(prefers-reduced-motion: reduce)');
var RED=[.886,.082,0],LIGHT=[.82,.83,.86],MID=[.3,.31,.34],DARK=[.12,.125,.14];
var COLOR={red:RED,pcb:[.045,.13,.11],chip:[.5,.53,.6],dark:[.06,.065,.075],gold:[.83,.64,.28],alu:[.68,.7,.74]};
var secs=[].slice.call(document.querySelectorAll('section')),pick={mem:0};
var TEXT={mem:['모델 가중치와 입출력, 결과를 담습니다.\n가장 크고 비교적 저렴합니다.','지금 계산할 조각과 중간 결과를 둡니다.\nHBM3보다 빠르고 상대적으로 고가입니다.','레인 곁에 두는 고가의 메모리입니다.\n가중치 TRF: 슬라이스당 64KiB\n편향 VRF: 슬라이스당 8KiB']};
function choose(name,i){pick[name]=i;[].forEach.call(document.querySelectorAll('[data-pick='+name+']'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.i===i))});
if(TEXT[name]){$(name+'text').textContent=TEXT[name][i]}
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pick]');if(b){choose(b.dataset.pick,+b.dataset.i)}});
choose('mem',0);

var canvas=$('gl'),gl=canvas.getContext('webgl',{antialias:true});
if(!gl){return}
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var P=gl.createProgram();
gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec3 v,n;uniform mat4 VP,M;varying vec3 N,W;void main(){vec4 w=M*vec4(v,1.);W=w.xyz;N=mat3(M)*n;gl_Position=VP*w;}'));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform vec3 col,eye;uniform float glow,far;varying vec3 N,W;void main(){vec3 n=normalize(N),v=normalize(eye-W);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.4,.8,.6)),r=reflect(-v,n);float d=max(dot(n,l),0.),f=max(dot(n,normalize(vec3(.8,.1,.4))),0.),s=pow(max(dot(r,l),0.),24.),rim=pow(1.-max(dot(n,v),0.),3.),env=smoothstep(-.2,.9,r.y);vec3 c=col*(.34+.62*d+.22*f+.2*env)+s*.4+rim*.16+env*.05;c=mix(c,col*1.25+.08,glow);gl_FragColor=vec4(mix(c,vec3(.043),smoothstep(far*1.25,far*3.,length(eye-W))),1.);}'));
gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){return}
gl.useProgram(P);gl.enable(gl.DEPTH_TEST);gl.clearColor(.043,.043,.043,1);
var av=gl.getAttribLocation(P,'v'),an=gl.getAttribLocation(P,'n');gl.enableVertexAttribArray(av);gl.enableVertexAttribArray(an);
var U={};['VP','M','col','eye','glow','far'].forEach(function(k){U[k]=gl.getUniformLocation(P,k)});
var G={};['cube','card','shroud'].forEach(function(k){G[k]=Object.keys(MESH[k]).map(function(m){var a=MESH[k][m],b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return{b:b,n:a.length/6,m:m}})});
function mat(x,y,z,sx,sy,sz){return[sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1]}
function part(g,M,col,glow){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.vertexAttribPointer(av,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(U.M,false,M);gl.uniform3fv(U.col,col);gl.uniform1f(U.glow,glow||0);gl.drawArrays(gl.TRIANGLES,0,g.n)}
// 상자 하나: 자리, 크기, 켜짐(0~1)
function box(x,y,z,sx,sy,sz,on,off){on=Math.max(0,Math.min(1,on));var b=off||DARK;part(G.cube[0],mat(x,y,z,sx,sy,sz),[b[0]+(RED[0]-b[0])*on,b[1]+(RED[1]-b[1])*on,b[2]+(RED[2]-b[2])*on],on*.55)}
function unit(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot3(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
var portrait=false,W=1,H=1;
function size(){var k=Math.min(2,devicePixelRatio||1);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*k;canvas.height=H*k;gl.viewport(0,0,canvas.width,canvas.height);portrait=W<H*1.1}
addEventListener('resize',size);size();

var ov=$('ov'),ctx=ov.getContext('2d');
function sizeOv(){var k=Math.min(2,devicePixelRatio||1);ov.width=W*k;ov.height=H*k;ctx.setTransform(k,0,0,k,0,0)}
addEventListener('resize',sizeOv);sizeOv();
var cam={};
function setCam(T,d,yaw,pit,cx,cy){var z=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],x=unit(cross([0,1,0],z)),y=cross(z,x),e=[T[0]+z[0]*d,T[1]+z[1]*d,T[2]+z[2]*d];
var f=1/Math.tan(15*Math.PI/180),n=d*.15,far=d*60,ox=2*cx-1,oy=1-2*cy;
var V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot3(x,e),-dot3(y,e),-dot3(z,e),1],Pm=[f/(W/H),0,0,0,0,f,0,0,-ox,-oy,-(far+n)/(far-n),-1,0,0,-2*far*n/(far-n),0],o=[],i,j;
for(j=0;j<4;j++){for(i=0;i<4;i++){o[j*4+i]=Pm[i]*V[j*4]+Pm[4+i]*V[j*4+1]+Pm[8+i]*V[j*4+2]+Pm[12+i]*V[j*4+3]}}
cam={e:e,vp:o,d:d}}
function screen(p){var m=cam.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w+1)/2*W,(1-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w)/2*H]}
function text(t,p,size,color){var s=screen(p);ctx.font='600 '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color||'#fff';ctx.fillText(t,s[0],s[1])}

// 칩 안의 자리: 칩(클러스터 2) > PE 8 > 슬라이스 64 > 레인 8
var CX=.3,PITCH=.031,S=.028;
function peAt(c,p){return[CX+(c?.31:-.31)+((p%2)-.5)*.27,(.5-Math.floor(p/2))*.27]}
function sliceAt(pe,i){var o=peAt(pe>>2,pe%4);return[o[0]+(i%8-3.5)*PITCH,o[1]+(3.5-Math.floor(i/8))*PITCH]}
var HERO=1*8+3; // 첫 PE의 둘째 줄, 넷째 칸
var hero=sliceAt(0,HERO);
// 장면 0~8의 시점: 볼 곳, 담을 폭과 높이, 각도
var nb=[hero[0]+PITCH/2,hero[1]-PITCH/2];
var KEY=[[0,0,0,7.4,4.2,-.45,.25],[CX,0,.26,1.45,1.3,-.3,.3],[CX,0,.3,1.3,.75,-.15,.2],[peAt(0,0)[0],peAt(0,0)[1],.31,.29,.29,-.2,.2],
[hero[0],hero[1],.33,S*1.25,S*1.12,-.18,.18],[hero[0],hero[1],.33,S*1.3,S*1.1,0,0],[nb[0],nb[1],.33,PITCH*2.15,PITCH*2.1,0,0],[peAt(0,0)[0],peAt(0,0)[1],.32,.28,.28,-.2,.25],[CX,0,.3,1.34,.8,-.3,.35]];
function view(i){var k=KEY[i],p=portrait,fw=p?.9:.5,fh=p?.48:.76,t=Math.tan(15*Math.PI/180);
return{T:[k[0],k[1],k[2]],d:Math.max(k[4]/(2*t*fh),k[3]/(2*t*(W/H)*fw)),yaw:k[5],pit:k[6],cx:p?.5:.69,cy:p?.69:.54}}
function journeyCam(p,add){var i=Math.min(7,Math.floor(p)),u=p-i,A=view(i),B=view(i+1),d=A.d*Math.pow(B.d/A.d,u);
// 확대·축소 속도에 맞춰 시선을 옮겨야 보던 것이 화면에서 벗어나지 않는다
var f=Math.abs(B.d-A.d)>1e-6?(d-A.d)/(B.d-A.d):u,L=function(a,b){return a+(b-a)*u};
setCam([0,1,2].map(function(n){return A.T[n]+(B.T[n]-A.T[n])*f}),d,L(A.yaw,B.yaw)+add,L(A.pit,B.pit),L(A.cx,B.cx),L(A.cy,B.cy))}

function clamp(v){return Math.max(0,Math.min(1,v))}
function ease(v){v=clamp(v);return v*v*(3-2*v)}
// 뚜껑: t만큼 위로 들리며 작아져 사라진다
function lid(x,y,z,w,h,th,t,col){if(t>=.995){return}var k=1-t*t*t;box(x,y+t*h*.85,z+t*w*.5,w*k,h*k,th*k,0,col||MID)}
function rnd(n){var v=Math.sin(n*12.9898)*43758.5453;return v-Math.floor(v)}
// 개념용 숫자: 가중치와 편향은 고정, 입력만 타일마다 바뀐다
function xv(n,k){return 1+Math.floor(rnd(n*3+k+1)*4)}
function wv(l,k){return Math.floor(rnd(l*7+k*13+5)*7)-3}
function bv(l){return Math.floor(rnd(l*31+2)*9)-4}
function lane(n,l){var p=[0,1,2].map(function(k){return xv(n,k)*wv(l,k)}),z=p[0]+p[1]+p[2];return{p:p,z:z,y:Math.max(0,z+bv(l))}}

var CYCLE=4.8,LOAD=2.6,loadedAt=null;
// W와 b는 처음 한 번만 올린다(load 0~1). 그다음에 움직이는 것은 SRAM에서 오는 x와 그 연산뿐이다.
// 옆 슬라이스도 같은 박자로 계산한다. offset은 입력 값만 다르게 한다
function detail(sx,sy,px,T,offset,load,names){var h=S/2,t=Math.max(0,T/CYCLE),n=Math.floor(t)+offset,f=load<1?0:t%1,cell=px/8,fs=Math.min(17,cell*.27),num=fs>=8.5;
function at(u,v){return[sx+u*h,sy+v*h,.3345]}
function c(u,v,wu,hv,on,col,t,dim){box(sx+u*h,sy+v*h,.333,wu*h,hv*h,S*.012,on,col);if(t!==undefined&&num){text(t,at(u,v),fs,dim?'#8d8f96':'#fff')}}
function frame(v,hv,col){box(sx,sy+v*h,.3322,2.06*h,hv*h,S*.008,0,col)}
box(sx,sy,.3315,S*1.02,S*1.02,S*.01,0,DARK);
// 공식의 순서대로 위에서 아래로: 레인의 x → TRF의 w → 합 → VRF의 +b → y
frame(0,.46,[.3,.32,.37]);frame(-.63,.18,[.42,.37,.17]);
for(var l=0;l<8;l++){var u=-.875+l*.25,r=lane(n,l),k;
box(sx+u*h,sy+.66*h,.332,.23*h,.66*h,S*.008,0,[.16,.17,.19]);
var onW=f>=.24&&f<.45,onS=f>=.45&&f<.62,onB=f>=.62&&f<.78,onY=f>=.78;
for(k=0;k<3;k++){var w=ease((load-k*.1-l*.01)/.3);if(w>0){c(u,.14-k*.14+(1-w)*.2,.2,.12,w<1?.9:onW?1:0,[.2,.21,.25],String(wv(l,k)),!onW&&w>=1)}}
var got=ease((load-.55-l*.01)/.35);if(got>0){c(u,-.63+(1-got)*.14,.2,.12,got<1||onB?1:0,[.3,.27,.14],(bv(l)<0?'':'+')+bv(l),!onB&&got>=1)}
if(load<1){continue}
var fall=ease(f/.2);
for(k=0;k<3;k++){var v=.86-k*.2;c(u,v+(1-fall)*.25,.21,.17,f<.24?.95:.3,MID,String(xv(n,k)))}
var sum=f>=.45,res=f>=.78;
c(u,-.39,.21,.17,onS?1:0,DARK,sum?String(r.z):undefined,!onS);
c(u,-.87,.21,.15,onY?1:res?.6:0,DARK,res?String(r.y):undefined)}
if(load<1&&num){text(load<.55?'가중치 W 올리기 · 한 번':'편향 b 올리기 · 한 번',at(0,-1.06),fs,'#ff5a45')}
if(num&&names){[['레인 x',.66],['TRF w',0],['Σ',-.39],['VRF +b',-.63],['y',-.87]].forEach(function(a){text(a[0],at(-1.2,a[1]),fs*.85,'#fff')});text('Contraction',at(-1.2,-.25),fs*.7,'#ff7a66');text('Engine',at(-1.2,-.31),fs*.7,'#ff7a66');text('Vector Engine',at(-1.2,-.76),fs*.7,'#e0b457')}}
// 레인 하나: 레인이 읽는 SRAM을 절반씩 나눠 쓴다. 한 절반으로 연산하는 동안 다른 절반은 DMA가 통째로 채우고, 끝나면 맞바꾼다
var LANE=3,PERIOD=3.6,ITEMS=8,laneAt=null;
function laneXY(){return[hero[0]+(-.875+LANE*.25)*S/2,hero[1]]}
function laneView(){var o=laneXY(),p=portrait,fw=p?.94:.5,fh=p?.5:.82,t=Math.tan(15*Math.PI/180),g=S*.24;
return{T:[o[0],o[1],.33],d:Math.max(2.55*g/(2*t*fh),2.6*g/(2*t*(W/H)*fw)),yaw:0,pit:0,cx:p?.5:.69,cy:p?.69:.54}}
function laneDetail(T){var o=laneXY(),g=S*.24,t=calm.matches?1.6:Math.max(0,T-(laneAt===null?0:laneAt))/PERIOD,n=Math.floor(t),f=t-n,act=n%2,hit=f>=.45&&f<.7,used=f>=.7;
function val(m,k){return 1+Math.floor(rnd(m*8+k+3)*9)}
function at(a,b){return[o[0]+a*g,o[1]+b*g,.3362]}
var unitPx=Math.abs(screen(at(.5,0))[0]-screen(at(-.5,0))[0]),fs=Math.max(11,Math.min(24,unitPx*.1));
function c(a,b,w,h,on,col,str,dim){box(o[0]+a*g,o[1]+b*g,.3352,w*g,h*g,g*.04,on,col);if(str!==undefined){text(String(str),at(a,b),fs,dim?'#8d8f96':'#fff')}}
box(o[0],o[1],.3325,2.5*g,2.5*g,g*.02,0,DARK);
var drop=ease((f-.1)/.22);
[0,1].forEach(function(u){var computing=u===act,cx=u?.62:-.62;
box(o[0]+cx*g,o[1]+.22*g,.3334,1.1*g,1.5*g,g*.008,computing?.3:0,[.24,.25,.29]);
text((u?'SRAM 버퍼 B':'SRAM 버퍼 A')+(computing?' · 연산 중':f<.1?' · 비우기':drop<1?' · DMA로 채움':' · 준비 완료'),at(cx,1.1),fs*.8,computing?'#ff5a45':'#c8c8c8');
// 값은 제자리에 있다. 여덟 칸이 한꺼번에 켜져 계산되고, 함께 어두워진다
for(var k=0;k<ITEMS;k++){var a=cx+(k%2-.5)*.46,y=.75-Math.floor(k/2)*.35;
if(computing){c(a,y,.4,.27,hit?1:used?.12:.5,MID,val(n,k),used)}
else if(f<.1){c(a,y,.4,.27,.1,MID,n?val(n-1,k):undefined,true)}
else if(drop>0){c(a,y+(1-drop)*.4,.4,.27,drop<1?.9:.5,MID,val(n+1,k))}
else{c(a,y,.4,.27,0,DARK)}}});
var from=act?.62:-.62;
c(from,-.63,1,.2,hit?1:.15,MID);
c(0,-.92,2.34,.32,hit?1:.3,MID,'레인 연산 · 한 묶음을 한번에')}
// 멀어지면 숫자 대신 흐르는 데이터로
function lanes(sx,sy,T,seed){var h=S/2;box(sx,sy,.3315,S,S,S*.01,0,DARK);for(var l=0;l<8;l++){for(var r=0;r<4;r++){var v=((T*1.4+rnd(seed*9+l)+r*.25)%1);box(sx+(-.875+l*.25)*h,sy+(.8-v*1.6)*h,.333,.18*h,.26*h,S*.012,rnd(seed+l*5+r)>.4?.9:.15,MID)}}}

function journey(p,T,pl){
if(pl<3){fillAt=null}
if(pl<5.3){loadedAt=null}else if(loadedAt===null&&pl>=5.55&&pl<6.45&&!calm.matches){loadedAt=T}
if(Math.abs(pl-5)>.8){laneAt=null}else if(laneAt===null&&Math.abs(pl-5)<.35){laneAt=T}
// 카드와 덮개
var I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
if(p<2.5){var far=ease((p-.3)/.7);G.card.forEach(function(g){if(g.m!=='chip'){part(g,I,(COLOR[g.m]||RED).map(function(v){return v*(1-far*.75)}))}});
var o=ease(p/.7);if(o<.999){var M=I.slice();M[13]=o*3.4;M[14]=o*1.6;G.shroud.forEach(function(g){part(g,M,COLOR[g.m]||RED)})}
box(CX,0,.17,1.24,1.24,.05,0,[.16,.17,.2]);[.47,-.47].forEach(function(y){box(CX,y,.215,1.04,.2,.04,0,DARK)})}
if(p<1.8&&p>.6&&Math.abs(p-1)<.35){text('HBM3',[CX,.47,.25],12,'#c8c8c8');text('HBM3',[CX,-.47,.25],12,'#c8c8c8')}
var open=ease((p-1.15)/.7);
for(var c=0;c<2;c++){var x=CX+(c?.31:-.31);box(x,0,.255,.57,.57,.03,0,[.2,.21,.24]);lid(x,0,.33,.57,.57,.02,open,[.55,.12,.07]);
if(Math.abs(p-1)<.3){text('클러스터 '+c,[x,0,.345],15)}}
if(p<1.15){return}
var zoomed=(p>2.3&&p<6.6);
for(var pe=0;pe<8;pe++){var at=peAt(pe>>2,pe%4),first=pe===0,popen=first?ease((p-2.35)/.6):ease((p-7.15)/.6);
if(zoomed&&!first&&p>3.3){continue}
box(at[0],at[1],.29,.255,.255,.012,0,MID);
if(popen<.995){lid(at[0],at[1],.33+(first?0:0),.255,.255,.008,popen,[.36,.37,.41]);if(Math.abs(p-2)<.3){text('PE '+pe,[at[0],at[1],.34],12)}}
if(popen<.01){continue}
for(var i=0;i<64;i++){var q=sliceAt(pe,i),isHero=first&&i===HERO,row=Math.floor(i/8),col=i%8;
var near=first&&(row===1||row===2)&&(col===3||col===4);
var px=0,a=screen([q[0]-S/2,q[1],.33]),b=screen([q[0]+S/2,q[1],.33]);px=Math.abs(b[0]-a[0]);
var m=screen([q[0],q[1],.33]);if(px>30&&(m[0]<-px||m[0]>W+px||m[1]<-px||m[1]>H+px)){continue}
var sopen=isHero?ease((p-3.3)/.6):near?ease((p-5.05)/.5):ease((p-6.15)/.6);
if(sopen<.01){box(q[0],q[1],.32,S,S,.004,isHero&&p>3.02?.9:0,[.2,.21,.24]);continue}
if(p<6.5&&(isHero||near)&&px>(isHero&&p<5.5?190:110)){ if(isHero&&pl<=4.5){fill(q[0],q[1],T,p)}else if(isHero&&pl<5.5){laneDetail(T)}else{var tb=T-(loadedAt===null?0:loadedAt+LOAD);if(isHero){detail(q[0],q[1],px,tb,0,loadedAt===null?1:clamp((T-loadedAt)/LOAD),true)}else{detail(q[0],q[1],px,tb,1+i%7,1,col===3)}}}
else if(px>26){lanes(q[0],q[1],T,pe*64+i)}
else{box(q[0],q[1],.32,S,S,.004,.5+.5*Math.sin(T*3+rnd(pe*64+i)*6.28),[.2,.21,.24])}
if(!isHero){lid(q[0],q[1],.337,S,S,.002,sopen,[.2,.21,.24])}else{lid(q[0],q[1],.34,S,S,.002,sopen,[.55,.12,.07])}}}}
// 슬라이스를 열면 레인 8개에 데이터가 차오른다
var fillAt=null;
function fill(sx,sy,T,p){if(fillAt===null&&p>3.6){fillAt=T}
var h=S/2,f=calm.matches?1:fillAt===null?0:clamp((T-fillAt)/1.8);box(sx,sy,.3315,S*1.02,S*1.02,S*.01,0,DARK);
// 레인 하나가 덩어리 하나. 4x2로 놓고 L0부터 차례로 켠다
for(var l=0;l<8;l++){var u=sx+(-.75+(l%4)*.5)*h,v=sy+(l<4?.48:-.48)*h,lit=f*8.5>l+.5;
box(u,v,.332,.46*h,.9*h,S*.008,0,[.16,.17,.19]);box(u,v,.3335,.4*h,.82*h,S*.014,lit?.95:.08,MID)
if(Math.abs(p-4)<.25){text('L'+l,[u,v,.3355],14,lit?'#fff':'#c8c8c8')}}}

var shown=0,last=0;
var STEP=30;
var REST=[
// 데이터 흐름: 아래(HBM3)에서 올라가 계산되고, 결과는 다시 내려와 저장된다. [높이, 너비, 칸 수, 이름]
function(x,T){var L=[[-2.7,6.4,8,'HBM3 48GB'],[0,4,6,'SRAM 256MB'],[2.7,2.6,4,'TRF · VRF · 레인']],GOLD=COLOR.gold;
L.forEach(function(v,n){var on=pick.mem===n?1:0,k=v[2],c=v[1]/k;
for(var i=0;i<k;i++){for(var j=0;j<k;j++){var busy=n===2&&!on&&(T*1.6+rnd(i*7+j))%1<.3;box(x+(i-(k-1)/2)*c,v[0],(j-(k-1)/2)*c,c*.86,.26,c*.86,on,busy?LIGHT:MID)}}
text(v[3],[x+4.3,v[0],0],15,on?'#ff5a45':'#c8c8c8')});
// 위로는 빨간 데이터, 아래로는 금색 결과
[[L[0],L[1],2.3],[L[1],L[2],1.45]].forEach(function(g){var lo=g[0][0]+.3,hi=g[1][0]-.3,z=g[2];
for(var k=0;k<4;k++){var f=(T*.45+k/4)%1;box(x-.75,lo+(hi-lo)*f,z,.34,.34,.34,1,RED);box(x+.75,hi-(hi-lo)*f,z,.34,.34,.34,0,GOLD)}});},
];
var REST_VIEW=[11,7.4,-.25,.34];
var spin=0,drag=null,cur=0;
canvas.addEventListener('pointerdown',function(e){drag={x:e.clientX,a:spin}});
addEventListener('pointermove',function(e){if(drag){spin=drag.a-(e.clientX-drag.x)/W*2}});
addEventListener('pointerup',function(){drag=null});addEventListener('pointercancel',function(){drag=null});
function frame(now){requestAnimationFrame(frame);
var N=secs.length-1,target=Math.max(0,Math.min(N,scrollY/(secs[0].offsetHeight||1))),dt=Math.min(.05,(now-last)/1000||0);last=now;
// 열리는 모습이 보이도록 스크롤보다 천천히 따라간다. 여러 장면을 건너뛰면 바로 옮긴다.
if(calm.matches){shown=Math.round(target)}else if(Math.abs(target-shown)>2.5){shown=target}else{shown+=Math.max(-dt*1.1,Math.min(dt*1.1,target-shown))}
if(Math.round(target)!==cur){cur=Math.round(target);spin=0}
var T=calm.matches?CYCLE*.74:now/1000,p=shown;
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);ctx.clearRect(0,0,W,H);
var pl=p,rest=pl>9.5;canvas.style.opacity=ov.style.opacity=clamp(Math.abs(pl-9.5)*3);
p=pl<=4?pl:pl<6?4+(pl-4)/2:pl-1;
if(!rest&&pl>4&&pl<6){var A=pl<5?view(4):laneView(),B=pl<5?laneView():view(5),u=ease(pl<5?pl-4:pl-5),d=A.d*Math.pow(B.d/A.d,u),m=(d-A.d)/(B.d-A.d||1),L=function(a,b){return a+(b-a)*u};
setCam([0,1,2].map(function(k){return A.T[k]+(B.T[k]-A.T[k])*m}),d,L(A.yaw,B.yaw)+spin,L(A.pit,B.pit),L(A.cx,B.cx),L(A.cy,B.cy))}
else if(!rest){journeyCam(Math.min(p,8),spin)}else{var v=REST_VIEW,t=Math.tan(15*Math.PI/180),fw=portrait?.92:.54,fh=portrait?.29:.72;
setCam([STEP,0,0],Math.max(v[1]/(2*t*fh),v[0]/(2*t*(W/H)*fw)),v[2]+spin,v[3],portrait?.5:.7,portrait?.72:.54)}
gl.uniformMatrix4fv(U.VP,false,cam.vp);gl.uniform3fv(U.eye,cam.e);gl.uniform1f(U.far,cam.d);
if(!rest){if(p<.6){box(0,-2.4,-.5,60,.09,.09,1)}journey(p,T,pl)}else{REST[0](STEP,T)}}
console.assert(lane(1,2).y===Math.max(0,[0,1,2].reduce(function(a,k){return a+xv(1,k)*wv(2,k)},bv(2))),'lane math');
requestAnimationFrame(frame);
})();
