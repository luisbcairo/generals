// ---------- guerra no mar: batimetria, arquipélago, porta-aviões, minas navais e sonar ----------
let raso=new Set(),navais=[],minando=false;
const CALADO=['des','sub','pa','enc'];
Object.assign(U,{pa:{n:'Porta-aviões',c:1800,t:32,hp:1600,vel:48,r:28,vis:11,nav:1,calado:1,det:5}});
U.des.calado=U.sub.calado=1;B.est.faz.push('pa');
ARMADURA=(a=>k=>k==='pa'||k==='enc'||k==='trem'||k==='fort'?'pes':a(k))(ARMADURA);
POSTO.pa=1;
DESC.pa='Aviões rearmam nele, no meio do mar. Exige Pista aérea para construir. Precisa de água funda';
DESC.des+='. Precisa de água funda';DESC.sub+=' Precisa de água funda';DESC.lan+='. Passa em água rasa e lança minas';DESC.bar+='. Passa em água rasa';
const _podeProduzir2=podeProduzir;
podeProduzir=(t,k)=>(k!=='pa'||tem(t,'pis'))&&_podeProduzir2(t,k);
const _baseAerea=baseAerea;
baseAerea=e=>[...vivos(e.t,'pis').filter(p=>p.feito===1),...vivos(e.t,'pa')].sort((a,b)=>dist(e,a)-dist(e,b))[0];
function arquipelago(){
 const m=new Array(N*N).fill(2);
 const ilha=(cx,cy,r)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x-cx,y-cy)+Math.sin(x*1.3+y*.7)*.8;if(d<r)m[y*N+x]=m[(N-1-x)*N+(N-1-y)]=0}};
 ilha(10,52,12);ilha(20,21,4);ilha(27,40,3.5);ilha(31,31,4);ilha(8,18,3);
 return m;
}
// bancos de areia: rasos demais para navios de grande calado
const BANCOS=[[24,29,4],[39,44,3.5],[16,11,3.5],[33,16,3],[5,33,3],[26,53,2.5]];
const _montaMapa5=montaMapa;
montaMapa=function(){
 if(mapa===6){mapaProprio=arquipelago();mapa=3}
 raso=new Set();navais=[];
 _montaMapa5();
 if(temAgua())for(const [bx,by,r] of BANCOS)for(const [cx,cy] of [[bx,by],[63-by,63-bx]])for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.hypot(x-cx,y-cy)<r&&agua(x,y))raso.add(y*N+x);
 pintaBancos();
};
function pintaBancos(){
 for(const i of raso){const x=i%N,y=i/N|0;mancha((x+.5)*T,(y+.5)*T,T*.95,'170,205,160',.5)}
 chaoTex.needsUpdate=true;
}
const _limpaCena5=limpaCena;
limpaCena=function(){_limpaCena5();pintaBancos()};
const _rota2=rota;
rota=function(a,bx,by){
 if(!(U[a.k]&&U[a.k].calado)||!raso.size)return _rota2(a,bx,by);
 const g0=gradeNav;gradeNav=g0.slice();for(const i of raso)gradeNav[i]=1;const r=_rota2(a,bx,by);gradeNav=g0;return r;
};
const _saida2=saida;
saida=function(p){
 if(!B[p.k].naval)return _saida2(p);
 const fundo=p.fila[0]&&U[p.fila[0]]&&U[p.fila[0]].calado,g0=gradeNav;
 if(fundo){gradeNav=g0.slice();for(const i of raso)gradeNav[i]=1}
 const r=_saida2(p);gradeNav=g0;return r;
};
// minas navais e sonar
const minasCena=new Map();
function lancaMina(e){
 if(din[e.t]<100){avisar('Faltam créditos');return}
 if(!agua(e.x/T|0,e.y/T|0)){avisar('A lancha precisa estar na água');return}
 if(navais.filter(m=>m.t===e.t).length>=14){avisar('Limite de 14 minas no mar');return}
 din[e.t]-=100;navais.push({t:e.t,x:e.x,y:e.y,arma:4,vista:0});if(!e.t)som('pronto');
}
function sonar(e){
 if(e.sonar>0)return;e.sonar=25;
 for(const o of ents)if(o.u&&o.k==='sub'&&inimigo(o.t,e.t)&&dist(o,e)<14*T)o.revelado=8;
 for(const m of navais)if(inimigo(m.t,e.t)&&dist(m,e)<14*T)m.vista=8;
 fx.push({x:e.x,y:e.y,v:.5,m:'#6ff',r:14*T});if(!e.t){som('ordem');avisar('Pulso de sonar: submarinos e minas revelados')}
}
const _passo7=passo;
passo=function(dt){
 _passo7(dt);
 if(papel==='cliente')return;
 for(const e of ents){if(e.sonar>0)e.sonar-=dt}
 for(const m of navais){
  if(m.arma>0){m.arma-=dt;continue}
  if(m.vista>0)m.vista-=dt;
  if(ents.some(e=>e.u&&U[e.k].nav&&e.hp>0&&inimigo(e.t,m.t)&&dist(e,m)<e.r+14)){m.fim=1;golpes.push({t:m.t,x:m.x,y:m.y,em:0,r:55,dano:380})}
 }
 navais=navais.filter(m=>!m.fim);
};
const _atualizaCena6=atualizaCena;
atualizaCena=function(dt){
 _atualizaCena6(dt);
 for(const m of navais){let o=minasCena.get(m);if(!o){o=new THREE.Group();peca(o,gEsf(7),mat('#1d2022',60),0,4,0);cil(o,1,1,8,mat('#c33',80),0,12,0,6);o.position.set(m.x,0,m.y);cena.add(o);minasCena.set(m,o)}
  o.visible=m.t===0||m.vista>0||!!replay}
 for(const [m,o] of minasCena)if(!navais.includes(m)){cena.remove(o);minasCena.delete(m)}
};
const _atualizaPainel3=atualizaPainel;
atualizaPainel=function(){
 _atualizaPainel3();
 const bot=$('botoes'),e=sel[0];
 if(!e||e.t!==0||colocando||mira||patrulhando)return;
 if(e.k==='lan'&&!bot.querySelector('[data-x=naval]'))botao('Lançar mina naval','100 cr',()=>cli()?manda({c:'minanaval',id:e.id}):lancaMina(e),false,null,'n').dataset.x='naval';
 if(e.k==='des'&&!bot.querySelector('[data-x=sonar]'))botao('Pulso de sonar','a cada 25 s',()=>cli()?manda({c:'sonar',id:e.id}):sonar(e),false,null,'j').dataset.x='sonar';
};
const _ordemDoAmigo=ordemDoAmigo;
ordemDoAmigo=function(d){
 if(d.c==='minanaval'||d.c==='sonar'){comoAmigo(()=>{const e=ents.find(e=>e.id===d.id&&e.t===0);if(e&&d.c==='minanaval'&&e.k==='lan')lancaMina(e);if(e&&d.c==='sonar'&&e.k==='des')sonar(e)});return}
 _ordemDoAmigo(d);
};
const _foto=foto;
foto=()=>({..._foto(),navais});
const _aplicaFoto=aplicaFoto;
aplicaFoto=function(f){_aplicaFoto(f);const antigas=navais;navais=(f.navais||[]).map(m=>{const t=m.t<2?1-m.t:m.t,a=antigas.find(n=>n.x===m.x&&n.y===m.y);return a?Object.assign(a,m,{t}):{...m,t}})};
const _extraSalva3=extraSalva;
extraSalva=()=>({..._extraSalva3(),navais});
const _extraCarrega3=extraCarrega;
extraCarrega=function(x){_extraCarrega3(x);navais=x.navais||[]};
// modelo
const _modeloUnidade4=modeloUnidade;
modeloUnidade=function(e){
 if(e.k!=='pa')return _modeloUnidade4(e);
 const g0=new THREE.Group(),P=TIME[fac[e.t]],cinza=mat('#8d969b',30),escuro=mat('#3f464a',20),branco=mat('#e8e8e0');
 casco(g0,70,24,9,cinza);caixa3(g0,72,2,30,escuro,-6,10,0);for(let x=-34;x<=22;x+=14)caixa3(g0,7,.6,1.4,branco,x,11.4,0);
 caixa3(g0,14,14,7,cinza,-8,18,-12);caixa3(g0,6,6,6,mat('#31506b',90),-8,28,-12);cil(g0,.6,.6,14,mat('#222'),-8,38,-12,5);caixa3(g0,10,2,8,mat(P.a,30),-34,12,8);
 return g0;
};
