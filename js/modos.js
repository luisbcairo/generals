// ---------- desembarques do computador, replay completo, desafio, cidade, história, enciclopédia e som ----------
// ----- desembarque anfíbio -----
function margemPerto(x,y){mapaOcup();let m=null,md=1e9;for(let cy=1;cy<N-1;cy++)for(let cx=1;cx<N-1;cx++){if(gradeNav[cy*N+cx])continue;const d=Math.hypot((cx+.5)*T-x,(cy+.5)*T-y);if(d>=md)continue;
 if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!agua(cx+a,cy+b)&&!bloqueado(cx+a,cy+b))){md=d;m={x:(cx+.5)*T,y:(cy+.5)*T}}}return m}
function desembarqueIA(){
 const qg=vivos(1,'qg')[0],alvo=vivos(0,'qg')[0],estal=vivos(1,'est').find(e=>e.feito===1);
 if(!qg||!alvo||!temAgua()||temGelo())return;
 const bar=vivos(1,'bar')[0];
 if(!bar){if(estal&&!estal.fila.length&&relogio>200&&din[1]>=UT[1].bar.c){din[1]-=UT[1].bar.c;estal.fila.push('bar')}return}
 const a=bar.dentro||[],indo=ents.filter(e=>e.t===1&&e.ordem==='entrar'&&e.guia===bar);
 if(!bar.fase){const p=margemPerto(qg.x,qg.y);if(p){ir(bar,p.x,p.y);bar.ordem='mover';bar.fase='porto';bar.espera=0}return}
 if(bar.fase==='porto'&&(!bar.cam||!bar.cam.length)){bar.fase='carga';bar.espera=relogio}
 if(bar.fase==='carga'){
  const livres=vivos(1).filter(e=>e.u&&!U[e.k].nav&&!U[e.k].voa&&UT[1][e.k].dmg&&e.ordem==='parado'&&!e.fixo&&e.k!=='her');
  for(const e of livres.slice(0,Math.max(0,U.bar.vagas-a.length-indo.length))){e.ordem='entrar';e.guia=bar;e.cam=null}
  if(a.length>=U.bar.vagas||a.length>=3&&relogio-bar.espera>45){for(const e of indo){e.ordem='parado';e.guia=null}const p=margemPerto(alvo.x,alvo.y);if(p){ir(bar,p.x,p.y);bar.ordem='mover';bar.fase='viagem';if(!a.length)bar.fase=null}}
 }else if(bar.fase==='viagem'&&(!bar.cam||!bar.cam.length)){
  const l=[...a];desembarca(bar);for(const e of l)if(ents.includes(e)){e.ordem='avancar';e.avanco=1;ir(e,alvo.x,alvo.y)}
  bar.fase=null;avisar('Alerta: desembarque inimigo!');som('alerta');
 }
}
const _pensaIA4=pensaIA;
pensaIA=function(){_pensaIA4();if(fac.length===2)desembarqueIA()};
// ----- replay com tiros e explosões -----
let eventos=[],novosEv=[];
const _passo5=passo;
passo=function(dt){
 _passo5(dt);
 for(const t of tiros)if(!t.reg){t.reg=1;const ev={q:relogio,s:[t.x|0,t.y|0,t.tx|0,t.ty|0,t.v,t.area||0,t.de.id||0,t.a.id||0]};eventos.push(ev);novosEv.push(ev)}
 for(const f of fx)if(f.cheio&&!f.reg){f.reg=1;const ev={q:relogio,f:[f.x|0,f.y|0,f.r|0,f.grande||0]};eventos.push(ev);novosEv.push(ev)}
 if(eventos.length>20000)eventos.splice(0,5000);if(novosEv.length>600)novosEv.splice(0,300);
};
function soltaEvento(ev,porId){
 if(ev.f){const [x,y,r,grande]=ev.f;fx.push({x,y,r,grande,v:.4,m:'#fb5',cheio:1});return}
 const [x,y,tx,ty,v,area,de,a]=ev.s;const atirador=porId.get(de),alvo=porId.get(a);
 if(atirador){tiros.push({x,y,tx,ty,v,area,de:atirador,a:alvo||{u:1,k:'fuz',hp:0},reg:1});atirador.coice=.16}
}
let ultT=0,proxEv=0;
function andaTiros(dt){
 for(const t of tiros){const dx=t.tx-t.x,dy=t.ty-t.y,d=Math.hypot(dx,dy),v=t.v*dt;if(d<=v)t.fim=1;else{t.x+=dx/d*v;t.y+=dy/d*v}}
 tiros=tiros.filter(t=>!t.fim);for(const f of fx)f.v-=dt;fx=fx.filter(f=>f.v>0);
}
const _iniciaReplay=iniciaReplay;
iniciaReplay=function(){_iniciaReplay();ultT=0;proxEv=0};
const _quadroReplay=quadroReplay;
quadroReplay=function(dt){
 _quadroReplay(dt);
 const agora=(gravacao.length?replay.t:0);
 if(agora<ultT||agora-ultT>4){tiros=[];fx=[];proxEv=eventos.findIndex(e=>e.q>=agora);if(proxEv<0)proxEv=eventos.length}
 const porId=replay.objs;
 while(proxEv<eventos.length&&eventos[proxEv].q<=agora)soltaEvento(eventos[proxEv++],porId);
 ultT=agora;if(!replay.pausa)andaTiros(dt*Math.min(2,replay.vel));
};
const _novo4=novo;
novo=function(){eventos=[];novosEv=[];_novo4()};
// ----- civis e defesa de cidade -----
const escoltado=c=>ents.some(o=>o.u&&o.t===0&&o.k!=='civ'&&o.hp>0&&dist(o,c)<5*T);
const _andaCivil=anda;
anda=function(e,dt){if(e.k==='civ'&&!escoltado(e))return false;return _andaCivil(e,dt)};
U.civ={n:'Civil',c:0,t:1,hp:110,vel:44,r:6,vis:4};INFANTARIA.add('civ');POSTO.civ=2;DESC.civ='Só anda com um militar por perto. Leve até o anel verde';
const _modeloUnidade3=modeloUnidade;
modeloUnidade=function(e){const g0=_modeloUnidade3(e.k==='civ'?{...e,k:'eng'}:e);if(e.k==='civ'){const c=mat(['#d9d4c7','#8a5a8c','#4f86a8','#b8643c'][e.id%4]);g0.traverse(o=>{if(o.isMesh&&o.position.y>10&&o.position.y<18)o.material=c});g0.scale.setScalar(1)}return g0};
const BAIRROS=[[20,38],[31,27],[36,46]];
let salvos=0,mortos=0;
const cidade=new THREE.Group();cena.add(cidade);
for(const [bx,by] of BAIRROS)for(const [dx,dy] of [[-3,-2],[2,-3],[3,2],[-2,3]]){const x=(bx+dx)*T,z=(by+dy)*T;caixa3(cidade,34,22,28,mat('#c4b49a'),x,11,z);const t=telhado(cidade,40,14,32,mat('#8c4a35'),22);t.position.x=x;t.position.z=z-16}
function preparaCidade(){
 semBaseInimiga();salvos=0;mortos=0;onda=0;proxOnda=25;din[0]=3500;tutOn=false;
 for(const [bx,by] of BAIRROS)for(let i=0;i<10;i++)unidade('civ',0,(bx+(i%5)-2)*T,(by+(i/5|0))*T);
 const q=vivos(0,'qg')[0];tropa(0,['fuz','fuz','fuz','fog','fog','apc','apc','tan'],q.x+100,q.y-140);
 avisar('Escolte 18 dos 30 civis até o anel verde');avisoT=8;
}
function passoCidade(dt){
 const antes=onda;ondas(dt,55);
 if(onda!==antes){const civis=vivos(0,'civ');if(civis.length)for(const e of vivos(1))if(e.u&&e.ordem==='avancar'&&Math.random()<.7){const c=civis[Math.random()*civis.length|0];ir(e,c.x,c.y)}}
 const no=e=>e.k==='civ'&&dist(e,POSTO_SOCORRO)<140;
 for(const e of ents)if(e.u&&e.dentro&&dist(e,POSTO_SOCORRO)<150&&e.dentro.some(u=>u.k==='civ'))desembarca(e);
 for(const e of ents.filter(no)){salvos++;ents.splice(ents.indexOf(e),1);sel=sel.filter(s=>s!==e);painel();som('ordem')}
}
const vivosCivis=()=>vivos(0,'civ').length+ents.reduce((n,e)=>n+(e.dentro||[]).filter(u=>u.k==='civ').length,0);
const _temSocorro=temSocorro;
temSocorro=()=>_temSocorro()||modo==='cidade'&&!replay;
// ----- desafio do dia -----
const hoje=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const semente=s=>()=>(s=(s*48271)%2147483647)/2147483647;
const LIMITE=900;
const pontuacao=venceu=>Math.max(0,Math.round(est.abates*10+est.predios*60-est.perdas*4+(venceu?1500+Math.max(0,LIMITE-relogio)*3:0)));
function configDia(){const r=semente(hoje());for(let i=0;i<5;i++)r();const f=r()*3|0;return{fac:f,ini:(f+1+(r()*2|0))%3,bioma:['campo','neve','deserto','selva'][r()*4|0],clima:['limpo','chuva','neblina','tempestade'][r()*4|0],r}}
// ----- história -----
const PERSONAGENS={v:'Capitã Vega',n:'Chefe Nilo',c:'Coronel Duarte',r:'Comandante Brasa (inimigo)'};
const CAPITULOS=[
 {t:'I. A fronteira acorda',m:0,falas:[['c','Perdemos o contato com o posto do vale há seis horas.'],['v','Não foi pane. Vi as marcas de lagartas.'],['r','Saiam do vale enquanto podem andar.']],
  escolha:['O que levar?',[['Mais tanques',{tropa:['tan','tan']}],['Mais infantaria e um médico',{tropa:['fuz','fuz','fuz','fog','med']}]]]},
 {t:'II. Os postos',m:1,falas:[['n','Sem combustível a coluna não anda. Três postos, Capitã.'],['v','E uma vila inteira entre eles.']],
  escolha:['A vila pede ajuda. Você decide:',[['Proteger a vila (moradores se alistam)',{tropa:['fuz','fuz','fuz','fuz'],leal:1}],['Seguir direto e confiscar suprimentos',{creditos:2000,leal:-1}]]]},
 {t:'III. O estreito',m:5,falas:[['c','Derrubaram a ponte. Querem que a gente desista.'],['n','Eu construo barcaça com porta de geladeira, se precisar.'],['r','Venham nadando.']],
  escolha:['Plano de travessia:',[['Atacar já, com o dinheiro que há',{creditos:500}],['Esperar reforço (inimigo se prepara)',{creditos:3000,dif:1}]]]},
 {t:'IV. Noite sem lua',m:8,falas:[['v','Os geradores alimentam a arma deles. Sem barulho.'],['c','Se falhar, ninguém vai saber que estivemos lá.']],
  escolha:['Um desertor oferece o mapa das patrulhas.',[['Confiar nele',{tropa:['fur','fur'],leal:1}],['Prender e interrogar',{creditos:1000}]]]},
 {t:'V. A contagem',m:3,falas:[['r','Oito minutos, Duarte. Conte comigo.'],['n','Então a gente chega em sete.']],
  escolha:['Quem lidera o assalto?',[['Capitã Vega, na linha de frente',{tropa:['her']}],['Esquadrão aéreo',{tropa:['hel','hel']}]]]},
 {t:'VI. O último bastião',m:9,falas:[['c','É tudo ou nada. Eles vêm com o que sobrou.'],['v','Então que sobre pouco.']],fim:true}
];
let cap=0;
const historia=()=>ler('fronteira-historia',{cap:0,mods:{},leal:0});
function cena_(i){
 const h=historia(),c=CAPITULOS[i];
 $('historia').innerHTML=`<div><h1>${c.t}</h1>${c.falas.map(([p,f])=>`<p><b>${PERSONAGENS[p]}:</b> ${f}</p>`).join('')}<p><i>${MISSOES[c.m].texto}</i></p>${i&&h.leal>0?'<p>Os moradores confiam em você e mandam voluntários.</p>':''}<div id="hBot"></div></div>`;
 $('historia').style.display='flex';
 const joga=()=>{$('historia').style.display='none';cap=i;missao=c.m;modo='historia';comecar(MISSOES[c.m].dif)};
 const bot=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;$('hBot').appendChild(b)};
 const ant=i&&CAPITULOS[i-1].escolha;
 bot('Entrar em combate',joga);bot('Voltar',()=>$('historia').style.display='none');
}
function fimHistoria(venceu){
 if(!venceu)return '<p>A campanha continua: tente este capítulo de novo.</p><p><button onclick="cena_(cap)">Repetir capítulo</button></p>';
 const h=historia(),c=CAPITULOS[cap];
 if(c.fim){gravar('fronteira-historia',{cap:0,mods:{},leal:0});trofeu('epilogo');return `<p><b>${h.leal>0?'A fronteira está em paz, e a vila guarda o seu nome.':h.leal<0?'A guerra acabou, mas na vila ninguém acena quando você passa.':'A guerra acabou. Vega ainda dorme de botas.'}</b></p>`}
 setTimeout(()=>{const d=$('capa').querySelector('#escolhas');if(!d)return;c.escolha[1].forEach(([t,m])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{gravar('fronteira-historia',{cap:cap+1,mods:m,leal:h.leal+(m.leal||0)});cena_(cap+1)};d.appendChild(b)})},0);
 return `<p><b>${c.escolha[0]}</b></p><div id="escolhas"></div>`;
}
TROFEUS.epilogo=['Epílogo','Termine a campanha com história'];TROFEUS.cidadao=['Ninguém fica para trás','Evacue 27 civis'];
// ----- ligação dos modos -----
const _preparaModo2=preparaModo;
preparaModo=function(){
 if(modo==='cidade'){preparaCidade();mapaOcup();visao();return}
 if(modo==='desafio'){tutOn=false;mapaOcup();visao();avisar('Desafio do dia: '+(LIMITE/60)+' minutos para pontuar');return}
 if(modo==='historia'){
  modo='campanha';MISSOES[missao].prepara();modo='historia';
  const h=historia(),m=h.mods||{},q=vivos(0,'qg')[0];din[0]+=m.creditos||0;
  const extra=[...(m.tropa||[]),...(cap&&h.leal>0?['fuz','fuz']:[])];tropa(0,extra,q.x+90,q.y-240);
  if(m.dif)for(const e of ents)if(e.t===1){e.max*=1.2;e.hp=e.max}
  tutOn=false;mapaOcup();visao();return}
 _preparaModo2();
};
const _passoModo=passoModo;
passoModo=function(dt){if(modo==='cidade')return passoCidade(dt);if(modo==='historia'){const m=MISSOES[missao];if(m.passo)m.passo(dt);return}_passoModo(dt)};
const _textoStatus=textoStatus;
textoStatus=()=>modo==='cidade'?`Evacuados: ${salvos}/18 · civis no campo: ${vivosCivis()} · onda ${onda}`:modo==='desafio'?`Tempo: ${Math.max(0,Math.ceil(LIMITE-relogio))}s · pontos: ${pontuacao(false)} · recorde de hoje: ${ler('fronteira-desafio',{})[hoje()]||0}`:modo==='historia'?MISSOES[missao].status():_textoStatus();
const _checaFim2=checaFim;
checaFim=function(){
 if(modo==='cidade'){if(!vivos(0,'qg').length)return encerra(false);const v=vivosCivis();if(salvos>=18&&!v){if(salvos>=27)trofeu('cidadao');return encerra(true)}if(salvos+v<18)return encerra(false);if(salvos>=18&&onda>=6){if(salvos>=27)trofeu('cidadao');return encerra(true)}return}
 if(modo==='desafio'){if(!vivos(0,'qg').length)return encerra(false);if(!vivos(1,'qg').length)return encerra(true);if(relogio>=LIMITE)return encerra(false);return}
 if(modo==='historia'){if(!vivos(0,'qg').length)return encerra(false);const m=MISSOES[missao];if(m.venceu())encerra(true);else if(m.perdeu&&m.perdeu())encerra(false);return}
 _checaFim2();
};
const _encerra2=encerra;
encerra=function(venceu){
 _encerra2(venceu);
 let extra='';
 if(modo==='historia')extra=fimHistoria(venceu);
 if(modo==='desafio'){const p=pontuacao(venceu),t=ler('fronteira-desafio',{});t[hoje()]=Math.max(t[hoje()]||0,p);gravar('fronteira-desafio',t);extra=`<p><b>Pontuação: ${p}</b> · melhor de hoje: ${t[hoje()]}</p>`}
 if(modo==='cidade')extra=`<p><b>Civis evacuados: ${salvos} de 30.</b></p>`;
 if(extra){const d=document.createElement('div');d.innerHTML=extra;const c=$('capa').firstElementChild;c.insertBefore(d,c.children[2])}
 if(['historia','cidade','desafio'].includes(modo)){const b=[...$('capa').querySelectorAll('button')].find(b=>b.textContent==='Jogar de novo');if(b&&modo==='historia')b.remove()}
};
const _comecar2=comecar;
comecar=function(d){
 bioma=$('selBioma').value;arranjo=modo==='livre'?$('selBandos').value:'duelo';
 if(modo==='campanha')bioma='campo';
 if(modo==='historia')bioma=['campo','campo','campo','selva','deserto','neve'][cap];
 if(modo==='cidade'){$('selMapa').value='0';bioma='campo'}
 if(modo==='historia')$('selMapa').value=String(MISSOES[missao].mapa);
 let volta=null;
 if(modo==='desafio'){const c=configDia();$('selFac').value=c.fac;$('selIni').value=c.ini;$('selMapa').value='5';$('selClima').value=c.clima;bioma=c.bioma;$('selPers').value='equilibrado';volta=Math.random;Math.random=c.r;d=1}
 if(arranjo!=='duelo'&&$('selMapa').value!=='5')$('selMapa').value='2';
 cidade.visible=modo==='cidade';
 try{_comecar2(d)}finally{if(volta)Math.random=volta}
 if(modo==='historia'){clima=['limpo','limpo','chuva','limpo','limpo','tempestade'][cap];cicloDia=cap===3;if(cap===3)relogio=180}
};
cidade.visible=false;
// salvar o que é novo
const _extraSalva2=extraSalva;
extraSalva=()=>({..._extraSalva2(),bioma,arranjo,lado,fac4:fac,iaT,cap,salvos,gelo:[...gelo]});
const _carregar=carregar;
carregar=function(){const d=lerSave();if(!d)return;bioma=d.extra.bioma||'campo';arranjo=d.extra.arranjo||'duelo';_carregar();if(d.extra.gelo)gelo=new Set(d.extra.gelo);lado=d.extra.lado||lado;iaT=d.extra.iaT||[];cap=d.extra.cap||0;salvos=d.extra.salvos||0;cidade.visible=modo==='cidade';mapaOcup();visao()};
// ----- enciclopédia -----
let enc=null;
const NOMES_ARMA={bala:'balas',precisa:'tiro de precisão',perf:'perfurante',canhao:'canhão',explosivo:'explosivos',torpedo:'torpedos'};
const NOMES_ARM={inf:'infantaria',lev:'blindados leves e aeronaves',pes:'blindados pesados',est:'prédios'};
function fichaDe(k){
 const d=U[k]||B[k],a=ARMA[k],l=[];l.push(`Custo ${d.c||'-'} · Vida ${d.hp}${d.vel?` · Velocidade ${d.vel}`:''}${d.alc?` · Alcance ${d.alc}`:''}`);
 if(d.dmg&&a){const m=MULT[a],bom=Object.keys(m).filter(x=>m[x]>=1.2),ruim=Object.keys(m).filter(x=>m[x]<=.5);l.push(`Arma: ${NOMES_ARMA[a]}. Dano ${d.dmg}`);if(bom.length)l.push('<b>Forte contra:</b> '+bom.map(x=>NOMES_ARM[x]).join(', '));if(ruim.length)l.push('<b>Fraco contra:</b> '+ruim.map(x=>NOMES_ARM[x]).join(', '))}
 return `<h3>${d.n}</h3><p>${DESC[k]||''}</p>${l.map(x=>`<p>${x}</p>`).join('')}`;
}
function abreEnc(){
 $('ency').style.display='flex';const l=$('encLista');l.innerHTML='';
 if(!enc){const r=new THREE.WebGLRenderer({canvas:$('encCanvas'),antialias:true,alpha:true});r.setSize(260,220,false);const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x555544,.95));const luz=new THREE.DirectionalLight(0xffeecc,.8);luz.position.set(1,2,1);s.add(luz);enc={r,s,cam:new THREE.PerspectiveCamera(30,260/220,1,3000),obj:null}}
 for(const k of [...Object.keys(U),...Object.keys(B)]){const b=document.createElement('button');b.textContent=(U[k]||B[k]).n;b.onclick=()=>mostraEnc(k);l.appendChild(b)}
 mostraEnc('tan');gira();
}
function mostraEnc(k){
 if(enc.obj)enc.s.remove(enc.obj);const g0=new THREE.Group(),m=U[k]?modeloUnidade({k,t:0,id:1}):modeloPredio({k,t:0,cx:0,cy:0});g0.add(m);enc.s.add(g0);enc.obj=g0;
 const cx=new THREE.Box3().setFromObject(m),c=cx.getCenter(new THREE.Vector3()),t=cx.getSize(new THREE.Vector3()),r=Math.max(t.x,t.y,t.z);m.position.set(-c.x,-c.y,-c.z);
 enc.cam.position.set(0,r*1.05,r*2.1);enc.cam.lookAt(0,0,0);$('encTexto').innerHTML=fichaDe(k);
}
function gira(){
 if($('ency').style.display==='none')return;
 const antes=fogData.slice();fogData.fill(255);fogTex.needsUpdate=true;enc.obj.rotation.y+=.012;enc.r.render(enc.s,enc.cam);fogData.set(antes);fogTex.needsUpdate=true;requestAnimationFrame(gira);
}
$('bEnc').onclick=abreEnc;$('bFecharEnc').onclick=()=>$('ency').style.display='none';
$('bHistoria').onclick=()=>cena_(historia().cap);
$('bCidade').onclick=()=>{modo='cidade';comecar(1)};
$('bDesafio').onclick=()=>{modo='desafio';comecar(1)};
// ----- som: ritmo de combate, chuva e vento -----
let ambiente=null,batida=0;
setInterval(()=>{
 if(!ac)return;
 if(!ambiente){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoBuf;s.loop=true;f.type='bandpass';f.Q.value=.6;g.gain.value=0;s.connect(f);f.connect(g);g.connect(saidaSom);s.start();ambiente={f,g}}
 const chove=clima==='chuva'||clima==='tempestade',vento=bioma==='neve'||bioma==='deserto';
 ambiente.f.frequency.value=chove?2600:420+Math.sin(performance.now()/1700)*160;
 ambiente.g.gain.value=rodando&&!mudo?(chove?.07:vento?.09:bioma==='selva'?.03:0):0;
 if(rodando&&musicaLig&&!mudo&&tiros.length>2){batida++;tom(batida%4===0?70:110,0,.12,.09,'sine');if(batida%2)chiado(.05,5000,.05)}
 if(rodando&&!mudo&&bioma==='selva'&&Math.random()<.03){tom(1800+Math.random()*900,0,.08,.02,'sine');tom(2100+Math.random()*900,.1,.1,.02,'sine')}
},260);
