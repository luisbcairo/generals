// ---------- multiplayer: um jogador hospeda e calcula a partida; o outro envia ordens ----------
let papel=null,peer=null,conn=null,acum=0,fimEnviado=false;
const PREFIXO='fronteira-aco-';
function carregaPeer(){return window.Peer?Promise.resolve():new Promise((ok,erro)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.2/peerjs.min.js';s.onload=ok;s.onerror=()=>erro(new Error('sem acesso ao serviço de conexão'));document.head.appendChild(s)})}
const redeTxt=t=>$('redeMsg').textContent=t;
const envia=m=>{if(conn&&conn.open)conn.send(m)};
function abrePeer(id){return carregaPeer().then(()=>new Promise((ok,erro)=>{const p=id?new Peer(id,window.PEER_OPTS):new Peer(window.PEER_OPTS);p.on('open',()=>ok(p));p.on('error',erro)}))}
function falhou(e){redeTxt('Não foi possível conectar ('+(e.type||e.message)+'). O multiplayer precisa de internet e funciona no site do GitHub Pages, não na prévia do artifact.')}
function liga(c){conn=c;c.on('data',recebe);c.on('close',()=>{if(papel&&!fim&&rodando){avisar('A conexão com o outro jogador caiu');avisoT=10;if(papel==='cliente')rodando=false}conn=null})}
$('bCriar').onclick=()=>{
 const cod=Array.from({length:6},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');redeTxt('Criando sala...');
 abrePeer(PREFIXO+cod).then(p=>{peer=p;redeTxt('Código da sala: '+cod+' — envie ao seu amigo e aguarde.');
  p.on('connection',c=>{if(conn){c.close();return}liga(c)})}).catch(falhou);
};
$('bEntrar').onclick=()=>{
 const cod=$('codigo').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(cod)){redeTxt('Digite os 6 caracteres do código.');return}
 redeTxt('Conectando...');ligaSom();
 abrePeer().then(p=>{peer=p;const c=p.connect(PREFIXO+cod,{reliable:true,serialization:'json'});p.on('error',falhou);c.on('open',()=>{liga(c);papel='cliente';envia({m:'ola',fac:Math.max(0,Math.min(2,+$('selFac').value||0))});redeTxt('Conectado. Aguardando a partida...')})}).catch(falhou);
};
function iniciaHospedeiro(facAmigo){
 papel='hospede';fimEnviado=false;modo='livre';$('selBandos').value='duelo';$('selIni').value=String(facAmigo);$('selPers').value='equilibrado';$('oTut').checked=false;
 comecar(1);ia.pensa=1e9;ia.prox=1e9;pensaPoder=1e9;velJogo=1;
 envia({m:'inicio',mapa,mapaProprio:mapa===3?mapaProprio:null,fac,clima,cicloDia,bioma,arranjo});
}
function iniciaCliente(d){
 modo='livre';arranjo='duelo';bioma=d.bioma;clima=d.clima;cicloDia=d.cicloDia;mapa=d.mapa;if(d.mapaProprio)mapaProprio=d.mapaProprio;fac=[d.fac[1],d.fac[0]];dif=1;tutOn=false;
 montaMapa();novo();$('capa').style.display='none';rodando=true;ents=[];sel=[];avisar('Partida iniciada. Sua base fica no canto superior direito');avisoT=6;
}
const CAMPOS=['id','k','t','x','y','ang','hp','max','r','b','u','cx','cy','feito','fila','prog','carga','nv','ordem','mun','rally','emp','queda','revelado','mata','detectado'];
function foto(){
 return{m:'foto',rel:relogio,din,pesq,G,golpes,minas:minas.map(q=>q.q|0),ev:novosEv.splice(0),
  pontos:pontos.map(p=>[p.dono,p.prog,p.bun?p.bun.id:0]),pontes:pontes.map(p=>p.hp),armadilhas,gelo:[...gelo],
  ents:ents.map(e=>{const o={};for(const c of CAMPOS)if(e[c]!==undefined)o[c]=e[c];if(e.dentro)o.dentro=e.dentro.map(u=>({id:u.id,k:u.k,t:u.t,hp:u.hp}));if(e.alvo&&e.alvo.id)o.alvoId=e.alvo.id;o.andando=e.cam&&e.cam.length?1:0;return o})};
}
let porIdC=new Map(),carregados=0;
function aplicaFoto(f){
 relogio=f.rel;din=[f.din[1],f.din[0]];pesq=[f.pesq[1],f.pesq[0]];G=[f.G[1],f.G[0]];
 const vira=o=>{if(o.t>=0)o.t=1-o.t;return o};
 const novoMapa=new Map();
 ents=f.ents.map(d=>{vira(d);if(d.dentro)d.dentro.forEach(vira);let e=porIdC.get(d.id);
  if(e){const x=e.x,y=e.y;Object.assign(e,d);e.tx=d.x;e.ty=d.y;if(e.u&&Math.hypot(d.x-x,d.y-y)<90){e.x=x;e.y=y}}else{e=d;e.tx=d.x;e.ty=d.y;e.fila=e.fila||[]}
  novoMapa.set(e.id,e);return e});
 porIdC=novoMapa;
 for(const e of ents){e.cam=e.andando?[{x:e.tx,y:e.ty}]:null;e.alvo=e.alvoId?porIdC.get(e.alvoId):null}
 const antes=sel.length;sel=sel.filter(s=>s.mina||porIdC.has(s.id));if(antes!==sel.length)painel();
 golpes=f.golpes.map(vira);f.minas.forEach((q,i)=>minas[i].q=q);
 f.pontos.forEach(([dono,prog,bun],i)=>{const p=pontos[i];p.dono=dono<0?dono:1-dono;p.prog=prog;p.bun=bun?porIdC.get(bun):null});
 f.pontes.forEach((hp,i)=>pontes[i]&&(pontes[i].hp=hp));armadilhas=f.armadilhas.map(vira).map(m=>({...m,vista:m.t===0}));gelo=new Set(f.gelo);
 f.ev.forEach(ev=>soltaEvento(ev,porIdC));
 mapaOcup();visao();
 // o painel só é refeito quando algo muda, senão o clique se perde entre duas fotos
 const c=sel[0],k=c&&c.dentro?c.dentro.length:0;if(k!==carregados){carregados=k;painel()}
}
// o amigo não simula nada: só suaviza o movimento entre as fotos
const _passo6=passo;
passo=function(dt){
 if(papel==='cliente'){const k=Math.min(1,dt*10);for(const e of ents)if(e.u){e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;if(e.coice>0);}andaTiros(dt);return}
 _passo6(dt);
 if(papel==='hospede'){
  const fila=ents.filter(e=>e.t===1&&e.u&&e.ordens&&e.ordens.length&&e.ordem==='parado');
  if(fila.length)comoAmigo(()=>fila.forEach(proximaOrdem));
  acum+=dt;if(acum>=.1){acum=0;envia(foto())}
 }
};
// executa uma ordem do amigo com as mesmas funções do jogador 1, trocando os lados por um instante
function comoAmigo(fn){
 const guard={sel,colocando,mira,patrulhando,alvoPoder,av:avisar,so:som,fa:fala,pa:painel,vi:visto};
 avisar=t=>envia({m:'aviso',t});som=()=>{};fala=()=>{};visto=new Uint8Array(N*N).fill(1);
 permuta([1,0]);try{fn()}finally{permuta([1,0]);({sel,colocando,mira,patrulhando,alvoPoder}=guard);avisar=guard.av;som=guard.so;fala=guard.fa;visto=guard.vi}
}
const num=v=>Number.isFinite(v)?Math.max(0,Math.min(W-1,v)):0;
function ordemDoAmigo(d){
 comoAmigo(()=>{
  const meu=id=>ents.find(e=>e.id===id&&e.t===0&&e.hp>0),lista=(d.ids||[]).map(meu).filter(Boolean),e=meu(d.id);
  const x=num(d.x),y=num(d.y);
  if(d.c==='ordem'){const alvo=d.alvo?ents.find(o=>o.id===d.alvo)||null:d.mina>=0?minas[d.mina]||null:null;ordenar(lista,alvo,x,y,!!d.so,!!d.fila)}
  if(d.c==='obra'&&B[d.k]&&d.k!=='bun'&&d.k!=='qg'){const b=B[d.k];if((!b.req||tem(0,b.req))&&!(d.k==='sup'&&vivos(0,'sup').length)){colocando=d.k;sel=lista;colocar((d.cx+b.s/2)*T,(d.cy+b.s/2)*T)}}
  if(d.c==='fila'&&e&&e.b&&e.feito===1&&(B[e.k].faz||[]).includes(d.k)&&podeProduzir(0,d.k)&&!(UPG[d.k]&&(pesq[0][d.k]||e.fila.includes(d.k)))){const it=item(0,d.k);if(din[0]>=it.c&&e.fila.length<5){din[0]-=it.c;e.fila.push(d.k)}}
  if(d.c==='desfaz'&&e&&e.fila&&e.fila.length){const k=e.fila.pop();din[0]+=item(0,k).c;if(!e.fila.length)e.prog=0}
  if(d.c==='parar'){sel=lista;parar()}
  if(d.c==='manter'){sel=lista;manterPosicao()}
  if(d.c==='patrulha'){sel=lista;patrulha(x,y)}
  if(d.c==='sair'&&e&&e.dentro)desembarca(e);
  if(d.c==='rally'&&e&&e.b)e.rally={x,y};
  if(d.c==='super'){const s=vivos(0,'sup')[0];if(s&&s.feito===1&&s.carga>=SUPT)dispara(s,x,y)}
  if(d.c==='poder'&&PODER[d.k])usaPoder(0,d.k,x,y);
  if(d.c==='compra'&&PODER[d.k])compraPoder(0,d.k);
  if(d.c==='mina')plantaMina({x,y});
 });
}
function recebe(d){
 if(!d||typeof d!=='object')return;
 if(papel!=='cliente'){if(d.m==='ola'){iniciaHospedeiro([0,1,2].includes(d.fac)?d.fac:0)}else if(d.m==='ordem'&&papel==='hospede'&&!fim)ordemDoAmigo(d);return}
 if(d.m==='inicio')iniciaCliente(d);
 if(d.m==='foto'&&!fim)aplicaFoto(d);
 if(d.m==='aviso')avisar(String(d.t).slice(0,120));
 if(d.m==='fim'){encerra(!d.venceu)}
}
const manda=o=>envia({m:'ordem',...o});
const cli=()=>papel==='cliente';
const ids=()=>sel.filter(s=>s.u&&s.t===0).map(s=>s.id);
const _ordenar3=ordenar;
ordenar=function(lista,alvo,x,y,so,fila){if(!cli())return _ordenar3(lista,alvo,x,y,so,fila);const l=lista.filter(e=>e.u&&e.t===0);if(!l.length)return;manda({c:'ordem',ids:l.map(e=>e.id),alvo:alvo&&alvo.id,mina:alvo&&alvo.mina?minas.indexOf(alvo):-1,x,y,so,fila});fx.push({x,y,v:.5,m:'#9f6',r:16})};
const _colocar=colocar;
colocar=function(px,py){if(!cli())return _colocar(px,py);const d=B[colocando],cx=Math.floor(px/T-d.s/2+.5),cy=Math.floor(py/T-d.s/2+.5);if(!podeColocar(cx,cy,d.s)){avisar('Local inválido');return}manda({c:'obra',k:colocando,cx,cy,ids:ids()});colocando=null;painel()};
const _comando=comando;
comando=function(px,py,so,fila){if(cli()){const p=sel.find(e=>e.b&&e.t===0&&B[e.k].faz);if(p){const w=solo(px,py);manda({c:'rally',id:p.id,x:w.x,y:w.y});return}}_comando(px,py,so,fila)};
const _patrulha=patrulha;
patrulha=(x,y)=>cli()?manda({c:'patrulha',ids:ids(),x,y}):_patrulha(x,y);
const _plantaMina=plantaMina;
plantaMina=w=>cli()?manda({c:'mina',x:w.x,y:w.y}):_plantaMina(w);
const _dispara2=dispara;
dispara=(p,x,y)=>cli()?manda({c:'super',x,y}):_dispara2(p,x,y);
const _usaPoder2=usaPoder;
usaPoder=(t,k,x,y)=>cli()?manda({c:'poder',k,x,y}):_usaPoder2(t,k,x,y);
const _compraPoder=compraPoder;
compraPoder=(t,k)=>cli()?manda({c:'compra',k}):_compraPoder(t,k);
const _botao=botao;
botao=function(txt,sub,fn,off,chave,tecla){
 if(cli()){const e=sel[0];
  if(/^(Treinar|Pesquisar) /.test(txt))fn=()=>manda({c:'fila',id:e.id,k:chave});
  else if(txt==='Cancelar último')fn=()=>manda({c:'desfaz',id:e.id});
  else if(txt==='Parar')fn=()=>manda({c:'parar',ids:ids()});
  else if(txt==='Manter posição')fn=()=>manda({c:'manter',ids:ids()});
  else if(txt.startsWith('Desembarcar'))fn=()=>manda({c:'sair',id:e.id});
 }
 return _botao(txt,sub,fn,off,chave,tecla);
};
const _encerra3=encerra;
encerra=function(v){
 if(papel==='hospede'&&!fimEnviado){fimEnviado=true;envia({m:'fim',venceu:v})}
 _encerra3(v);
 if(papel)$('capa').querySelectorAll('button').forEach(b=>{if(b.textContent==='Jogar de novo'||b.id==='bReplay'&&papel==='cliente')b.remove()});
};
const _salvar=salvar;
salvar=function(){if(papel){avisar('Partidas online não podem ser salvas');return}_salvar()};
