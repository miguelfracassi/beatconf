const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const months=n=>{const t=new Date();return Array.from({length:n},(_,i)=>{const d=new Date(t.getFullYear(),t.getMonth()+i,1);return[d.getFullYear(),d.getMonth()]})};
const dfmt=s=>s.split('-').reverse().join('/');
function cal(el,ms,st){
  el.innerHTML=ms.map(([y,m])=>{
    let h=`<div class="panel"><h2>${MES[m]} ${y}</h2><div class="cal">`+[...'DSTQQSS'].map(d=>`<i>${d}</i>`).join('')+'<b></b>'.repeat(new Date(y,m,1).getDay());
    for(let d=1,n=new Date(y,m+1,0).getDate();d<=n;d++){const s=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,c=st(s);h+=`<button class="d ${c}" data-d="${s}" ${c==='off'?'disabled':''}>${d}</button>`}
    return h+'</div></div>'}).join('');
}
async function api(a,body,hdr){
  const r=await fetch('/api/'+a,{method:'POST',headers:{'Content-Type':'application/json',...hdr},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Erro inesperado.');return j;
}
