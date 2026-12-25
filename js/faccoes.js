// ---------- facções, melhorias, energia, superarma, som ----------
const FAC=[
 {n:'Aliança Boreal',cor:'#4b9cff',sup:'Canhão orbital',hp:1.12,c:1.12,t:1.1,vel:1,alc:.4,so:'ati'},
 {n:'Legião Rubra',cor:'#ff5a44',sup:'Chuva de foguetes',hp:.9,c:.85,t:.8,vel:1.1,alc:0,so:'bug'}
];
const UPG={bli:{n:'Blindagem',c:900,t:25},tel:{n:'Alcance',c:800,t:22},mun:{n:'Munição perfurante',c:1000,t:28}};
let fac=[0,1],UT,pesq,golpes=[],mira=false,mapa=0,grupos={},ultTecla={};
function montaTabelas(){
 UT=fac.map((_,t)=>{const F=FAC[fac[t]],o={};for(const k in U){const d={...U[k]};d.hp=Math.round(d.hp*F.hp);d.c=Math.round(d.c*F.c/10)*10;d.t*=F.t;d.vel*=F.vel;if(d.alc)d.alc+=F.alc;o[k]=d}return o});
 pesq=fac.map(()=>({}));
}
const item=(t,k)=>UT[t][k]||UPG[k];
function pesquisa(t,k){
 pesq[t][k]=true;
 for(const n in UT[t]){const d=UT[t][n];if(k==='bli')d.hp=Math.round(d.hp*1.25);if(k==='tel'&&d.alc)d.alc+=1;if(k==='mun'&&d.dmg)d.dmg*=1.2}
 if(k==='bli')for(const e of ents)if(e.t===t&&e.u){e.max*=1.25;e.hp*=1.25}
 if(t===0){avisar('Pesquisa concluída: '+UPG[k].n);som('pronto')}
}
let podeProduzir=(t,k)=>k!=='ati'&&k!=='bug'||FAC[fac[t]].so===k;
function energia(t){let g=0,u=0;for(const e of ents)if(e.b&&e.t===t&&e.hp>0&&e.feito===1){const v=B[e.k].ener||0;v>0?g+=v:u-=v}return{g,u,ok:g>=u}}
let podeAtingir=(e,a)=>{const d=def(e);if(a.u&&U[a.k].voa)return !!d.aa;return !d.soAr};
const SUPT=150;
function dispara(p,x,y){
 p.carga=0;const t=p.t;
 if(fac[t]===0)golpes.push({t,x,y,em:3,r:115,dano:1500,raio:1});
 else for(let i=0;i<22;i++){const a=Math.random()*7,r=Math.sqrt(Math.random())*170;golpes.push({t,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,em:2.5+i*.12,r:65,dano:260})}
 avisar(t?'ALERTA: superarma inimiga disparada!':FAC[fac[t]].sup+' disparado');som('alerta');
}
function passoGolpes(dt){
 for(const s of golpes){s.em-=dt;if(s.em<=0){
  for(const o of ents)if(o.hp>0&&Math.hypot(o.x-s.x,o.y-s.y)<s.r+o.r*.5)ferir(o,s.dano*(o.b?1:.8),{xp:0,nv:0,hp:0,t:s.t});
  fx.push({x:s.x,y:s.y,v:.35,m:'#fb5',r:s.raio?60:40,cheio:1,grande:s.raio})}}
 golpes=golpes.filter(s=>s.em>0);
}
// som sintetizado
let ac,saidaSom,ruidoBuf,motor,mudo=false,ultSom={};
function ligaSom(){
 if(ac){ac.resume();return}
 try{
  ac=new (window.AudioContext||window.webkitAudioContext)();saidaSom=ac.createGain();saidaSom.gain.value=mudo?0:volume;saidaSom.connect(ac.destination);
  ruidoBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=ruidoBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=46;f.type='lowpass';f.frequency.value=180;g.gain.value=0;o.connect(f);f.connect(g);g.connect(saidaSom);o.start();motor={o,g};
 }catch(e){ac=null}
}
function chiado(dur,freq,vol){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=ruidoBuf;f.type='lowpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(60,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(saidaSom);s.start(t,Math.random());s.stop(t+dur)}
function tom(freq,ini,dur,vol,tipo='square'){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+ini;o.type=tipo;o.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(saidaSom);o.start(t);o.stop(t+dur)}
function som(k,vol=1){
 if(!ac||mudo)return;const t=ac.currentTime;if(t-(ultSom[k]||0)<{tiro:.07,canhao:.13,boom:.12,alerta:1,pronto:.4,ordem:.1}[k])return;ultSom[k]=t;
 if(k==='tiro')chiado(.09,3500,.18*vol);
 if(k==='canhao'){chiado(.3,900,.5*vol);tom(70,0,.2,.25*vol,'sine')}
 if(k==='boom'){chiado(.9,600,.8*vol);tom(45,0,.5,.4*vol,'sine')}
 if(k==='alerta'){tom(660,0,.18,.12);tom(520,.22,.25,.12)}
 if(k==='pronto'){tom(520,0,.1,.08,'triangle');tom(780,.11,.18,.08,'triangle')}
 if(k==='ordem')tom(340,0,.06,.05,'triangle');
}
function volumeEm(x,y){const d=Math.hypot(x-cam.x,y-cam.y);return Math.max(0,1-d/900)}
// ---------- terreno e caminhos ----------
const PEDRAS=[[20,40,3],[26,48,2],[14,34,2],[24,28,3],[40,36,3],[36,24,2],[44,16,3],[50,30,2],[38,52,3],[52,44,2],[10,22,2],[30,12,2],[55,54,3]];
const MINAS=[[13,57],[5,48],[51,7],[59,16],[18,20],[46,44],[31,32]],BASES=[[6.5,56.5],[57.5,7.5]];
const aberto=(cx,cy)=>MINAS.some(([x,y])=>Math.hypot(cx-x,cy-y)<4)||BASES.some(([x,y])=>Math.hypot(cx-x,cy-y)<10)||(typeof PONTOS0!=='undefined'&&(PONTOS0.some(([x,y])=>Math.hypot(cx-x,cy-y)<3.5)||CASAS0.some(([x,y])=>Math.hypot(cx-x-.5,cy-y-.5)<3)));
const naPonte=cx=>(cx>9&&cx<16)||(cx>28&&cx<36)||(cx>48&&cx<55);
let agua=(cx,cy)=>mapa===1&&Math.abs(cx-cy)<=2&&!naPonte(cx)&&!aberto(cx,cy);
function bloqueado(cx,cy){
 if(cx<0||cy<0||cx>=N||cy>=N)return true;
 if(mapa===3)return !aberto(cx,cy)&&!!mapaProprio[cy*N+cx];
 if(mapa===1)return agua(cx,cy);
 if(mapa===2)return !aberto(cx,cy)&&PEDRAS.some(([x,y,r])=>Math.hypot(cx-x,cy-y)<r);
 if(cx===cy&&!((cx>8&&cx<16)||(cx>28&&cx<36)||(cx>48&&cx<56))&&cx>3&&cx<60)return true;
 if(cx-cy===1&&!((cx>8&&cx<17)||(cx>28&&cx<37)||(cx>48&&cx<57))&&cx>4&&cx<60)return true;
 return false;
}
let ocup=new Uint8Array(N*N);
function mapaOcup(){ocup.fill(0);for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(bloqueado(x,y))ocup[y*N+x]=1;
 for(const e of ents)if(e.b&&e.hp>0){const s=B[e.k].s;for(let y=0;y<s;y++)for(let x=0;x<s;x++)ocup[(e.cy+y)*N+e.cx+x]=1}}
function rota(a,bx,by){
 const c=v=>Math.max(0,Math.min(N-1,v/T|0));
 const ini=c(a.y)*N+c(a.x),obj=c(by)*N+c(bx);
 if(ini===obj)return[{x:bx,y:by}];
 const pai=new Int32Array(N*N).fill(-1),fila=[ini];pai[ini]=ini;let melhor=ini,md=1e9;
 for(let i=0;i<fila.length;i++){
  const n=fila[i],x=n%N,y=n/N|0,d=Math.hypot(x-obj%N,y-(obj/N|0));
  if(d<md){md=d;melhor=n}
  if(n===obj)break;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const X=x+dx,Y=y+dy,m=Y*N+X;
   if(X<0||Y<0||X>=N||Y>=N||pai[m]>=0||ocup[m])continue;
   if(dx&&dy&&(ocup[y*N+X]||ocup[Y*N+x]))continue;
   pai[m]=n;fila.push(m);
  }
 }
 const p=[];for(let n=melhor;n!==ini;n=pai[n])p.push({x:(n%N+.5)*T,y:((n/N|0)+.5)*T});
 p.reverse();if(melhor===obj&&p.length)p[p.length-1]={x:bx,y:by};
 return alisa(a,p);
}
function ir(e,x,y){e.cam=U[e.k].voa?[{x,y}]:rota(e,x,y);e.dest={x,y}}
let rumo=(e,a)=>U[e.k].voa?[{x:a.x,y:a.y}]:rota(e,a.x,a.y);
function anda(e,dt){
 if(!e.cam||!e.cam.length)return true;
 const p=e.cam[0],dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy),v=UT[e.t][e.k].vel*dt;
 e.ang=Math.atan2(dy,dx);
 if(d<=v+1){e.x=p.x;e.y=p.y;e.cam.shift()}else{e.x+=dx/d*v;e.y+=dy/d*v}
 return !e.cam.length;
}
// ---------- ordens ----------
const POSTO={tan:0,bug:0,fuz:1,fog:1,eng:2,col:2,hel:1,ati:2,art:3};
function aplica(e,alvo,x,y,soMover){
 const d=UT[e.t][e.k];e.alvo=null;e.avanco=0;e.prox=null;e.patr=null;e.guia=null;e.mina=alvo&&alvo.mina?alvo:e.mina;
 if(alvo&&inimigo(alvo.t,e.t)&&d.dmg&&podeAtingir(e,alvo)){e.ordem='atacar';e.alvo=alvo;e.cam=null}
 else if(alvo&&alvo.mina&&d.coleta){e.ordem='coletar';e.cam=null}
 else if(alvo&&alvo.t===0&&alvo.b&&d.obra){e.ordem='obra';e.alvo=alvo;e.cam=null}
 else if(alvo&&alvo.t===0&&alvo.u&&alvo!==e&&!soMover){e.ordem='escolta';e.guia=alvo;e.cam=null}
 else{if(d.dmg&&!soMover){e.ordem='avancar';e.avanco=1}else e.ordem='mover';ir(e,x,y)}
}
function ordenar(lista,alvo,x,y,soMover,fila){
 const m=lista.filter(e=>e.u&&e.t===0&&e.hp>0).sort((a,b)=>POSTO[a.k]-POSTO[b.k]);
 if(!m.length)return;
 // formação voltada para o destino: blindados na frente, artilharia atrás
 const cx=m.reduce((n,e)=>n+e.x,0)/m.length,cy=m.reduce((n,e)=>n+e.y,0)/m.length;
 let fx0=x-cx,fy0=y-cy;const l=Math.hypot(fx0,fy0)||1;fx0/=l;fy0/=l;
 const col=Math.ceil(Math.sqrt(m.length*1.6)),lin=Math.ceil(m.length/col);
 m.forEach((e,i)=>{
  const f=((lin-1)/2-(i/col|0))*40,lado=(i%col-(Math.min(col,m.length-(i/col|0)*col)-1)/2)*36;
  const X=Math.max(10,Math.min(W-10,x+fx0*f-fy0*lado)),Y=Math.max(10,Math.min(W-10,y+fy0*f+fx0*lado));
  const o={alvo,x:alvo?x:X,y:alvo?y:Y,soMover};
  if(fila&&e.ordem!=='parado'){(e.ordens=e.ordens||[]).push(o)}
  else{e.ordens=[];aplica(e,alvo,o.x,o.y,soMover)}
 });
 fx.push({x,y,v:.5,m:alvo&&alvo.t===1?'#f55':soMover?'#9cf':'#9f6',r:16});som('ordem');
}
// ---------- combate ----------
let raio=(e,a)=>dist(e,a)-a.r;
function procura(e,alc){let m=null,md=alc;for(const o of ents)if(o.t!==e.t&&o.hp>0&&podeAtingir(e,o)){const d=raio(e,o);if(d<md){md=d;m=o}}return m}
function atira(e,a){
 const d=def(e);if(e.cd>0)return;e.cd=d.rec;
 e.ang=Math.atan2(a.y-e.y,a.x-e.x);
 let dano=d.dmg*(1+e.nv*.25);
 if(d.anti&&(a.b||a.k==='tan'||a.k==='art'||a.k==='hel'))dano*=1.6;
 if(e.k==='ati'&&(a.b||a.k==='tan'||a.k==='art'))dano*=.25;
 if(e.k==='fuz'&&a.k==='hel')dano*=.6;
 if(e.k==='fuz'&&(a.b||a.k==='tan'))dano*=.45;
 tiros.push({x:e.x,y:e.y,a,tx:a.x,ty:a.y,dano,de:e,area:d.area,v:d.area?300:620});
}
function ferir(a,dano,de){
 if(a.hp<=0)return;a.hp-=dano;
 if(a.t===0&&a.b&&alerta<=0){avisar('Sua base está sob ataque!');som('alerta');alerta=12}
 if(a.u&&U[a.k].dmg&&a.ordem==='parado'&&de.hp>0&&de.k&&podeAtingir(a,de)){a.ordem='atacar';a.alvo=de;a.cam=null}
 if(a.hp<=0){
  fx.push({x:a.x,y:a.y,v:.6,m:'#fa3',r:a.r*2,cheio:1});
  de.xp++;const n=de.xp>=7?2:de.xp>=3?1:0;
  if(de.k&&n>de.nv){de.nv=n;if(de.u){de.max*=1.2;de.hp=Math.min(de.max,de.hp+de.max*.35)}}
 }
}
// ---------- simulação ----------
function passoUnidade(e,dt){
 const d=UT[e.t][e.k];
 if(e.ordem==='escolta'){escolta(e,dt);return}
 if(d.dmg){
  const alc=d.alc*T,min=(d.min||0)*T;
  if(e.ordem==='atacar'){
   const a=e.alvo;
   if(!a||a.hp<=0){e.ordem=vivo(e.guia)?'escolta':e.dest&&e.avanco?'avancar':'parado';e.cam=null;if(e.ordem==='avancar')ir(e,e.dest.x,e.dest.y)}
   else if(raio(e,a)<=alc&&raio(e,a)>=min){e.cam=null;atira(e,a)}
   else if(raio(e,a)<min){const p=procura(e,alc);if(p&&raio(e,p)>=min)e.alvo=p}
   else{e.rt=(e.rt||0)-dt;if(!e.cam||!e.cam.length||e.rt<=0){e.cam=rumo(e,a);e.rt=1}anda(e,dt)}
  }else if(e.ordem==='avancar'){
   const a=procura(e,alc+40);
   if(a&&raio(e,a)>=min){e.alvo=a;e.ordem='atacar';e.avanco=1;e.cam=null}
   else if(anda(e,dt)){if(e.prox){const p=e.prox;e.prox=null;ir(e,p.x,p.y)}else if(e.patr){const p=e.patr.reverse()[1];ir(e,p.x,p.y)}else{e.ordem='parado';e.avanco=0}}
  }else if(e.ordem==='mover'){if(anda(e,dt))e.ordem='parado'}
  else{const a=procura(e,alc);if(a&&raio(e,a)>=min)atira(e,a)}
 }else if(d.coleta){
  if(e.ordem==='mover'){if(anda(e,dt))e.ordem='parado';return}
  if(e.ordem==='parado'){e.ocio=(e.ocio||0)+dt;if(e.ocio>4)e.ordem='coletar';else return}
  e.ocio=0;
  const casa=ents.filter(o=>o.t===e.t&&(o.k==='ref'||o.k==='qg')&&o.feito===1&&o.hp>0).sort((a,b)=>dist(e,a)-dist(e,b))[0];
  if(e.carga>=300){
   if(!casa)return;
   if(raio(e,casa)<30){din[e.t]+=e.carga*(e.t?DIF[dif].renda:1)*(G[e.t].tem.ref?1.2:1);e.carga=0;e.cam=null}
   else{if(!e.cam||!e.cam.length)e.cam=rota(e,casa.x,casa.y);anda(e,dt)}
  }else{
   if(!e.mina||e.mina.q<=0)e.mina=minas.filter(m=>m.q>0).sort((a,b)=>dist(e,a)-dist(e,b))[0];
   const m=e.mina;if(!m)return;
   if(dist(e,m)<38){e.cam=null;const q=Math.min(m.q,75*dt,300-e.carga);e.carga+=q;m.q-=q;if(m.q<=0&&e.carga>0)e.carga=300}
   else{if(!e.cam||!e.cam.length)e.cam=rota(e,m.x,m.y);anda(e,dt)}
  }
 }else{ // engenheiro
  if(e.ordem==='obra'){
   const a=e.alvo;
   if(!a||a.hp<=0||(a.feito===1&&a.hp>=a.max)){e.ordem='parado';e.cam=null}
   else if(raio(e,a)<34){
    e.cam=null;
    if(a.feito<1){const inc=dt/B[a.k].t;a.feito=Math.min(1,a.feito+inc);a.hp=Math.min(a.max,a.hp+a.max*.9*inc);if(a.feito===1){if(a.t===0){avisar(B[a.k].n+' pronto');som('pronto');painel()}}}
    else a.hp=Math.min(a.max,a.hp+40*dt);
   }else{if(!e.cam||!e.cam.length)e.cam=rota(e,a.x,a.y);anda(e,dt)}
  }else if(e.ordem==='mover'){if(anda(e,dt))e.ordem='parado'}
 }
}
function saida(p){const s=B[p.k].s;
 for(let r=1;r<5;r++)for(let y=p.cy+s+r-1;y>=p.cy-r;y--)for(let x=p.cx-r;x<p.cx+s+r;x++)
  if(x>=0&&y>=0&&x<N&&y<N&&!ocup[y*N+x])return{x:(x+.5)*T,y:(y+.5)*T};
 return{x:p.x,y:p.y+p.r+10}}
function passoPredio(e,dt){
 if(e.feito<1)return;
 const en=energia(e.t).ok,ritmo=en?1:.45;
 if(B[e.k].dmg){const a=procura(e,B[e.k].alc*T);if(a){if(!en&&e.cd>0)e.cd+=dt*.55;atira(e,a)}}
 if(e.k==='sup'&&en&&e.carga<SUPT){e.carga=Math.min(SUPT,(e.carga||0)+dt);if(e.carga===SUPT&&e.t===0){avisar(FAC[fac[0]].sup+' carregado');som('pronto');painel()}}
 if(e.fila.length){
  const k=e.fila[0];e.prog+=dt*ritmo/item(e.t,k).t;
  if(e.prog>=1){e.fila.shift();e.prog=0;
   if(UPG[k])pesquisa(e.t,k);
   else{const s=saida(e),u=unidade(k,e.t,s.x,s.y);
    if(k==='col')u.ordem='coletar';else if(e.rally){u.ordem='avancar';u.avanco=1;ir(u,e.rally.x,e.rally.y)}
    if(e.t===0)som('pronto')}
   if(e.t===0)painel()}
 }
}
// ---------- adversário ----------
function livre(cx,cy,s){for(let y=-1;y<=s;y++)for(let x=-1;x<=s;x++){const X=cx+x,Y=cy+y;if(X<0||Y<0||X>=N||Y>=N||ocup[Y*N+X])return false}
 return !minas.some(m=>Math.hypot(m.x-(cx+s/2)*T,m.y-(cy+s/2)*T)<(s/2+1.6)*T)}
function pensaIA(){
 const qg=vivos(1,'qg')[0];if(!qg)return;
 const eng=vivos(1,'eng')[0];
 din[1]+=5*DIF[dif].renda;
 const prod=(p,k)=>{if(p&&p.feito===1&&p.fila.length<2&&podeProduzir(1,k)&&din[1]>=item(1,k).c){din[1]-=item(1,k).c;p.fila.push(k)}};
 if(!eng)prod(qg,'eng');
 if(vivos(1,'col').length<2)prod(qg,'col');
 if(dif>0&&relogio>240&&!qg.fila.length){const k=Object.keys(UPG).find(k=>!pesq[1][k]);if(k&&din[1]>UPG[k].c+600)prod(qg,k)}
 const obra=vivos(1).find(e=>e.b&&e.feito<1);
 if(eng&&obra){if(eng.ordem!=='obra'){eng.ordem='obra';eng.alvo=obra;eng.cam=null}}
 else if(eng){
  const plano=['qua','tor','ref','fab','ger','tor','taa','taa','sup'].filter((k,i,l)=>k!=='sup'||dif>0);
  let quer=plano.find((k,i)=>vivos(1,k).length<plano.slice(0,i+1).filter(x=>x===k).length);
  if(!energia(1).ok)quer='ger';
  if(quer&&(!B[quer].req||tem(1,B[quer].req))&&din[1]>=B[quer].c&&relogio>15){
   for(let n=0;n<120;n++){const cx=qg.cx-9+(Math.random()*15|0),cy=qg.cy-3+(Math.random()*15|0);
    if(livre(cx,cy,B[quer].s)){din[1]-=B[quer].c;const p=predio(quer,1,cx,cy,false);mapaOcup();eng.ordem='obra';eng.alvo=p;eng.cam=null;break}}
  }
 }
 const sup=vivos(1,'sup')[0];
 if(sup&&sup.carga>=SUPT){const a=vivos(0).filter(e=>e.b).sort((a,b)=>b.max-a.max)[Math.random()*3|0]||vivos(0)[0];if(a)dispara(sup,a.x,a.y)}
 const exercito=vivos(1).filter(e=>e.u&&UT[e.t][e.k].dmg&&!e.fixo);
 // cada prédio escolhe a próxima unidade e junta dinheiro até poder pagar
 const falta=dif>0&&tem(1,'fab')&&!vivos(1,'sup').length&&relogio>260&&exercito.length>=5;
 if(exercito.length<ia.tam+6&&!(falta&&din[1]<B.sup.c))for(const p of [...vivos(1,'fab'),...vivos(1,'qua')]){
  if(!p.quer){const r=Math.random();p.quer=p.k==='fab'?(r<.45?'tan':r<.58?'art':r<.7&&relogio>200?'hel':r<.78?'apc':r<.83?'rep':FAC[fac[1]].so):(r<.48?'fuz':r<.74?'fog':r<.84?'ati':r<.92?'med':'fur');
   if(!podeProduzir(1,p.quer))p.quer=p.k==='fab'?'tan':'fuz'}
  const n=p.fila.length;prod(p,p.quer);if(p.fila.length>n)p.quer=null}
 const prontos=exercito.filter(e=>e.ordem==='parado'&&!e.capta);
 if(relogio>ia.prox&&prontos.length>=ia.tam){
  const meus=vivos(0),predios=meus.filter(e=>e.b).sort((a,b)=>dist(qg,a)-dist(qg,b));
  if(predios.length){
   const coletor=meus.find(e=>e.k==='col');
   // dois flancos e, se houver, um grupo atrás dos coletores
   const lados=[{x:14*T,y:18*T},{x:50*T,y:44*T}],lado=lados[Math.random()*2|0];
   prontos.forEach((e,i)=>{
    const cacador=coletor&&i%4===3,alvo=cacador?coletor:predios[0];
    const fim={x:alvo.x+(Math.random()-.5)*90,y:alvo.y+(Math.random()-.5)*90};
    e.ordem='avancar';e.avanco=1;
    if(cacador||i%3===0){ir(e,lado.x+(Math.random()-.5)*80,lado.y+(Math.random()-.5)*80);e.prox=fim}else ir(e,fim.x,fim.y)});
   avisar('Onda inimiga a caminho');som('alerta')}
  ia.prox=relogio+75;ia.tam=Math.min(ia.tam+2,18);
 }
 for(const e of prontos)if(dist(e,qg)>18*T){const a=vivos(0).find(o=>o.b);if(a){e.ordem='avancar';e.avanco=1;ir(e,a.x,a.y)}}
}
function visao(){
 vis.fill(0);
 for(const e of ents)if(!inimigo(e.t,0)&&e.hp>0){const r=def(e).vis,cx=e.x/T|0,cy=e.y/T|0;
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r){const X=cx+x,Y=cy+y;if(X>=0&&Y>=0&&X<N&&Y<N)vis[Y*N+X]=visto[Y*N+X]=1}}
}
let enxerga=e=>!inimigo(e.t,0)||(e.b?visto:vis)[(e.y/T|0)*N+(e.x/T|0)];
function passo(dt){
 relogio+=dt;alerta-=dt;mapaOcup();passoGolpes(dt);
 for(const e of ents){if(e.hp<=0)continue;e.cd-=dt;if(e.b)passoPredio(e,dt);else{passoUnidade(e,dt);destrava(e,dt);if(e.t===0)proximaOrdem(e)}}
 // separação entre unidades
 const us=ents.filter(e=>e.u&&e.hp>0&&!U[e.k].voa);
 for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const a=us[i],b=us[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r;
  if(Math.abs(dx)<m&&Math.abs(dy)<m){const d=Math.hypot(dx,dy)||1;if(d<m){const f=(m-d)*.25,ux=dx?dx/d:1,uy=dy/d,pa=a.cam&&a.cam.length,pb=b.cam&&b.cam.length,qa=pa===pb?1:pa?.35:1.65,qb=pa===pb?1:pb?.35:1.65;
   for(const [o,s] of [[a,-qa],[b,qb]]){const X=o.x+ux*f*s,Y=o.y+uy*f*s;if(X>0&&Y>0&&X<W&&Y<W&&!ocup[(Y/T|0)*N+(X/T|0)]){o.x=X;o.y=Y}}}}}
 for(const t of tiros){if(t.a.hp>0&&!t.area){t.tx=t.a.x;t.ty=t.a.y}
  const dx=t.tx-t.x,dy=t.ty-t.y,d=Math.hypot(dx,dy),v=t.v*dt;
  if(d<=v){t.fim=1;
   if(t.area){for(const o of ents)if(inimigo(o.t,t.de.t)&&Math.hypot(o.x-t.tx,o.y-t.ty)<t.area+o.r)ferir(o,t.dano,t.de);fx.push({x:t.tx,y:t.ty,v:.35,m:'#fb5',r:t.area,cheio:1})}
   else ferir(t.a,t.dano,t.de)}
  else{t.x+=dx/d*v;t.y+=dy/d*v}}
 tiros=tiros.filter(t=>!t.fim);
 ia.pensa-=dt;if(ia.pensa<=0){ia.pensa=1;pensaIA()}
 ents=ents.filter(e=>e.hp>0);
 const antes=sel.length;sel=sel.filter(e=>e.mina||e.hp>0);if(antes!==sel.length)painel();
 visao();
 checaFim();
}
function encerra(venceu){
 fim=true;rodando=false;if(modo==='sobrevivencia')gravar('fronteira-recorde',Math.max(ler('fronteira-recorde',0),onda));
 $('capa').innerHTML=`<div><h1>${venceu?'Vitória':'Derrota'}</h1><p>${venceu?'O Comando inimigo caiu':'Seu Comando foi destruído'} aos ${hora()}.</p>${modo==='campanha'&&venceu&&missao<MISSOES.length-1?'<button onclick="missao++;comecar(1)">Próxima missão</button> ':''}<button onclick="comecar(dif)">Jogar de novo</button> <button onclick="location.reload()">Menu inicial</button></div>`;
 $('capa').style.display='flex';
}
