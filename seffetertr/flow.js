
const AR=document.body.dataset.arena,STEP=document.body.dataset.step,B='beat-'+AR;
const NAME={stadium:'Beat Stadium',arena:'Beat Arena',festival:'Beat Festival',hall:'Beat Hall'}[AR];
const K='beat_'+AR;let S=JSON.parse(sessionStorage[K]||'{}');S.imgs=S.imgs||[];
const save=()=>sessionStorage[K]=JSON.stringify(S),go=p=>location.href=`/${B}/${p}/`;
const extra=()=>Math.max(0,S.imgs.length-4),total=()=>extra()*0.75;
document.title=NAME;
if(STEP!=='infos'&&STEP!=='thanks'&&!S.info)go('infos');
else if(['visual','annc','confirmar','bloxter'].includes(STEP)&&!(S.day&&S.t1))go('days');
const app=$('#app'),head=(t,s)=>`<div style="margin-bottom:8px"><h1>${t}</h1><p class="sub">${s||''}</p></div>`;
const val=id=>$('#'+id).value.trim();
const R={
infos(){
  const I=S.info||{},F=(id,l,h='',t='text')=>`<label>${l}<input class="in" id="${id}" type="${t}" value="${esc(I[id]||'')}">${h?`<small>${h}</small>`:''}</label>`;
  app.innerHTML=head(NAME,'Conte quem você é e sobre o seu evento.')+`<div class="wrap">
  <div class="panel"><h2>Seus dados</h2>${F('nome','Seu nome')}${F('discord','Seu Discord','Você precisa estar na comunidade do Discord.')}${F('roblox','Seu Roblox')}${F('tel','Seu telefone','Nossa equipe não tem acesso ao número. Só o nosso sistema, para processar que você é real.','tel')}${F('email','Seu e-mail','','email')}
  <label>Instagram<div class="ig"><span>https://instagram.com/</span><input class="in" id="insta" value="${esc(I.insta||'')}"></div></label></div>
  <div class="panel"><h2>Informações do evento</h2>${F('ev','Nome do evento ou festival')}
  <label>Descrição do evento<textarea class="in" id="desc">${esc(I.desc||'')}</textarea></label>
  <label>Lineup do evento<textarea class="in" id="line">${esc(I.line||'')}</textarea></label>${F('evig','Instagram do evento (opcional)')}</div>
  <p class="err" id="e"></p><button class="btn" id="go">Continuar</button></div>`;
  $('#go').onclick=()=>{const o={};for(const k of['nome','discord','roblox','tel','email','insta','ev','desc','line','evig'])o[k]=val(k);
    o.insta=o.insta.replace(/^https?:\/\/(www\.)?instagram\.com\//,'').replace(/^@/,'');
    if(['nome','discord','roblox','tel','email','insta','ev','desc','line'].some(k=>!o[k]))return $('#e').textContent='Preencha todos os campos obrigatórios.';
    if(!o.email.includes('@'))return $('#e').textContent='Digite um e-mail válido.';
    S.info=o;save();go('days')};
},
async days(){
  app.innerHTML=head('Escolha o dia','Dias em cinza não estão disponíveis em '+NAME+'.')+'<div class="wrap" id="c"></div>';
  let open=new Set();try{open=new Set((await(await fetch('/api/days?arena='+AR)).json()).open||[])}catch(e){app.insertAdjacentHTML('beforeend','<p class="err">Não foi possível carregar os dias. A API precisa estar rodando (vercel dev ou deploy).</p>')}
  const draw=()=>{
    $('#c').innerHTML=(open.size?'':'<div class="panel">Nenhuma data disponível no momento. Volte em breve.</div>')+'<div id="m" class="wrap"></div>'+
    `<div class="panel"><div class="row"><label>Início<input class="in" type="time" id="t1" value="${S.t1||''}"></label><label>Fim<input class="in" type="time" id="t2" value="${S.t2||''}"></label></div></div><p class="err" id="e"></p><div class="row"><a class="btn ghost" href="/${B}/infos/">Voltar</a><button class="btn" id="go">Continuar</button></div>`;
    cal($('#m'),months(4),s=>s===S.day?'on':open.has(s)?'free':'off');
    $('#m').onclick=e=>{const d=e.target.dataset.d;if(d){S.day=d;S.t1=val('t1');S.t2=val('t2');save();draw()}};
    $('#go').onclick=()=>{S.t1=val('t1');S.t2=val('t2');if(!S.day||!S.t1||!S.t2)return $('#e').textContent='Escolha o dia e o horário do evento.';save();go('visual')};
  };draw();
},
visual(){
  const draw=()=>{
    app.innerHTML=head('Telões','Essa experiência tem um sistema de telões. Coloque as imagens.')+`<div class="wrap"><div class="panel">
    <p>Você tem apenas 4 grátis. Cada telão a mais custa R$ 0,75. Vamos te chamar no WhatsApp se você adquirir; se o número estiver incorreto, não colocaremos os telões comprados a mais.</p>
    <input class="in" type="file" id="f" accept="image/*" multiple>
    <div class="thumbs">${S.imgs.map((x,i)=>`<div><img src="${x}"><button data-i="${i}">×</button></div>`).join('')}</div>
    <p>${S.imgs.length} telões · ${extra()} extras · <b>${brl(total())}</b></p><p class="err" id="e"></p></div>
    <div class="row"><a class="btn ghost" href="/${B}/days/">Voltar</a><button class="btn" id="go">Continuar</button></div></div>`;
    $('#go').onclick=()=>go('annc');
    $('.thumbs').onclick=e=>{if(e.target.dataset.i){S.imgs.splice(e.target.dataset.i,1);save();draw()}};
    $('#f').onchange=async e=>{for(const f of e.target.files)S.imgs.push(await comp(f));
      if(S.imgs.join('').length>3.6e6){S.imgs.length=Math.max(0,S.imgs.length-e.target.files.length);save();draw();return $('#e').textContent='Imagens muito pesadas. Envie menos ou menores.'}save();draw()};
  };draw();
},
annc(){
  app.innerHTML=head('Antes, precisamos combinar algumas coisas')+`<div class="wrap"><div class="panel">
  <p>Não vamos controlar as luzes do seu evento. Entregamos apenas o mapa, e você pode contratar uma empresa à parte para a iluminação.</p>
  <p>Tudo lá é propriedade nossa (Beat Entretenimento Alugável). Podemos cancelar sua inscrição a qualquer momento, mediante aviso no seu WhatsApp e e-mail.</p>
  <p>Confira se seu WhatsApp, e-mail, Instagram, Roblox e Discord estão corretos. Essa é a única forma de nos comunicarmos com você.</p></div>
  <div class="row"><a class="btn ghost" href="/${B}/visual/">Voltar</a><button class="btn" id="go">Confirmo</button></div></div>`;
  $('#go').onclick=()=>go('confirmar');
},
confirmar(){
  const I=S.info,r=(k,v)=>v?`<dt>${k}</dt><dd>${esc(v)}</dd>`:'';
  app.innerHTML=head('Confirme o agendamento')+`<div class="wrap"><div class="panel"><h2>${NAME}</h2><dl>${r('Dia',dfmt(S.day))}${r('Horário',S.t1+' às '+S.t2)}${r('Evento',I.ev)}${r('Descrição',I.desc)}${r('Lineup',I.line)}${r('Instagram do evento',I.evig)}</dl></div>
  <div class="panel"><h2>Seus dados</h2><dl>${r('Nome',I.nome)}${r('Discord',I.discord)}${r('Roblox',I.roblox)}${r('Telefone',I.tel)}${r('E-mail',I.email)}${r('Instagram','instagram.com/'+I.insta)}</dl></div>
  <div class="panel"><h2>Telões</h2><div class="thumbs">${S.imgs.map(x=>`<div><img src="${x}"></div>`).join('')||'<span class="sub">Nenhum telão enviado.</span>'}</div>
  <p>${S.imgs.length} telões · ${extra()} extras (R$ 0,75 cada)</p><p><b>Total a pagar: ${brl(total())}</b></p></div>
  <div class="row"><a class="btn ghost" href="/${B}/annc/">Voltar</a><button class="btn" id="go">Marcar evento</button></div></div>`;
  $('#go').onclick=()=>go('bloxter');
},
bloxter(){
  app.innerHTML=head('Entre com sua conta Bloxter','Para finalizar, confirme sua conta. O login abre numa janela por cima; você não sai desta página.')+`<div class="panel"><p class="err" id="e"></p><button class="btn" id="go">Entrar com Bloxter</button></div>`;
  const RU=location.origin+'/oauth/callback/',b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  $('#go').onclick=async()=>{const b=$('#go');$('#e').textContent='';
    try{const cid=(await(await fetch('/api/config')).json()).client_id;if(!cid)throw new Error('Login Bloxter ainda não configurado.');
      const v=b64(crypto.getRandomValues(new Uint8Array(48))),st=b64(crypto.getRandomValues(new Uint8Array(16))),ch=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
      const w=window.open('https://bloxter.sbs/oauth-authorize.html?'+new URLSearchParams({response_type:'code',client_id:cid,redirect_uri:RU,scope:'profile',state:st,code_challenge:ch,code_challenge_method:'S256'}),'bloxter','width=480,height=720');
      if(!w)throw new Error('Libere os pop-ups para entrar com Bloxter.');b.disabled=true;
      const m=await new Promise((res,rej)=>{const bc=new BroadcastChannel('beat_oauth');bc.onmessage=e=>{clearInterval(t);bc.close();res(e.data)};
        const t=setInterval(()=>{if(w.closed){clearInterval(t);setTimeout(()=>{bc.close();rej(new Error('Login cancelado.'))},1200)}},500)});
      if(m.error||!m.code||m.state!==st)throw new Error('Login não autorizado. Tente de novo.');
      const l=await api('login',{code:m.code,verifier:v,redirect_uri:RU});
      const r=await api('book',{token:l.token,arena:AR,day:S.day,data:{info:S.info,t1:S.t1,t2:S.t2,imgs:S.imgs,extra:extra(),total:total()}});
      S.id=r.id;S.user=l.username;save();go('thanks')}
    catch(e){$('#e').textContent=e.message;b.disabled=false}};
},
thanks(){
  const I=S.info||{},r=(k,v)=>v?`<dt>${k}</dt><dd>${esc(v)}</dd>`:'';
  app.innerHTML=`<div class="ty"><div class="ring"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 15-17"/></svg></div>
  <h1 class="up" style="--d:.5s">Agendamento recebido!</h1>
  <p class="sub up" style="--d:.65s">${NAME}${S.day?' · '+dfmt(S.day):''}</p>
  <div class="panel up" style="--d:.8s">${S.id?`<dl>${r('Pedido','#'+S.id)}${r('Evento',I.ev)}${r('Dia',S.day?dfmt(S.day):'')}${r('Horário',S.t1?S.t1+' às '+S.t2:'')}${r('Conta Bloxter',S.user?'@'+S.user:'')}</dl>`:''}
  <p>Nossa equipe vai falar com você pelo WhatsApp e e-mail informados. Fique de olho nas mensagens.</p></div>
  <a class="btn up" style="--d:1s" href="https://bloxter.sbs" target="_blank" rel="noopener">Ir à Bloxter</a></div>`;
  const C=['#ff4d4d','#ff9f1c','#ffd23f','#111'];
  for(let i=0;i<36;i++){const s=document.createElement('span');s.className='cf';s.style.cssText=`left:${Math.random()*100}vw;background:${C[i%4]};--t:${2.4+Math.random()*2}s;--dl:${.5+Math.random()*1.2}s;--x:${Math.random()*120-60}px`;document.body.appendChild(s);setTimeout(()=>s.remove(),6500)}
  delete sessionStorage[K];
}};
const comp=f=>new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.6))};i.src=URL.createObjectURL(f)});
R[STEP]();
