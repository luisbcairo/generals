// ---------- biomas, gelo, lama e tempestades ----------
let bioma='campo',gelo=new Set(),lamas=[],carga={},proxRaio=5;
const temGelo=()=>bioma==='neve';
const _bloqueado2=bloqueado;
bloqueado=function(cx,cy){if(temGelo()&&!soRocha&&gelo.has(cy*N+cx)&&!ponteEm(cx,cy))return false;return _bloqueado2(cx,cy)};
const _mapaOcup3=mapaOcup;
mapaOcup=function(){_mapaOcup3();for(const i of gelo)gradeNav[i]=1};
const _montaMapa3=montaMapa;
montaMapa=function(){
 gelo=new Set();lamas=[];carga={};
 _montaMapa3();
 if(temGelo()){for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(agua(x,y))gelo.add(y*N+x)}
 if(bioma==='selva'||clima==='chuva'||clima==='tempestade')lamas=[[20,46],[43,17],[31,31],[14,28],[49,35],[26,16],[37,47]].filter(([x,y])=>!agua(x,y));
 const copas={neve:'#d5e6ea',deserto:'#8f7b3c',selva:'#1d5a2b'}[bioma];
 for(const o of cenario){if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry'&&copas){o.material=comNevoa(new THREE.MeshPhongMaterial({color:copas,flatShading:true,shininess:2}))}
  else if(o.geometry&&o.geometry.type==='PlaneGeometry'&&bioma!=='campo')o.material=new THREE.MeshPhongMaterial({color:{neve:'#aab9bd',deserto:'#8d7446',selva:'#1c2e17'}[bioma],shininess:1,specular:0})}
 pintaBioma();
};
function pintaBioma(){
 if(bioma!=='campo'){
  cg.globalCompositeOperation=bioma==='selva'?'multiply':'source-over';
  cg.fillStyle={neve:'rgba(232,240,246,.72)',deserto:'rgba(214,178,110,.66)',selva:'rgba(90,150,80,.75)'}[bioma];cg.fillRect(0,0,W,W);cg.globalCompositeOperation='source-over';
  for(let i=0;i<700;i++)mancha(rnd()*W,rnd()*W,20+rnd()*70,{neve:'255,255,255',deserto:'232,204,140',selva:'24,62,22'}[bioma],.25);
  if(temGelo())for(const i of gelo){const x=i%N*T,y=(i/N|0)*T;cg.fillStyle='rgba(150,205,228,.95)';cg.fillRect(x-1,y-1,T+2,T+2);cg.strokeStyle='rgba(255,255,255,.55)';cg.beginPath();cg.moveTo(x+rnd()*T,y);cg.lineTo(x+rnd()*T,y+T);cg.stroke()}
  else if(temAgua())for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(agua(x,y)){cg.fillStyle=bioma==='selva'?'#2d5e50':'#2f6a78';cg.fillRect(x*T-1,y*T-1,T+2,T+2)}
 }
 for(const [x,y] of lamas)for(let i=0;i<14;i++)mancha((x+rnd()*4-2)*T,(y+rnd()*4-2)*T,26+rnd()*20,'70,48,28',.55);
 chaoTex.needsUpdate=true;
}
const _limpaCena4=limpaCena;
limpaCena=function(){_limpaCena4();pintaBioma()};
const naLama=e=>lamas.some(([x,y])=>Math.hypot(e.x/T-x,e.y/T-y)<2.6);
const _anda=anda;
anda=function(e,dt){
 let k=1;const u=U[e.k];
 if(!u.voa&&!u.nav){
  if(!INFANTARIA.has(e.k)&&naLama(e))k*=.55;
  if(bioma==='neve'&&INFANTARIA.has(e.k))k*=.82;
  if(bioma==='deserto'&&!INFANTARIA.has(e.k))k*=1.12;
  if(bioma==='selva')k*=.92;
 }
 if(clima==='tempestade'&&u.nav)k*=.65;if(clima==='tempestade'&&u.aviao)k*=.8;
 const d=UT[e.t][e.k],v=d.vel;d.vel=v*k;const r=_anda(e,dt);d.vel=v;return r;
};
const PESADOS=new Set(['tan','art','apc','rep','col']);
function quebraGelo(e,dt){
 const i=(e.y/T|0)*N+(e.x/T|0);if(!gelo.has(i)||ponteEm(i%N,i/N|0))return;
 carga[i]=(carga[i]||0)+dt*(PESADOS.has(e.k)?1:0);
 if(carga[i]>.45){gelo.delete(i);const x=(i%N)*T,y=(i/N|0)*T;cg.fillStyle='#1d4054';cg.fillRect(x+1,y+1,T-2,T-2);chaoTex.needsUpdate=true;
  for(const o of ents)if(o.u&&!U[o.k].voa&&((o.y/T|0)*N+(o.x/T|0))===i){o.hp=0;if(!inimigo(o.t,0))avisar('O gelo quebrou: '+UT[o.t][o.k].n+' afundou')}
  fx.push({x:x+16,y:y+16,v:.5,m:'#bff',r:22});som('boom',.6)}
}
const _passo4=passo;
passo=function(dt){
 if(temGelo())for(const e of ents)if(e.u&&!U[e.k].voa&&e.hp>0)quebraGelo(e,dt);
 if(clima==='tempestade'){proxRaio-=dt;if(proxRaio<=0){proxRaio=2.5+Math.random()*5;
  const alvo=Math.random()<.3&&ents.length?ents[Math.random()*ents.length|0]:{x:Math.random()*W,y:Math.random()*W};
  const x=alvo.x+Math.random()*60-30,y=alvo.y+Math.random()*60-30;golpes.push({t:-1,x,y,em:.9,r:36,dano:90,relampago:1})}}
 _passo4(dt);
};
const _atmosfera=atmosfera;
atmosfera=function(dt){
 const c=clima;if(c==='tempestade')clima='chuva';_atmosfera(dt);clima=c;
 if(c==='tempestade'){sol.intensity*=.55;luzCeu.intensity*=.8;if(Math.random()<dt*.15){luzCeu.intensity=1.7;trovao()}}
 chuva.material.color.set(bioma==='neve'?'#ffffff':'#a9c4e0');
 if(c==='neblina'&&bioma==='deserto'&&cena.fog)nevoaAr.color.setRGB(.72,.6,.4);
};
function trovao(){if(ac&&!mudo){chiado(1.8,260,.5);tom(38,.05,1.2,.3,'sine')}}
