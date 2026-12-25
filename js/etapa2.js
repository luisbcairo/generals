// ---------- etapa 2: tipos de dano, suporte, transporte, ocupação, muros, minas e captura ----------
Object.assign(U,{
 med:{n:'Médico',c:300,t:8,hp:80,vel:64,r:7,vis:6,cura:'inf'},
 rep:{n:'Caminhão-oficina',c:500,t:12,hp:240,vel:80,r:13,vis:5,cura:'vei'},
 apc:{n:'Transporte',c:550,t:11,hp:380,vel:105,r:15,vis:7,dmg:7,alc:4,rec:.3,vagas:6},
 fur:{n:'Sabotador',c:600,t:14,hp:100,vel:70,r:7,vis:7,dmg:70,alc:3,rec:1.6,furtivo:1}
});
Object.assign(B,{
 mur:{n:'Muro',c:80,t:4,hp:700,s:1,vis:2},
 bun:{n:'Casa ocupada',hp:900,s:2,vis:8,dmg:8,alc:6.5,rec:.6,aa:1}
});
const INFANTARIA=new Set(['fuz','fog','eng','ati','med','fur','her']);
for(const k of ['tor','taa','hel','bug'])(B[k]||U[k]).det=6;
// armadura e tipo de arma
let ARMADURA=k=>INFANTARIA.has(k)?'inf':['col','bug','hel','apc','rep','dro'].includes(k)?'lev':k==='tan'||k==='art'?'pes':'est';
const ARMA={fuz:'bala',bug:'bala',hel:'bala',tor:'bala',apc:'bala',dro:'bala',bun:'bala',ati:'precisa',fog:'perf',taa:'perf',tan:'canhao',art:'explosivo',fur:'explosivo',her:'explosivo'};
const MULT={bala:{inf:1,lev:.8,pes:.35,est:.35},precisa:{inf:2,lev:.4,pes:.15,est:.15},perf:{inf:.5,lev:1.3,pes:1.6,est:1.2},canhao:{inf:.7,lev:1.25,pes:1,est:1},explosivo:{inf:1.3,lev:1,pes:.8,est:1.7}};
const PONTOS0=[[18,34],[46,30],[32,18]],CASAS0=[[24,42],[40,22],[22,12],[42,54]];
let pontos=[],armadilhas=[];
function criaPontos(){
 pontos=PONTOS0.map(([x,y])=>({tipo:'ponto',x:(x+.5)*T,y:(y+.5)*T,dono:-1,prog:0,r:70}))
  .concat(CASAS0.map(([x,y])=>({tipo:'casa',casa:1,cx:x,cy:y,x:(x+1)*T,y:(y+1)*T,r:T,bun:null,hp:1})));
 armadilhas=[];
}
let oculto=e=>e.u&&U[e.k].furtivo&&!(e.revelado>0)&&!e.detectado;
function deteccao(){
 const det=ents.filter(e=>(def(e).det||e.k==='her')&&e.hp>0);
 for(const e of ents)if(e.u&&U[e.k].furtivo)e.detectado=det.some(d=>inimigo(d.t,e.t)&&dist(d,e)<(def(d).det||5)*T)||ents.some(o=>inimigo(o.t,e.t)&&dist(o,e)<2*T);
 for(const m of armadilhas)m.vista=m.t===0||det.some(d=>d.t===0&&dist(d,m)<5*T);
}
// transporte e casas
function cabe(c,e){return INFANTARIA.has(e.k)&&e.k!=='eng'&&(c.t===undefined||!inimigo(c.t,e.t))&&(c.casa?(!c.bun||c.bun.t===e.t&&c.bun.dentro.length<5):(c.dentro||[]).length<U.apc.vagas)}
function entra(e,c){
 let dono=c;
 if(c.casa){if(!c.bun){c.bun=predio('bun',e.t,c.cx,c.cy,true);c.bun.dentro=[];mapaOcup()}dono=c.bun}
 (dono.dentro=dono.dentro||[]).push(e);e.alvo=e.guia=e.mina=null;e.cam=null;e.ordens=[];e.ordem='parado';
 ents.splice(ents.indexOf(e),1);sel=sel.filter(s=>s!==e);painel();som('ordem');
}
function desembarca(c){
 const lista=c.dentro||[];c.dentro=[];
 lista.forEach((u,i)=>{const a=i*1.1,d=c.r+14;u.x=c.x+Math.cos(a)*d;u.y=c.y+Math.sin(a)*d;
  if(ocup[(u.y/T|0)*N+(u.x/T|0)]&&c.b){const s=saida(c);u.x=s.x+i*4;u.y=s.y}ents.push(u)});
 if(c.k==='bun'){c.hp=0;const p=pontos.find(p=>p.bun===c);if(p)p.bun=null}
 painel();
}
function aoMorrer(e){ // quem estava dentro sai ferido
 if(!e.dentro||!e.dentro.length)return;
 const l=e.dentro;e.dentro=[];l.forEach((u,i)=>{u.x=e.x+Math.cos(i*1.3)*(e.r+10);u.y=e.y+Math.sin(i*1.3)*(e.r+10);u.hp*=.5;ents.push(u)});
}
function cura(e,dt){
 const tipo=U[e.k].cura;let alvo=null,md=1e9;
 for(const o of ents)if(o.t===e.t&&o!==e&&o.u&&o.hp<o.max&&(tipo==='inf')===INFANTARIA.has(o.k)){const d=dist(e,o);if(d<md){md=d;alvo=o}}
 if(alvo&&md<4*T){alvo.hp=Math.min(alvo.max,alvo.hp+(tipo==='inf'?16:28)*dt);e.curando=alvo}else{e.curando=null;
  if(alvo&&md<7*T&&e.ordem==='parado'){ir(e,alvo.x,alvo.y);e.ordem='mover'}}
}
function passoMapa(dt){
 for(const p of pontos){
  if(p.casa){if(p.bun&&p.bun.hp<=0)p.bun=null;continue}
  const q=fac.map(()=>0);for(const e of ents)if(e.u&&!U[e.k].voa&&e.hp>0&&dist(e,p)<p.r)q[e.t]++;
  const presentes=q.map((n,i)=>n?i:-1).filter(i=>i>=0),t=presentes.length&&presentes.every(i=>!inimigo(i,presentes[0]))?presentes[0]:-1;
  if(t>=0&&t!==p.dono){if(p.tomando!==t){p.tomando=t;p.prog=0}p.prog+=dt/6;if(p.prog>=1){p.dono=t;p.prog=0;if(t===0){avisar('Posto capturado: +8 créditos por segundo');som('pronto')}else avisar('O inimigo capturou um posto')}}
  else p.prog=Math.max(0,p.prog-dt/6);
  if(p.dono>=0)din[p.dono]+=8*dt*(p.dono?DIF[dif].renda:1);
 }
 for(const m of armadilhas){
  const v=ents.find(e=>e.u&&inimigo(e.t,m.t)&&!U[e.k].voa&&e.hp>0&&dist(e,m)<24);
  if(v){m.fim=1;for(const o of ents)if(inimigo(o.t,m.t)&&dist(o,m)<50+o.r)ferir(o,220,{t:m.t,xp:0,nv:0,hp:0});fx.push({x:m.x,y:m.y,v:.35,m:'#fb5',r:42,cheio:1})}
 }
 armadilhas=armadilhas.filter(m=>!m.fim);
}
