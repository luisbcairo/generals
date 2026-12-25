// ---------- chefões e operações especiais ----------
Object.assign(U,{
 trem:{n:'Trem blindado',c:0,t:1,hp:3500,vel:32,r:34,vis:10,dmg:38,alc:6.5,rec:1.4,area:24,aa:1},
 fort:{n:'Fortaleza móvel',c:0,t:1,hp:5000,vel:14,r:44,vis:10,dmg:65,alc:6.5,rec:2.6,area:42},
 enc:{n:'Encouraçado',c:0,t:1,hp:6000,vel:28,r:40,vis:12,dmg:110,alc:10,rec:3.2,area:48,nav:1,calado:1}
});
Object.assign(ARMA,{trem:'canhao',fort:'explosivo',enc:'canhao'});
POSTO.trem=POSTO.fort=POSTO.enc=0;
Object.assign(DESC,{trem:'Chefão. Só anda nos trilhos: ataque de longe ou pelo ar',fort:'Chefão. Lenta e devastadora de perto. Cerque por vários lados',enc:'Chefão naval. Use submarinos e bombardeiros'});
let chefeVeio=false;
const ROTAS={trem:[[16,28],[46,28]],fort:[[46,16],[14,48]],enc:[[24,24],[40,40]]};
function surgeChefe(k){
 chefeVeio=true;
 const pts=ROTAS[k].map(([x,y])=>({x:(x+.5)*T,y:(y+.5)*T}));
 const c=unidade(k,1,pts[0].x,pts[0].y);c.chefe={pts,i:1,fase:0,salva:12};c.xp=-1e9;c.revelado=1e9;
 revelar.push({x:c.x,y:c.y,t:0,r:10,dur:8});
 avisar('CHEFÃO: '+U[k].n+'!');avisoT=6;som('alerta');return c;
}
const _passoUnidade5=passoUnidade;
passoUnidade=function(e,dt){
 if(e.chefe){
  const c=e.chefe,p=c.pts[c.i],d=Math.hypot(p.x-e.x,p.y-e.y),v=UT[e.t][e.k].vel*dt;
  e.ang=Math.atan2(p.y-e.y,p.x-e.x);
  if(d<=v){c.i=(c.i+1)%c.pts.length}else{e.x+=(p.x-e.x)/d*v;e.y+=(p.y-e.y)/d*v}
  e.cam=[p];e.cd-=dt;const alvo=procura(e,UT[e.t][e.k].alc*T);if(alvo&&e.cd<=0){atira(e,alvo)}
  c.salva-=dt;if(c.salva<=0){c.salva=18;const perto=ents.filter(o=>o.hp>0&&inimigo(o.t,e.t)&&dist(o,e)<14*T);if(perto.length){const o=perto[Math.random()*perto.length|0];for(let n=0;n<3;n++)golpes.push({t:e.t,x:o.x+Math.random()*120-60,y:o.y+Math.random()*120-60,em:2+n*.25,r:44,dano:75})}}
  const fase=e.hp<e.max/3?2:e.hp<e.max*2/3?1:0;
  if(fase>c.fase){c.fase=fase;avisar(U[e.k].n+' pede reforços!');som('alerta');for(const [i,k] of (U[e.k].nav?['lan','lan','hel']:['tan','fuz','fuz','fog','hel']).entries()){const u=unidade(k,1,e.x+(i-2)*30,e.y+(U[e.k].nav?0:50));u.ordem='parado'}}
  return;
 }
 if(e.vigia&&!alarme){vigiar(e,dt);return}
 _passoUnidade5(e,dt);
};
const chefeVivo=()=>ents.find(e=>e.chefe&&e.hp>0);
const LUTAS=[
 {k:'trem',n:'O trem blindado',mapa:0,texto:'Um trem blindado cruza o vale. Leve a coluna até ele antes que alcance sua base.',tropa:['tan','tan','tan','tan','tan','tan','fog','fog','fog','fog','art','art','med','med','rep','hel','hel']},
 {k:'fort',n:'A fortaleza móvel',mapa:2,texto:'Ela vem devagar na direção da sua base. Destrua antes que chegue.',tropa:['tan','tan','tan','tan','tan','tan','tan','art','art','art','fog','fog','fog','hel','hel','hel','rep','med']},
 {k:'enc',n:'O gigante do mar',mapa:6,texto:'Um encouraçado patrulha o arquipélago. Submarinos e bombardeiros são sua melhor chance.',tropa:['fuz','fuz'],frota:['sub','sub','sub','des','des','pa','lan','lan'],ar:['bomb','bomb','caca']}
];
let luta=0;
function preparaLuta(){
 const l=LUTAS[luta];semBaseInimiga();din[0]=4000;tutOn=false;chefeVeio=false;mapaOcup();
 const q=vivos(0,'qg')[0];tropa(0,l.tropa,q.x+90,q.y-250);
 if(l.frota){const s=sitioPerto(q);if(s)obraPronta('est',0,s.cx,s.cy);obraPronta('pis',0,4,46);mapaOcup();
  const livres=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!gradeNav[y*N+x]&&!raso.has(y*N+x))livres.push({x:(x+.5)*T,y:(y+.5)*T});
  livres.sort((a,b)=>dist(a,q)-dist(b,q));l.frota.forEach((k,i)=>{const p=livres[(i*9+20)%livres.length];unidade(k,0,p.x,p.y)});tropa(0,l.ar,q.x+40,q.y-120)}
 surgeChefe(l.k);
}
// ----- operações especiais -----
let alarme=false,opAtual=0;
const OPS=[
 {n:'1. Apagar o radar',texto:'Sem base e sem reforços. Evite os cones de visão dos guardas e destrua o radar (Gerador) inimigo.',esquadrao:['fur','fur','ati','ati'],tipo:'radar'},
 {n:'2. Resgate',texto:'Um engenheiro nosso está preso. Ele só anda com escolta. Traga-o até o anel verde.',esquadrao:['ati','ati','fur','med'],tipo:'resgate'},
 {n:'3. O oficial',texto:'Elimine o oficial inimigo e volte com alguém vivo até o anel verde.',esquadrao:['ati','ati','ati','fur'],tipo:'oficial'}
];
const POSTOS=[[[18,44],[26,44]],[[24,36],[24,46]],[[30,32],[38,32]],[[34,22],[34,30]],[[42,24],[50,24]],[[46,14],[46,20]],[[40,10],[50,10]],[[14,30],[22,30]]];
function guardaVigia(a,b,k='fuz'){const u=unidade(k,1,(a[0]+.5)*T,(a[1]+.5)*T);u.vigia={pts:[{x:u.x,y:u.y},{x:(b[0]+.5)*T,y:(b[1]+.5)*T}],i:1,pausa:Math.random()*3};u.hp=u.max=50;u.ang=Math.atan2(b[1]-a[1],b[0]-a[0]);return u}
function preparaOp(){
 const op=OPS[opAtual];alarme=false;tutOn=false;
 ents=ents.filter(e=>!(e.u||e.b));sel=[];minas.forEach(m=>m.q=0);din[0]=0;
 op.esquadrao.forEach((k,i)=>unidade(k,0,(6+i)*T,56*T));
 for(const [a,b] of POSTOS)guardaVigia(a,b);
 guardaVigia([50,12],[50,18],'ati');
 if(op.tipo==='radar'){obraPronta('ger',1,52,9);ents[ents.length-1].alvoOp=1}
 if(op.tipo==='resgate'){const c=unidade('civ',0,52*T,11*T);c.alvoOp=1}
 if(op.tipo==='oficial'){const o=guardaVigia([53,8],[53,14],'her');o.alvoOp=1;o.hp=o.max=120}
 revelar.push({x:52*T,y:11*T,t:0,r:4,dur:6});cam.x=8*T;cam.y=52*T;mapaOcup();visao();
}
const alcanceVisao=(g0,o)=>naMata(o)?1.4*T:(o.k==='fur'?3.2:5.2)*T;
function ve(g0,o){const d=dist(g0,o);if(d<1.3*T)return true;if(d>alcanceVisao(g0,o))return false;const a=Math.atan2(o.y-g0.y,o.x-g0.x)-g0.ang;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<1.1}
function vigiar(e,dt){
 const v=e.vigia;
 if(ents.some(o=>o.u&&o.t===0&&o.hp>0&&o.k!=='civ'&&ve(e,o))){e.viu=(e.viu||0)+dt;if(e.viu>.8)disparaAlarme()}else e.viu=0;
 if(e.hp<e.max){e.ferido=(e.ferido||0)+dt;if(e.ferido>1.2)disparaAlarme()}
 if(e.viu>0){e.cam=null;return}
 if(v.pausa>0){v.pausa-=dt;e.cam=null;e.ang+=dt*.5*(e.id%2?1:-1);return}
 const p=v.pts[v.i],d=Math.hypot(p.x-e.x,p.y-e.y),s=28*dt;e.ang=Math.atan2(p.y-e.y,p.x-e.x);e.cam=[p];
 if(d<=s){v.i=1-v.i;v.pausa=2.5}else{e.x+=(p.x-e.x)/d*s;e.y+=(p.y-e.y)/d*s}
}
function disparaAlarme(){
 if(alarme)return;alarme=true;avisar('ALARME! Os guardas viram você');avisoT=5;som('alerta');
 const meus=ents.filter(o=>o.t===0&&o.u&&o.hp>0);if(!meus.length)return;
 for(const g0 of ents.filter(e=>e.vigia&&e.hp>0)){g0.ordem='avancar';ir(g0,meus[0].x,meus[0].y)}
 for(const [i,k] of ['fuz','fuz','bug'].entries()){const u=unidade(k,1,(56+i)*T,6*T);u.ordem='avancar';ir(u,meus[0].x,meus[0].y)}
}
// enquanto não houver alarme, o esquadrão só atira quando recebe ordem
const _procura2=procura;
procura=function(e,alc){return modo==='especial'&&!alarme&&e.t===0?null:_procura2(e,alc)};
const cones=new Map(),geoCone=new THREE.CircleGeometry(5.2*T,20,-1.1,2.2);
const _atualizaCena7=atualizaCena;
atualizaCena=function(dt){
 _atualizaCena7(dt);
 const vivosV=modo==='especial'&&!alarme&&!replay?ents.filter(e=>e.vigia&&e.hp>0):[];
 for(const e of vivosV){let o=cones.get(e);if(!o){o=new THREE.Mesh(geoCone,new THREE.MeshBasicMaterial({color:'#ffd23a',transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}));o.rotation.order='YXZ';o.rotation.x=-Math.PI/2;cena.add(o);cones.set(e,o)}
  o.position.set(e.x,alturaChao(e.x,e.y)+3,e.y);o.rotation.y=-e.ang;o.material.color.set(e.viu>0?'#ff3b2a':'#ffd23a');o.visible=!!enxerga(e)}
 for(const [e,o] of cones)if(!vivosV.includes(e)){cena.remove(o);cones.delete(e)}
};
const opCumprida=()=>{const t=OPS[opAtual].tipo,alvo=ents.find(e=>e.alvoOp&&e.hp>0),noAnel=e=>dist(e,POSTO_SOCORRO)<140;
 if(t==='radar')return !alvo;
 if(t==='resgate')return !!alvo&&noAnel(alvo);
 return !alvo&&ents.some(e=>e.u&&e.t===0&&e.hp>0&&noAnel(e))};
const _temSocorro2=temSocorro;
temSocorro=()=>_temSocorro2()||modo==='especial'&&opAtual>0&&!replay;
// ----- ligação -----
const CHEFE_DO_CAP={1:'trem',2:'enc',5:'fort'};
const _preparaModo4=preparaModo;
preparaModo=function(){
 chefeVeio=false;
 if(modo==='chefe'){preparaLuta();visao();return}
 if(modo==='especial'){preparaOp();return}
 _preparaModo4();
};
const _textoStatus2=textoStatus;
textoStatus=()=>{const c=chefeVivo(),vida=c?` · ${U[c.k].n}: ${Math.ceil(c.hp/c.max*100)}%`:'';
 if(modo==='chefe')return LUTAS[luta].n+vida;
 if(modo==='especial')return OPS[opAtual].n+(alarme?' · ALARME':' · sem alarme');
 return _textoStatus2()+vida};
const _checaFim4=checaFim;
checaFim=function(){
 if(modo==='chefe'){if(!chefeVivo())return encerra(true);if(!vivos(0,'qg').length||!ents.some(e=>e.t===0&&e.u&&e.hp>0&&UT[0][e.k].dmg))return encerra(false);return}
 if(modo==='especial'){
  if(opCumprida())return encerra(true);
  const soldados=ents.some(e=>e.u&&e.t===0&&e.hp>0&&e.k!=='civ');
  if(!soldados||OPS[opAtual].tipo==='resgate'&&!ents.some(e=>e.alvoOp&&e.hp>0))return encerra(false);return}
 if(modo==='historia'&&CHEFE_DO_CAP[cap]){
  if(chefeVeio){if(!vivos(0,'qg').length)return encerra(false);if(!chefeVivo())encerra(true);return}
  if(MISSOES[missao].venceu()){if(cap===2){mapaOcup();const d=[];for(let y=20;y<44;y++)for(let x=20;x<44;x++)if(!gradeNav[y*N+x]&&!raso.has(y*N+x))d.push([x,y]);if(!d.length)return encerra(true);ROTAS.enc=[d[0],d[d.length-1]]}surgeChefe(CHEFE_DO_CAP[cap]);return}
 }
 _checaFim4();
};
const _extraSalva4=extraSalva;
extraSalva=()=>({..._extraSalva4(),chefeVeio,alarme,opAtual,luta});
const _extraCarrega4=extraCarrega;
extraCarrega=function(x){_extraCarrega4(x);chefeVeio=!!x.chefeVeio;alarme=!!x.alarme;opAtual=x.opAtual||0;luta=x.luta||0};
const _comecar3=comecar;
comecar=function(d){
 if(modo==='chefe'){$('selMapa').value=String(LUTAS[luta].mapa)}
 if(modo==='especial')$('selMapa').value='0';
 _comecar3(d);
 if(modo==='chefe'||modo==='especial'){ia.prox=1e9;ia.pensa=1e9;pensaPoder=1e9}
};
function listaLutas(){
 const d=$('chefoes');d.innerHTML='';
 LUTAS.forEach((l,i)=>{const b=document.createElement('button');b.textContent=l.n;b.title=l.texto;b.onclick=()=>{luta=i;modo='chefe';comecar(1)};d.appendChild(b)});
}
function listaOps(){
 const d=$('operacoes');d.innerHTML='';
 OPS.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o.n;b.title=o.texto;b.onclick=()=>{opAtual=i;modo='especial';comecar(1);avisar(o.texto);avisoT=9};d.appendChild(b)});
}
const alterna=(id,monta)=>{const d=$(id),v=d.style.display==='block';monta();d.style.display=v?'none':'block'};
$('bChefoes').onclick=()=>alterna('chefoes',listaLutas);
$('bOps').onclick=()=>alterna('operacoes',listaOps);
const _modeloUnidade5=modeloUnidade;
modeloUnidade=function(e){
 if(e.k!=='trem'&&e.k!=='fort'&&e.k!=='enc')return _modeloUnidade5(e);
 const g0=new THREE.Group(),P=TIME[fac[e.t]],cor=mat(P.a,30),aco=mat('#4a4f52',40),escuro=mat('#2a2d2f',20),cinza=mat('#7f888d',30);
 const torre=(x,y,z,s)=>{const t=new THREE.Group();t.position.set(x,y,z);g0.add(t);caixa3(t,12*s,7*s,12*s,aco,0,0,0);for(const k of [-1,1])caixa3(t,18*s,2.2*s,2.2*s,escuro,13*s,1,k*3*s);if(!g0.torre)g0.torre=t};
 if(e.k==='trem'){for(const [i,x] of [34,0,-34].entries()){caixa3(g0,30,14,22,aco,x,13,0);caixa3(g0,30,3,23,cor,x,20,0);for(let w=-10;w<=10;w+=10)for(const z of [-11,11])cil(g0,5,5,3,escuro,x+w,5,z,10).rotation.x=Math.PI/2;if(i)torre(x,27,0,1)}caixa3(g0,12,14,18,escuro,42,26,0);cil(g0,3,4,12,escuro,34,30,0,8)}
 if(e.k==='fort'){for(const z of [-30,30]){caixa3(g0,82,14,18,escuro,0,7,z);for(let x=-34;x<=34;x+=17)cil(g0,7,7,20,aco,x,7,z,10).rotation.x=Math.PI/2}caixa3(g0,70,20,48,aco,0,24,0);caixa3(g0,40,16,34,cinza,-8,42,0);caixa3(g0,71,3,49,cor,0,35,0);torre(14,55,0,2);torre(-26,54,12,1);torre(-26,54,-12,1);cil(g0,1,1,30,escuro,-12,66,0,6)}
 if(e.k==='enc'){casco(g0,100,30,12,cinza);caixa3(g0,34,14,20,aco,-10,19,0);caixa3(g0,14,18,14,cinza,-12,35,0);cil(g0,5,6,18,escuro,-28,34,0,10);cil(g0,1,1,30,escuro,-12,58,0,6);torre(30,17,0,1.5);torre(14,21,0,1.2);torre(-42,17,0,1.3);caixa3(g0,10,2,31,cor,6,13,0)}
 return g0;
};
// trilhos do trem
const trilhos=new THREE.Group();cena.add(trilhos);
{const [a,b]=ROTAS.trem.map(([x,y])=>[(x+.5)*T,(y+.5)*T]),ferro=mat('#4d4a46',60),madeira=mat('#4a3520');
 for(const z of [-9,9])caixa3(trilhos,b[0]-a[0]+80,2,2,ferro,(a[0]+b[0])/2,2,a[1]+z);for(let x=a[0]-40;x<=b[0]+40;x+=18)caixa3(trilhos,5,1.4,28,madeira,x,1,a[1])}
const _atualizaCena8=atualizaCena;
atualizaCena=function(dt){_atualizaCena8(dt);trilhos.visible=ents.some(e=>e.k==='trem')};
