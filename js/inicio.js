// ---------- inicialização ----------
criaPontos();G=[novoG(),novoG()];
montaMapa();tamanho();novo();visao();geraIcones();aplicaQualidade();requestAnimationFrame(quadro);
$('bContinuar').onclick=carregar;
// a tela de resultado substitui o menu; aqui ele volta antes de iniciar outra partida, com as opções escolhidas
const MENU=$('capa').firstElementChild,_comecarMenu=comecar;
comecar=function(d){if(!MENU.isConnected)$('capa').replaceChildren(MENU);_comecarMenu(d)};
if(location.protocol.startsWith('http')&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
