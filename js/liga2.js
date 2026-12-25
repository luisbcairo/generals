// ---------- liga à interface ----------
const _em=em;
em=(px,py)=>{const a=_em(px,py);if(a&&!(a.u&&!enxerga(a)))return a;return pontos.find(p=>{if(!p.casa)return false;const c=tela(p.x,18,p.y);return Math.hypot(c.x-px,c.y-py)<34})};
const _atualizaPainel=atualizaPainel;
atualizaPainel=function(){
 _atualizaPainel();botoesPoder();
 const s=textoStatus();$('objetivo').textContent=s;$('objetivo').style.display=s?'block':'none';
 const e=sel[0],bot=$('botoes');
 if(e&&e.t===0&&!colocando&&!mira&&!patrulhando){
  const quer=e.k==='eng'&&!bot.querySelector('[data-x=mina]');
  if(quer){botao('Mina terrestre','150 cr',()=>{alvoPoder='mina';avisar('Clique onde enterrar a mina')},din[0]<150,null,'n').dataset.x='mina'}
  const cheio=(e.k==='apc'||e.k==='bun')&&e.dentro&&e.dentro.length;
  let b=bot.querySelector('[data-x=sair]');
  if(cheio&&!b){botao(`Desembarcar (${e.dentro.length})`,'',()=>desembarca(e),false,null,'u').dataset.x='sair'}
 }
};
