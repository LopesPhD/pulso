// Tela de senha. O app fica criptografado em app.json (AES-GCM); a chave sai da senha por PBKDF2.
// O aparelho guarda só a chave derivada, então a senha é pedida uma vez. Trocar a senha pede de novo a todos.
{
 const app=document.getElementById('pulso'),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[\s-]+/g,'-')
 const saved={get(){try{return JSON.parse(localStorage.getItem('pulso-acesso'))}catch{return null}},set(v){try{localStorage.setItem('pulso-acesso',JSON.stringify(v))}catch{}}}
 const logo='<div class="brand"><svg viewBox="0 0 47 37" width="45" fill="none"><path d="M2 21H11L21 4L26 33L34 15L37 21H45" stroke="var(--o)" stroke-width="5.4" stroke-linejoin="round"/></svg>PULSO</div>'
 let pack
 const derive=async pass=>crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(pack.salt),iterations:pack.iterations},await crypto.subtle.importKey('raw',new TextEncoder().encode(clean(pass)),'PBKDF2',false,['deriveBits']),256)
 const unlock=async raw=>new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(pack.iv)},await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),bytes(pack.data)))
 const start=code=>{const s=document.createElement('script');s.textContent=code;document.body.append(s)}
 const ask=()=>{
  app.innerHTML=`<div class="welcome box">${logo}<h2>Acesso restrito</h2><p>Digite a senha que você recebeu do seu treinador.</p><form id="entrada"><label>Senha<input id="senha" type="password" required autocomplete="current-password" autocapitalize="none" spellcheck="false"></label><label class="gpsCheck"><input type="checkbox" id="ver">Mostrar senha</label><button class="primary full" type="submit">Entrar</button><p id="aviso" role="alert"></p></form></div>`
  const f=document.getElementById('entrada'),i=document.getElementById('senha'),n=document.getElementById('aviso'),b=f.querySelector('button')
  document.getElementById('ver').onchange=e=>{i.type=e.target.checked?'text':'password'}
  f.onsubmit=async e=>{
   e.preventDefault();b.disabled=true;b.textContent='Verificando…';n.textContent=''
   try{const raw=await derive(i.value),code=await unlock(raw);saved.set({salt:pack.salt,key:b64(raw)});start(code)}
   catch{n.textContent='Senha incorreta. Confira com seu treinador.';b.disabled=false;b.textContent='Entrar';i.select()}
  }
 }
 ;(async()=>{
  try{pack=await fetch('app.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()})}
  catch{app.innerHTML=`<div class="welcome box">${logo}<h2>Sem conexão</h2><p>Conecte-se à internet para abrir o Pulso pela primeira vez neste aparelho.</p></div>`;return}
  const k=saved.get()
  if(k?.salt===pack.salt)try{return start(await unlock(bytes(k.key)))}catch{}
  ask()
 })()
}
