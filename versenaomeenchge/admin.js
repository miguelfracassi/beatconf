
const PAGE=document.body.dataset.page,AN={all:'Todas as arenas',stadium:'Beat Stadium',arena:'Beat Arena',festival:'Beat Festival',hall:'Beat Hall'};
let PASS=sessionStorage.ap||'',D={days:[],bookings:[]},scope='all';
const call=b=>api('admin',b,{'x-admin-pass':PASS}).then(j=>D=j);
const app=$('#app'),navb=`<nav style="margin-bottom:12px"><a class="${PAGE=='days'?'on':''}" href="/admin/days/">Dias</a><a class="${PAGE=='agendamentos'?'on':''}" href="/admin/agendamentos/">Agendamentos</a></nav>`;
function login(msg){app.innerHTML=`<div class="panel"><h2>Admin</h2><input class="in" id="p" type="password" placeholder="Senha"><p class="err">${msg||''}</p><button class="btn" id="go">Entrar</button></div>`;
  $('#go').onclick=()=>{PASS=$('#p').value;start()}}
async function start(){try{await call({op:'list'});sessionStorage.ap=PASS;PAGE=='days'?days():list()}catch(e){delete sessionStorage.ap;login(e.message)}}
function days(){
  const mine=new Set(D.days.filter(r=>r.arena===scope).map(r=>r.d)),all=new Set(D.days.filter(r=>r.arena==='all').map(r=>r.d));
  app.innerHTML=navb+`<div class="wrap"><div class="panel"><h1>Dias disponíveis</h1><p class="sub">Toque nos dias em que o evento pode acontecer. Em “Todas as arenas”, vale para as quatro; se uma arena for reservada, as outras seguem livres. Dias tracejados já foram liberados para todas.</p>
  <select class="in" id="s">${Object.entries(AN).map(([k,v])=>`<option value="${k}" ${k==scope?'selected':''}>${v}</option>`).join('')}</select></div><div id="m" class="wrap"></div></div>`;
  $('#s').onchange=e=>{scope=e.target.value;days()};
  cal($('#m'),months(4),s=>mine.has(s)?'on':scope!=='all'&&all.has(s)?'all':'free');
  $('#m').onclick=async e=>{const d=e.target.dataset.d;if(!d||e.target.classList.contains('all'))return;
    await call({op:'set',arena:scope,[mine.has(d)?'remove':'add']:d});days()};
}
function list(){
  app.innerHTML=navb+`<div class="wrap"><h1>Agendamentos</h1>${D.bookings.map(b=>{const x=b.data,i=x.info||{};return`<div class="panel"><h2>${AN[b.arena]} · ${dfmt(b.d)} · ${esc(x.t1)}–${esc(x.t2)}</h2>
  <dl><dt>Evento</dt><dd>${esc(i.ev)}</dd><dt>Descrição</dt><dd>${esc(i.desc)}</dd><dt>Lineup</dt><dd>${esc(i.line)}</dd><dt>Nome</dt><dd>${esc(i.nome)}</dd><dt>Discord</dt><dd>${esc(i.discord)}</dd><dt>Roblox</dt><dd>${esc(i.roblox)}</dd><dt>Telefone</dt><dd>${esc(i.tel)}</dd><dt>E-mail</dt><dd>${esc(i.email)}</dd><dt>Instagram</dt><dd>${esc(i.insta)}</dd><dt>Insta do evento</dt><dd>${esc(i.evig)}</dd><dt>Conta Bloxter</dt><dd>@${esc(x.bloxter)}</dd><dt>Telões</dt><dd>${(x.imgs||[]).length} (${x.extra} extras) · cobrar ${brl(x.total||0)}</dd></dl>
  <div class="thumbs">${(x.imgs||[]).map(m=>`<div><a href="${m}" target="_blank"><img src="${m}"></a></div>`).join('')}</div>
  <button class="btn ghost" data-id="${b.id}">Cancelar agendamento</button></div>`}).join('')||'<div class="panel">Nenhum agendamento ainda.</div>'}</div>`;
  app.onclick=async e=>{const id=e.target.dataset.id;if(id&&confirm('Cancelar este agendamento?')){await call({op:'cancel',id});list()}};
}
PASS?start():login();
