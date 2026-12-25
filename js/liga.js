// ---------- liga os sistemas novos ao jogo ----------
const _unidade=unidade;
unidade=(k,t,x,y)=>{const e=_unidade(k,t,x,y);if(G&&G[t].tem.vet&&UT[t][k].dmg){e.nv=1;e.xp=3;e.max*=1.2;e.hp=e.max}return e};
const _passoUnidade=passoUnidade;
passoUnidade=function(e,dt){
 e.revelado-=dt;
 if(e.queda>0){e.queda-=dt;return}
 if(e.emp>0){e.emp-=dt;return}
 if(e.ordem==='entrar'){const c=e.guia;if(!c||(c.u&&c.hp<=0)||!cabe(c,e)){e.ordem='parado';e.guia=null;e.cam=null;return}
  if(dist(e,c)<c.r+30){entra(e,c);return}if(!e.cam||!e.cam.length)e.cam=rumo(e,c);anda(e,dt);return}
 if(U[e.k].cura||e.k==='her'&&HEROIS[fac[e.t]].cura){cura(e,dt);if(e.k!=='her'){if(e.ordem==='escolta')escolta(e,dt);else if(e.cam){if(anda(e,dt))e.ordem='parado'}return}}
 _passoUnidade(e,dt);
};
const _passoPredio=passoPredio;
passoPredio=function(e,dt){if(e.emp>0){e.emp-=dt;return}_passoPredio(e,dt)};
const _procura=procura;
procura=(e,alc)=>{let m=null,md=alc;for(const o of ents)if(o.t!==e.t&&o.hp>0&&!oculto(o)&&podeAtingir(e,o)){const d=raio(e,o);if(d<md&&!(o.k==='mur'&&d>alc*.4)){md=d;m=o}}return m};
atira=function(e,a){
 const d=def(e);if(e.cd>0||oculto(a))return;e.cd=d.rec;e.ang=Math.atan2(a.y-e.y,a.x-e.x);e.revelado=2.5;
 let dano=d.dmg*(1+e.nv*.25)*MULT[ARMA[e.k]||'bala'][ARMADURA(a.k)];
 if(e.k==='bun')dano*=e.dentro.length;
 tiros.push({x:e.x,y:e.y,a,tx:a.x,ty:a.y,dano,de:e,area:d.area,v:d.area?300:620});
};
const _ferir=ferir;
ferir=function(a,dano,de){
 if(a.hp<=0||a.queda>0)return;const nv=a.hp;_ferir(a,dano,de);
 if(nv>0&&a.hp<=0){if(inimigo(de.t,a.t)&&de.t>=0)ganhaXP(de.t,(a.b?(B[a.k].c||1500):(U[a.k].c||200))/100);aoMorrer(a)}
};
const _passo=passo;
passo=function(dt){
 passoModo(dt);passoMapa(dt);passoPoderes(dt);poderesIA(dt);deteccao();
 _passo(dt);
};
const _visao=visao;
visao=function(){_visao();for(const r of revelar)if(r.t===0){const cx=r.x/T|0,cy=r.y/T|0;for(let y=-r.r;y<=r.r;y++)for(let x=-r.r;x<=r.r;x++)if(x*x+y*y<=r.r*r.r){const X=cx+x,Y=cy+y;if(X>=0&&Y>=0&&X<N&&Y<N)vis[Y*N+X]=visto[Y*N+X]=1}}};
const _enxerga=enxerga;
enxerga=e=>!!_enxerga(e)&&!(e.t===1&&oculto(e));
const _mapaOcup=mapaOcup;
mapaOcup=function(){_mapaOcup();for(const p of pontos)if(p.casa)for(let y=0;y<2;y++)for(let x=0;x<2;x++)ocup[(p.cy+y)*N+p.cx+x]=1};
const _aplica=aplica;
aplica=function(e,alvo,x,y,soMover){
 const casa=alvo&&(alvo.casa?alvo:alvo.k==='bun'?pontos.find(p=>p.bun===alvo):null);
 const c=casa||(alvo&&alvo.k==='apc'&&alvo.t===0?alvo:null);
 if(c&&c!==e&&cabe(c,e)){_aplica(e,null,x,y,true);e.ordem='entrar';e.guia=c;e.cam=null;return}
 _aplica(e,alvo&&alvo.casa?null:alvo,x,y,soMover);
};
const _ordenar=ordenar;
ordenar=function(lista,alvo,x,y,soMover,fila){_ordenar(lista,alvo,x,y,soMover,fila);if(lista.some(e=>e.u&&e.t===0))fala(alvo&&alvo.t===1?'atacar':'mover')};
const _podeProduzir=podeProduzir;
const UNICAS=['ati','bug','dro'];
podeProduzir=(t,k)=>k==='her'?!vivos(t,'her').length&&!vivos(t,'qg').some(q=>q.fila.includes('her')):!UNICAS.includes(k)||FAC[fac[t]].so===k;
const _montaTabelas=montaTabelas;
montaTabelas=function(){_montaTabelas();for(let t=0;t<fac.length;t++){const h=HEROIS[fac[t]];Object.assign(UT[t].her,{n:h.n,dmg:h.dmg,alc:h.alc,rec:h.rec,area:h.area,hp:h.hp})}pesq.length=fac.length};
const _dispara=dispara;
dispara=function(p,x,y){
 if(fac[p.t]!==2)return _dispara(p,x,y);
 p.carga=0;golpes.push({t:p.t,x,y,em:2.5,r:200,dano:120,emp:20,raio:1});avisar(p.t?'ALERTA: pulso inimigo disparado!':'Pulso eletromagnético disparado');som('alerta');
};
const _passoGolpes=passoGolpes;
passoGolpes=function(dt){for(const s of golpes)if(s.emp&&s.em<=dt)for(const e of ents)if(e.t!==s.t&&!INFANTARIA.has(e.k)&&Math.hypot(e.x-s.x,e.y-s.y)<s.r)e.emp=s.emp;_passoGolpes(dt)};
const _novo=novo;
novo=function(){G=fac.map(novoG);revelar=[];alvoPoder=null;criaPontos();_novo();mapaOcup();visao()};
// ----- adversário usa as novidades -----
const _pensaIA=pensaIA;
pensaIA=function(){
 _pensaIA();
 const qg=vivos(1,'qg')[0];if(!qg)return;
 if(dif>0&&relogio>300&&podeProduzir(1,'her')&&din[1]>UT[1].her.c+500&&!qg.fila.length){din[1]-=UT[1].her.c;qg.fila.push('her')}
 const livres=vivos(1).filter(e=>e.u&&!e.fixo&&e.ordem==='parado'&&UT[1][e.k].dmg&&e.k!=='her');
 const p=pontos.find(p=>p.tipo==='ponto'&&p.dono!==1);
 if(p&&relogio>70&&livres.length>=2&&!vivos(1).some(e=>e.capta))livres.slice(0,2).forEach((e,i)=>{e.ordem='avancar';e.avanco=1;e.capta=1;ir(e,p.x+i*20,p.y)});
 for(const e of vivos(1))if(e.capta&&e.ordem==='parado')e.capta=0;
};
// ----- modelos novos -----
TIME.push({a:'#1fbf92',c:'#59666e',d:'#3d474e'});
const _pintura=pintura;
pintura=k=>k===4?mat('#59666e',25):_pintura(k);
const _modeloUnidade=modeloUnidade;
modeloUnidade=function(e){
 const P=TIME[fac[e.t]],cor=mat(P.a,30),metal=mat('#2b2d2b',60),preto=mat('#191a18',12),corpo=mat(P.c,25);
 const rodas=(g0,xs,l,r=5.5)=>{for(const x of xs)for(const s of [-1,1]){const w=cil(g0,r,r,5,preto,x,r,s*l);w.rotation.x=Math.PI/2;cil(w,r*.4,r*.4,5.4,metal,0,0,0,8)}};
 if(e.k==='med'){const g0=_modeloUnidade({...e,k:'eng'});caixa3(g0,4.8,8.2,7.7,mat('#e8e8e0'),0,13,0);caixa3(g0,1,5,1.6,mat('#d22'),2.8,13,0);caixa3(g0,1,1.6,5,mat('#d22'),2.8,13,0);return g0}
 if(e.k==='fur'){const g0=_modeloUnidade({...e,k:'ati'});caixa3(g0,5,9,8,mat('#1e2226'),0,13,0);peca(g0,gEsf(3),mat('#1e2226'),0,20.4,0);return g0}
 if(e.k==='her'){const g0=_modeloUnidade({...e,k:fac[e.t]===0?'ati':fac[e.t]===1?'fog':'fuz'});caixa3(g0,1,14,9,cor,-5.6,11,0);peca(g0,gEsf(2),mat('#ffd75a',100),0,25,0);g0.scale.setScalar(1.55);return g0}
 if(e.k==='apc'){const g0=new THREE.Group();rodas(g0,[-13,0,13],11);caixa3(g0,40,11,18,corpo,0,13,0);caixa3(g0,10,7,16,corpo,19,11,0).rotation.z=-.6;caixa3(g0,20,6,16,mat(P.d,25),-6,21,0);for(const s of [-1,1])caixa3(g0,24,3,.6,cor,-4,14,s*9.2);const t=new THREE.Group();t.position.set(6,24,0);g0.add(t);g0.torre=t;cil(t,4,5,4,corpo,0,0,0,8);caixa3(t,13,1.4,1.4,preto,9,1,0);return g0}
 if(e.k==='rep'){const g0=new THREE.Group();rodas(g0,[-11,0,11],10,5);caixa3(g0,32,3,16,metal,0,8,0);caixa3(g0,11,12,17,mat('#e0b02c'),11,16,0);caixa3(g0,18,9,16,corpo,-6,14,0);caixa3(g0,2,16,2,metal,-9,26,0);caixa3(g0,18,2,2,mat('#e0b02c'),-1,33,0).rotation.z=.2;caixa3(g0,8,1,3,cor,-6,19,0);return g0}
 if(e.k==='dro'){const g0=new THREE.Group(),v=new THREE.Group();v.position.y=70;g0.add(v);g0.voo=v;caixa3(v,12,4,8,corpo,0,0,0);peca(v,gEsf(2.5),mat('#7fe0ff',100),6,-2,0);caixa3(v,2,1,26,metal,0,0,0);caixa3(v,26,1,2,metal,0,0,0);
  const r=new THREE.Group();v.add(r);g0.rotor=r;for(const [x,z] of [[13,0],[-13,0],[0,13],[0,-13]])cil(r,6,6,.5,mat('#9aa6ac'),x,2.5,z,12).material=new THREE.MeshBasicMaterial({color:'#bbc',transparent:true,opacity:.3});caixa3(v,8,1.2,6,cor,-2,2.6,0);return g0}
 return _modeloUnidade(e);
};
const _modeloPredio=modeloPredio;
modeloPredio=function(e){
 if(e.k==='mur'||e.k==='bun'){const g0=new THREE.Group(),obra=new THREE.Group();g0.add(obra);g0.obra=obra;
  if(e.k==='mur'){caixa3(obra,31,20,31,mat('#9a968a'),0,10,0);caixa3(obra,32,4,32,mat('#6f6c62'),0,22,0);caixa3(obra,10,2,10,mat(TIME[fac[e.t]].a),0,25,0)}
  else{caixa3(obra,2,34,2,mat('#bbb'),22,56,22);caixa3(obra,14,9,1,mat(TIME[fac[e.t]].a,30),30,69,22)}
  return g0}
 return _modeloPredio(e);
};
// casas, postos e minas
let marcos=new Map(),minasObj=new Map();
const _limpaCena=limpaCena;
limpaCena=function(){for(const o of [...marcos.values(),...minasObj.values()])cena.remove(o);marcos=new Map();minasObj=new Map();_limpaCena()};
const _atualizaCena=atualizaCena;
atualizaCena=function(dt){
 _atualizaCena(dt);atmosfera(rodando?dt:0);
 for(const p of pontos){let o=marcos.get(p);
  if(!o){o=new THREE.Group();o.position.set(p.x,0,p.y);
   if(p.casa){caixa3(o,54,30,46,mat('#b9a48a'),0,15,0);telhado(o,60,18,52,mat('#8c4a35'),30);for(const x of [-14,14]){caixa3(o,9,10,1,mat('#27363f',60),x,17,23.3)}caixa3(o,1,18,10,mat('#4a3322'),27.3,9,0)}
   else{cil(o,26,30,4,mat('#8d897c'),0,2,0,18);cil(o,1.2,1.2,56,mat('#ddd',60),0,30,0,8);o.bandeira=caixa3(o,22,13,1,new THREE.MeshPhongMaterial({color:'#ddd'}),12,50,0);for(const [x,z] of [[-15,8],[-9,-14]])caixa3(o,12,11,12,mat('#7a6a45'),x,9,z);
    o.anel=new THREE.Mesh(new THREE.RingGeometry(p.r-3,p.r,48),new THREE.MeshBasicMaterial({color:'#ddd',transparent:true,opacity:.5,depthWrite:false}));o.anel.rotation.x=-Math.PI/2;o.anel.position.y=1.5;o.add(o.anel)}
   cena.add(o);marcos.set(p,o)}
  o.visible=!!visto[(p.y/T|0)*N+(p.x/T|0)];
  if(!p.casa){const cor=p.dono<0?'#dddddd':FAC[fac[p.dono]].cor;o.bandeira.material.color.set(cor);o.anel.material.color.set(cor);o.bandeira.position.y=50-p.prog*26}
 }
 for(const m of armadilhas){let o=minasObj.get(m);if(!o){o=new THREE.Group();cil(o,8,10,4,mat('#2a2c28',40),0,2,0,10);peca(o,gEsf(2),mat('#f43',100),0,5,0);o.position.set(m.x,0,m.y);cena.add(o);minasObj.set(m,o)}o.visible=!!m.vista}
 for(const [m,o] of minasObj)if(!armadilhas.includes(m)){cena.remove(o);minasObj.delete(m)}
 for(const e of ents){const o=objs.get(e.id);if(!o)continue;
  if(e.u){const alt=e.queda>0?e.queda*130:0;o.position.y=alt;if(alt&&!o.para){o.para=peca(o,gEsf(14),mat('#d8d2c0'),0,44,0);o.para.scale.y=.55}else if(!alt&&o.para){o.remove(o.para);o.para=null}
   if(e.curando&&o.visible&&Math.random()<dt*6)particula('flash',e.curando.x,22,e.curando.y,8,.3,20)}
  if(e.emp>0&&o.visible&&Math.random()<dt*7)particula('flash',e.x+(Math.random()-.5)*e.r,18,e.y+(Math.random()-.5)*e.r,13,.18);
 }
};
// ----- interface -----
function botoesPoder(){
 const g0=G[0],el=$('poderes');
 const ass=[g0.rank,g0.pontos,...Object.keys(PODER).map(k=>g0.tem[k]?Math.ceil(Math.max(0,g0.cd[k]||0)):'-'),alvoPoder].join();
 if(el.dataset.a===ass)return;el.dataset.a=ass;el.innerHTML=`<div><b>${PATENTE[g0.rank-1]}</b> · pontos: ${g0.pontos}</div>`;
 for(const k in PODER){const p=PODER[k],tem=g0.tem[k],cd=Math.ceil(Math.max(0,g0.cd[k]||0)),b=document.createElement('button');
  b.textContent=p.n+(tem?p.passivo?' ✓':cd?` (${cd}s)`:' ▶':g0.rank<p.rank?` 🔒${PATENTE[p.rank-1]}`:' +');b.title=p.d;b.className=tem?'tem':'';
  b.disabled=tem?!!(p.passivo||cd):!(g0.pontos&&g0.rank>=p.rank);
  b.onclick=()=>{if(!rodando)return;if(!g0.tem[k]){compraPoder(0,k)}else{alvoPoder=k;colocando=null;mira=patrulhando=false;painel();avisar('Clique no mapa: '+p.n)}b.blur()};el.appendChild(b)}
}
const DESC2={med:'Cura a infantaria próxima',rep:'Conserta veículos próximos',apc:'Leva 6 soldados. Clique nele com a infantaria selecionada',fur:'Invisível até atirar ou ser detectado. Demole prédios',dro:'Voador rápido e frágil que detecta furtivos',her:'Unidade única e poderosa da sua facção',mur:'Barreira barata. Shift mantém a construção ativa',
 fuz:'Bom contra infantaria, fraco contra blindados',ati:'Excelente contra infantaria, quase inútil contra veículos',fog:'Forte contra blindados e helicópteros, fraco contra infantaria',tan:'Forte contra veículos, médio contra infantaria',art:'Forte contra prédios e infantaria. Não atira de perto'};
Object.assign(DESC,DESC2);
// salvar extras
let extraSalva=()=>({G,pontos:pontos.map(p=>({...p,bun:p.bun?p.bun.id:null})),armadilhas,revelar,modo,missao,onda,proxOnda,tempoObj,mapaProprio:mapa===3?mapaProprio:null,clima,cicloDia});
function extraCarrega(x){
 G=x.G;armadilhas=x.armadilhas;revelar=x.revelar;modo=x.modo;missao=x.missao;onda=x.onda;proxOnda=x.proxOnda;tempoObj=x.tempoObj;clima=x.clima;cicloDia=x.cicloDia;
 pontos=x.pontos.map(p=>({...p,bun:p.bun?ents.find(e=>e.id===p.bun):null}));mapaOcup();
}
