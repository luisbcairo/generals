// ---------- interface ----------
function botao(txt,sub,fn,off,chave,tecla){const b=document.createElement('button');
 const t=tecla||TECLAS[$('botoes').children.length];
 b.innerHTML=(ICO[chave]?`<img src="${ICO[chave]}" alt="">`:'')+`<span>${txt}${sub?`<small>${sub}</small>`:''}</span>`+(t?`<kbd>${t.toUpperCase()}</kbd>`:'');
 b.dataset.tecla=t||'';if(DESC[chave]){b.title=DESC[chave];b.onpointerenter=()=>$('dica').textContent=DESC[chave];b.onpointerleave=()=>$('dica').textContent=''}
 b.onclick=()=>{fn();b.blur()};b.disabled=!!off;$('botoes').appendChild(b);return b}
let assinatura='';
function painel(){assinatura=''}
function atualizaPainel(){
 const e=sel[0];
 const ass=[sel.map(s=>s.id||'m').join(),colocando,mira,patrulhando,e&&e.feito===1,e&&e.fila&&e.fila.join(),e&&e.carga>=SUPT,din[0]>>6,tem(0,'qua'),tem(0,'fab'),Object.keys(pesq[0]).join()].join('|');
 let info='Nada selecionado. Selecione o Comando para treinar ou o Engenheiro para construir.';
 if(e){
  if(e.mina)info=`Minério: ${Math.round(e.q)} restantes`;
  else if(sel.length>1)info=`${sel.length} unidades selecionadas`;
  else info=`<b>${e.k==='sup'?FAC[fac[e.t]].sup:def(e).n}</b> ${e.t?'(inimigo)':''} · vida ${Math.ceil(e.hp)}/${Math.round(e.max)}${e.b&&e.feito<1?` · obra ${e.feito*100|0}%`:''}${e.fila&&e.fila.length?` · na fila: ${e.fila.length} (${e.prog*100|0}%)`:''}${e.k==='sup'&&e.feito===1?` · carga ${e.carga/SUPT*100|0}%`:''}`;
 }
 if(colocando)info=`Escolha onde erguer: ${B[colocando].n} (perto da sua base)`;
 if(mira)info='Clique no alvo da superarma';
 if(patrulhando)info='Clique no outro ponto da patrulha';
 if($('info').innerHTML!==info)$('info').innerHTML=info;
 if(ass===assinatura)return;assinatura=ass;$('botoes').innerHTML='';
 $('dica').textContent='';
 if(colocando||mira||patrulhando){botao('Cancelar','Esc',()=>{colocando=null;mira=patrulhando=false;painel()});return}
 if(!e||e.t!==0)return;
 if(e.b&&e.feito===1&&B[e.k].faz){
  for(const k of B[e.k].faz){
   if(!podeProduzir(0,k)||(UPG[k]&&(pesq[0][k]||e.fila.includes(k))))continue;
   const d=item(0,k),off=din[0]<d.c||e.fila.length>=5;
   botao((UPG[k]?'Pesquisar ':'Treinar ')+d.n,d.c+' cr',()=>{if(din[0]>=d.c&&e.fila.length<5){din[0]-=d.c;e.fila.push(k);painel()}},off,k);
  }
  if(e.fila.length)botao('Cancelar último','',()=>{const k=e.fila.pop();din[0]+=item(0,k).c;if(!e.fila.length)e.prog=0;painel()});
 }
 if(e.k==='sup'&&e.feito===1)botao('Disparar '+FAC[fac[0]].sup,e.carga>=SUPT?'pronto':'carregando',()=>{mira=true;painel()},e.carga<SUPT,'sup');
 if(e.k==='eng')for(const k of ['qua','ger','ref','tor','taa','fab','sup','mur','est','pis']){const d=B[k],falta=d.req&&!tem(0,d.req),ja=k==='sup'&&vivos(0,'sup').length;
  botao(k==='sup'?FAC[fac[0]].sup:d.n,ja?'já existe':falta?'requer '+B[d.req].n:d.c+' cr',()=>{colocando=k;painel()},falta||ja||din[0]<d.c,k)}
 if(sel.some(s=>s.u)){botao('Parar','',parar,false,null,'b');
  if(sel.some(s=>s.u&&UT[0][s.k].dmg)){botao('Manter posição','',manterPosicao,false,null,'h');botao('Patrulhar','',()=>{patrulhando=true;painel()},false,null,'p')}}
}
function podeColocar(cx,cy,s){
 if(!livre(cx,cy,s))return false;
 for(let y=0;y<s;y++)for(let x=0;x<s;x++)if(!visto[(cy+y)*N+cx+x])return false;
 const c={x:(cx+s/2)*T,y:(cy+s/2)*T};
 return vivos(0).some(e=>e.b&&dist(e,c)<12*T)&&!ents.some(e=>e.u&&Math.abs(e.x-c.x)<s*T/2&&Math.abs(e.y-c.y)<s*T/2);
}
function colocar(px,py){
 const d=B[colocando],cx=Math.floor(px/T-d.s/2+.5),cy=Math.floor(py/T-d.s/2+.5);
 mapaOcup();
 if(!podeColocar(cx,cy,d.s)){avisar('Local inválido: use área livre perto da base');return}
 if(din[0]<d.c){avisar('Créditos insuficientes');return}
 din[0]-=d.c;const p=predio(colocando,0,cx,cy,false);mapaOcup();
 for(const s of sel)if(s.k==='eng'){s.ordem='obra';s.alvo=p;s.cam=null}
 if(!(colocando==='mur'&&teclas.shift&&din[0]>=B.mur.c))colocando=null;painel();
}
function em(px,py){
 posicionaCamera();
 const perto=(x,h,y,r)=>{const c=tela(x,h,y),b=tela(x+r,h,y);return Math.hypot(c.x-px,c.y-py)<Math.max(14,Math.abs(b.x-c.x))};
 const l=ents.filter(e=>enxerga(e)&&(perto(e.x,e.b?18:chaoY(e),e.y,e.r+5)||(e.b&&perto(e.x,0,e.y,e.r))));
 return l.find(e=>e.u)||l[0]||minas.find(m=>m.q>0&&perto(m.x,5,m.y,m.r));
}
function plantaMina(w){if(din[0]>=150&&visto[(w.y/T|0)*N+(w.x/T|0)]&&!bloqueado(w.x/T|0,w.y/T|0)&&vivos(0,'eng').some(e=>dist(e,w)<9*T)){din[0]-=150;armadilhas.push({x:w.x,y:w.y,t:0,vista:true});som('pronto')}else avisar('A mina precisa ficar perto de um Engenheiro')}
function comando(px,py,soMover,fila){
 const w=solo(px,py),a=em(px,py);
 const p=sel.find(e=>e.b&&e.t===0&&B[e.k].faz);
 if(p){p.rally=w;return}
 ordenar(sel,a,w.x,w.y,soMover,fila);
}
let rato=null,arr=null,teclas={},dpr=1;
const pos=ev=>{const r=hud.getBoundingClientRect();return{x:ev.clientX-r.left,y:ev.clientY-r.top}};
hud.addEventListener('contextmenu',e=>e.preventDefault());
// bolinha do mouse: segurar e arrastar move o mapa
let pan=null;
hud.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()});
hud.addEventListener('auxclick',e=>e.preventDefault());
hud.addEventListener('pointerdown',ev=>{
 if(ev.button===1){ev.preventDefault();pan=pos(ev);hud.setPointerCapture(ev.pointerId);hud.style.cursor='grabbing';return}
 if(!rodando)return;const p=pos(ev);rato=p;
 if(ev.button===2){if(colocando||mira||patrulhando||alvoPoder){colocando=null;alvoPoder=null;mira=patrulhando=false;painel()}else comando(p.x,p.y,ev.altKey,ev.shiftKey);return}
 hud.setPointerCapture(ev.pointerId);
 arr={x:p.x,y:p.y,cx:cam.x,cy:cam.y,toque:ev.pointerType!=='mouse',caixa:false,andou:false};
});
const soltaPan=()=>{pan=null;hud.style.cursor=''};
hud.addEventListener('lostpointercapture',soltaPan);
hud.addEventListener('pointermove',ev=>{
 if(pan){if(!(ev.buttons&4)){soltaPan();return}const p=pos(ev),a=solo(pan.x,pan.y),b=solo(p.x,p.y);cam.x+=a.x-b.x;cam.y+=a.y-b.y;limita();pan=p;rato=p;return}
 rato=pos(ev);if(!arr)return;
 if(Math.hypot(rato.x-arr.x,rato.y-arr.y)>8){arr.andou=true;
  if(arr.toque){cam.x=arr.cx;cam.y=arr.cy;const a=solo(arr.x,arr.y),b=solo(rato.x,rato.y);cam.x+=a.x-b.x;cam.y+=a.y-b.y;limita()}else if(!colocando&&!mira&&!patrulhando&&!alvoPoder)arr.caixa=true}
});
hud.addEventListener('pointercancel',()=>arr=null);
hud.addEventListener('pointerup',ev=>{
 if(ev.button===1){soltaPan();return}
 if(!arr)return;const a=arr,p=pos(ev);arr=null;
 if(a.toque&&a.andou)return;
 const px=p.x,py=p.y;
 if(alvoPoder){const w=solo(px,py),k=alvoPoder;alvoPoder=null;
  if(k!=='mina')usaPoder(0,k,w.x,w.y);else plantaMina(w);
  painel();return}
 if(colocando){const w=solo(px,py);colocar(w.x,w.y);return}
 if(patrulhando){const w=solo(px,py);patrulha(w.x,w.y);patrulhando=false;painel();return}
 if(mira){const w=solo(px,py),p=vivos(0,'sup')[0];if(p&&p.carga>=SUPT)dispara(p,w.x,w.y);mira=false;painel();return}
 if(a.caixa){
  const x0=Math.min(a.x,p.x),x1=Math.max(a.x,p.x),y0=Math.min(a.y,p.y),y1=Math.max(a.y,p.y);posicionaCamera();
  sel=ents.filter(e=>{if(!e.u||e.t!==0)return false;const c=tela(e.x,chaoY(e),e.y);return c.x>=x0&&c.x<=x1&&c.y>=y0&&c.y<=y1});
  if(sel.some(e=>UT[e.t][e.k].dmg))sel=sel.filter(e=>UT[e.t][e.k].dmg);
 }else{
  const o=em(px,py);
  if(a.toque&&sel.some(e=>e.u&&e.t===0)&&!(o&&o.u&&o.t===0)&&!(o&&o.b&&o.t===0&&o.feito===1&&o.hp>=o.max))comando(px,py);
  else if(a.toque&&!o&&sel.some(e=>e.b&&B[e.k].faz))sel=[];
  else sel=o?[o]:[];
 }
 painel();
});
mini.addEventListener('pointerdown',ev=>{const r=mini.getBoundingClientRect();centra((ev.clientX-r.left)/r.width*W,(ev.clientY-r.top)/r.height*W)});
addEventListener('keydown',e=>{teclas[e.key.toLowerCase()]=1;if(e.key==='Escape'){if($('menu').style.display==='flex'){abreMenu();return}colocando=null;alvoPoder=null;mira=patrulhando=false;sel=[];painel()}
 if(rodando&&!e.ctrlKey&&!e.metaKey&&!e.repeat){const b=[...$('botoes').children].find(b=>b.dataset.tecla===e.key.toLowerCase()&&!b.disabled);if(b){e.preventDefault();b.click();return}}
 const n=/^Digit([1-9])$/.exec(e.code);
 if(n&&rodando){e.preventDefault();const k=n[1];
  if(e.ctrlKey||e.metaKey||e.shiftKey){grupos[k]=sel.filter(s=>s.u&&s.t===0);if(grupos[k].length)avisar('Grupo '+k+' salvo')}
  else{const g1=(grupos[k]||[]).filter(s=>s.hp>0);if(g1.length){sel=g1;painel();const t=performance.now();if(t-(ultTecla[k]||0)<400)centra(g1[0].x,g1[0].y);ultTecla[k]=t}}}if(e.key.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>teclas[e.key.toLowerCase()]=0);
addEventListener('blur',()=>teclas={});
function limita(){const m=Math.min(W/2,Math.max(80,240*cam.z*(camera.aspect||1.5)));cam.x=Math.max(m,Math.min(W-m,cam.x));cam.y=Math.max(100,Math.min(W-40,cam.y))}
function centra(x,y){cam.x=x;cam.y=y;limita()}
function focaBase(){const q=ents.find(e=>e.t===0&&e.k==='qg');if(q)centra(q.x,q.y)}
function zoom(f){cam.z=Math.max(.55,Math.min(1.8,cam.z*f))}
function tamanho(){dpr=qualidade==='baixa'?.75:qualidade==='media'?1:Math.min(2,devicePixelRatio||1);const r=$('tela').getBoundingClientRect();if(!r.width||!r.height)return;
 ren.setPixelRatio(dpr);ren.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
 hud.width=r.width*dpr;hud.height=r.height*dpr}
new ResizeObserver(tamanho).observe($('tela'));
hud.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9)},{passive:false});
$('bMais').onclick=()=>zoom(.85);$('bMenos').onclick=()=>zoom(1.18);
$('bArmy').onclick=()=>{sel=vivos(0).filter(e=>e.u&&UT[e.t][e.k].dmg);painel();if(!sel.length)avisar('Você ainda não tem tropas')};
$('bBase').onclick=()=>{focaBase();sel=vivos(0,'qg');painel()};
$('bPausa').onclick=()=>{if(fim||$('capa').style.display!=='none')return;rodando=!rodando;$('bPausa').textContent=rodando?'Pausar':'Continuar'};
function comecar(d){dif=d;tut=0;tutOn=$('oTut').checked;$('capa').style.display='none';$('bPausa').textContent='Pausar';ligaSom();
 const eu=+$('selFac').value;let ele=+$('selIni').value;if(ele<0)ele=(eu+1+(Math.random()*2|0))%3;fac=[eu,ele];
 clima=$('selClima').value;cicloDia=$('oDia').checked;mapa=modo==='campanha'?MISSOES[missao].mapa:+$('selMapa').value;if(mapa===3){mapaProprio=ler('fronteira-mapa',null);if(!mapaProprio)mapa=0}
 if(modo==='campanha')dif=MISSOES[missao].dif;montaMapa();novo();preparaModo();rodando=true}
$('bSom').onclick=()=>{mudo=!mudo;if(saidaSom)saidaSom.gain.value=mudo?0:volume;$('bSom').textContent=mudo?'Som: não':'Som: sim'};
$('capa').querySelectorAll('button[data-dif]').forEach(b=>b.onclick=()=>comecar(+b.dataset.dif));
const hora=()=>(relogio/60|0)+':'+String(relogio%60|0).padStart(2,'0');
let ult=performance.now();
function quadro(t){
 const dt=Math.min(.05,(t-ult)/1000);ult=t;
 const v=600*dt;
 if(teclas.a||teclas.arrowleft)cam.x-=v;if(teclas.d||teclas.arrowright)cam.x+=v;
 if(teclas.w||teclas.arrowup)cam.y-=v;if(teclas.s||teclas.arrowdown)cam.y+=v;
 limita();
 if(rodando){let r=dt*velJogo;while(r>0&&!fim){const p=Math.min(.05,r);passo(p);r-=p}for(const f of fx)f.v-=dt;fx=fx.filter(f=>f.v>0)}
 atualizaTutorial();
 if(avisoT>0&&(avisoT-=dt)<=0)$('aviso').style.display='none';
 $('cred').textContent=din[0]|0;{const en=energia(0);$('ener').textContent=en.u+'/'+en.g;$('ener').style.color=en.ok?'#e9c85a':'#ff6a55'}
 {const l=ents.filter(e=>e.k==='sup'&&e.feito===1).map(e=>(e.t?'Inimigo: ':'Superarma: ')+(e.carga>=SUPT?'PRONTA':Math.ceil(SUPT-e.carga)+'s'));$('supT').textContent=l.join(' · ')}$('pop').textContent=vivos(0).filter(e=>e.u).length;$('tempo').textContent=hora();
 atualizaPainel();desenha(dt);requestAnimationFrame(quadro);
}
$('bMenu').onclick=abreMenu;$('bVoltar').onclick=abreMenu;$('bSalvar').onclick=salvar;$('bTut').onclick=()=>{tutOn=false};
$('bContinuar').onclick=carregar;if(lerSave())$('bContinuar').style.display='';
$('oVol').oninput=e=>{volume=+e.target.value;if(saidaSom&&!mudo)saidaSom.gain.value=volume;guardaOpcoes()};
$('oVel').onchange=e=>{velJogo=+e.target.value;guardaOpcoes()};
$('oGraf').onchange=e=>{qualidade=e.target.value;aplicaQualidade();guardaOpcoes()};
try{const o=JSON.parse(localStorage.getItem('fronteira-opcoes'));if(o){volume=o.volume;velJogo=o.velJogo;qualidade=o.qualidade;$('oVol').value=volume;$('oVel').value=velJogo;$('oGraf').value=qualidade}}catch(err){}
// modos de jogo, campanha e editor
function listaMissoes(){const feitas=ler('fronteira-campanha',0),el=$('campanha');el.innerHTML='';
 MISSOES.forEach((m,i)=>{const b=document.createElement('button');b.innerHTML=`<b>${m.n}</b> ${i<feitas?'✓':''}<br>${m.texto}`;b.disabled=i>feitas;b.onclick=()=>{missao=i;comecar(m.dif)};el.appendChild(b)})}
document.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{modo=b.dataset.modo;document.querySelectorAll('[data-modo]').forEach(o=>o.classList.toggle('ativo',o===b));
 $('campanha').style.display=modo==='campanha'?'block':'none';if(modo==='campanha')listaMissoes();document.querySelectorAll('button[data-dif]').forEach(o=>o.style.display=modo==='campanha'?'none':'')});
$('bEditor').onclick=()=>{grade=ler('fronteira-mapa',null)||new Array(N*N).fill(0);$('editor').style.display='flex';desenhaEditor()};
$('bFecharEd').onclick=()=>$('editor').style.display='none';
$('bLimpar').onclick=()=>{grade.fill(0);desenhaEditor()};
$('oEsp').onchange=e=>espelho=e.target.checked;
document.querySelectorAll('[data-pincel]').forEach(b=>b.onclick=()=>{pincel=+b.dataset.pincel;document.querySelectorAll('[data-pincel]').forEach(o=>o.classList.toggle('ativo',o===b))});
$('grade').onpointerdown=e=>{$('grade').setPointerCapture(e.pointerId);pinta(e)};$('grade').onpointermove=e=>{if(e.buttons)pinta(e)};
$('bGravarMapa').onclick=()=>{if(!mapaValido()){$('edMsg').textContent='Não há caminho entre as duas bases. Abra uma passagem.';return}gravar('fronteira-mapa',grade);$('selMapa').value='3';$('edMsg').textContent='Mapa salvo. Ele já está escolhido em "Meu mapa".'};
$('oMus').onchange=e=>musicaLig=e.target.checked;$('oVoz').onchange=e=>vozLig=e.target.checked;
