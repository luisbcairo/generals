// ---------- menu em abas ----------
function abreAba(a){
 $('capa').dataset.aba=a;
 document.querySelectorAll('#abas button').forEach(b=>b.classList.toggle('ativo',b.dataset.aba===a));
 document.querySelectorAll('#capa section[data-em]').forEach(s=>s.hidden=!s.dataset.em.split(' ').includes(a));
 // ao sair das campanhas, volta para a escaramuça
 if(a!=='campanhas'){document.querySelector('[data-modo="livre"]').click();for(const id of ['chefoes','operacoes','campanha','conquista'])$(id).style.display='none';
  document.querySelectorAll('button[data-modo]').forEach(b=>{if(b.dataset.modo!=='livre')b.classList.remove('ativo')})}
 if(a==='exercito')telaExercito();
}
document.querySelectorAll('#abas button').forEach(b=>b.onclick=()=>abreAba(b.dataset.aba));
// cada lista das campanhas fecha as outras
const LISTAS={campanha:'[data-modo="campanha"]',conquista:'[data-modo="conquista"]',chefoes:'#bChefoes',operacoes:'#bOps'};
for(const [id,sel_] of Object.entries(LISTAS))document.querySelector(sel_).addEventListener('click',()=>{for(const o in LISTAS)if(o!==id)$(o).style.display='none'});
abreAba('jogar');
