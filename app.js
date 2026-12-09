const $=s=>document.querySelector(s);let L;try{L=localStorage;L.getItem('cp')}catch(e){L={}}
let S=JSON.parse(L.cp||'{}'),tab='home',sel=[],Q=null,ob=[];
const save=()=>L.cp=JSON.stringify(S);
const hasPass=()=>S.pass&&S.pass.exp>Date.now();
const trial=()=>S.user&&Date.now()<S.t0+CONFIG.essaiJours*864e5;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const fmt=n=>n.toLocaleString('fr-FR').replace(/\u202f/g,' ');
// charge les banques supplémentaires js/qb/<id>.js si elles existent
SUBJECTS.forEach(s=>{const t=document.createElement('script');t.src='js/qb/'+s.id+'.js';t.onerror=()=>t.remove();document.head.appendChild(t)});
const total=id=>QB[id].length;

function modal(h){$('#m').innerHTML='<div class="box">'+h+'</div>';$('#m').classList.add('show')}
function closeM(){$('#m').classList.remove('show')}
function lock(msg){modal(`<h3>🔒 Contenu verrouillé</h3><p>${msg||'Débloquez un pass pour accéder à ce contenu.'}</p><button class="b pri" onclick="closeM();tab='pass';render()">Débloquer un pass</button><button class="b ghost" onclick="closeM()">Plus tard</button>`)}

function render(){
 const A=$('#app');
 if(!S.user)return auth(A);
 if(!S.cible)return onboard(A);
 const v={home,train,fiches,pass,settings}[tab]();
 A.innerHTML=`<header><b>${CONFIG.appName}</b><span>${hasPass()?'⭐ Pass actif':trial()?'Essai gratuit':'Essai terminé'}</span></header><main>${v}</main>
 <nav>${[['home','🏠','Accueil'],['train','🎯',"S'entraîner"],['fiches','📘','Fiches'],['pass','⭐','Pass'],['settings','⚙️','Paramètres']].map(t=>`<button class="${tab==t[0]?'on':''}" onclick="Q=null;tab='${t[0]}';render()"><i>${t[1]}</i>${t[2]}</button>`).join('')}</nav>`;
}
function auth(A){
 A.innerHTML=`<div class="auth"><img src="icon.svg" width="84"><h1>${CONFIG.appName}</h1><p>Créez votre compte. Ensuite, l'app fonctionne hors connexion.</p>
 <input id="nom" placeholder="Nom"><input id="pre" placeholder="Prénom"><input id="em" type="email" placeholder="Email">
 <select id="pays" onchange="$('#ind').textContent=CONFIG.pays[this.selectedIndex][1]">${CONFIG.pays.map(p=>`<option>${p[0]}</option>`).join('')}</select>
 <div class="tel"><span id="ind">${CONFIG.pays[0][1]}</span><input id="tel" type="tel" placeholder="Numéro de téléphone"></div>
 <button class="b pri" onclick="signup()">Créer mon compte</button></div>`;
}
function signup(){
 const g=i=>$('#'+i).value.trim(),i=$('#pays').selectedIndex;
 if(!g('nom')||!g('pre')||!/^\S+@\S+\.\S+$/.test(g('em'))||g('tel').replace(/\D/g,'').length<8)return alert('Remplissez tous les champs correctement (email valide, numéro complet).');
 S.user={nom:g('nom'),pre:g('pre'),em:g('em'),pays:CONFIG.pays[i][0],ind:CONFIG.pays[i][1],tel:g('tel').replace(/\D/g,'')};S.t0=Date.now();save();render();
}
function onboard(A){
 const cats=Object.keys(CIBLES),opts=ob.length==0?cats:ob.length==1?Object.keys(CIBLES[ob[0]]):CIBLES[ob[0]][ob[1]];
 const t=['Quelle catégorie de concours ?','Quel type de concours ?','Quel poste visez-vous ?'][ob.length];
 A.innerHTML=`<div class="auth"><h2>${t}</h2>${ob.length?`<button class="b ghost" onclick="ob.pop();render()">← Retour</button>`:''}${opts.map(o=>`<button class="b opt" onclick="pick(this.dataset.o)" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
}
function pick(o){ob.push(o);if(ob.length==3){S.cible={cat:ob[0],type:ob[1],poste:ob[2]};save();ob=[]}render()}

function home(){
 const days=Math.max(0,Math.ceil((S.t0+CONFIG.essaiJours*864e5-Date.now())/864e5)),done=S.done||0;
 return `<h2>Bonjour ${esc(S.user.pre)} 👋</h2><div class="card hero"><small>Votre objectif</small><b>${esc(S.cible.poste)}</b><small>${esc(S.cible.type)} · ${esc(S.cible.cat)}</small></div>
 <div class="card">${hasPass()?`⭐ Pass actif jusqu'au ${new Date(S.pass.exp).toLocaleDateString('fr-FR')}`:trial()?`🎁 Essai gratuit : ${CONFIG.gratuitQCM} QCM par matière, encore ${days} jour(s).`:'⏰ Essai terminé. Débloquez un pass pour continuer.'}</div>
 <div class="card"><b>${done}</b> questions répondues · <b>${S.ok||0}</b> bonnes réponses</div>
 <button class="b pri" onclick="tab='train';render()">Commencer à s'entraîner</button>`;
}
function train(){
 if(Q)return quiz();
 return `<h2>Choisissez vos matières</h2><p class="mut">Touchez une case pour la cocher, ou ▶ pour lancer tout de suite.</p><div class="grid">${SUBJECTS.map(s=>`<div class="sub ${sel.includes(s.id)?'on':''}" style="background:${s.c}" onclick="tog('${s.id}')"><span class="ck">${sel.includes(s.id)?'✓':''}</span><b>${s.n}</b><small>${hasPass()?fmt(total(s.id))+' QCM':Math.min(CONFIG.gratuitQCM,total(s.id))+' QCM gratuits'}</small><button class="go" onclick="event.stopPropagation();start('${s.id}')">▶ Lancer</button></div>`).join('')}</div>
 <div class="bar"><button class="b ghost" onclick="sel=sel.length==SUBJECTS.length?[]:SUBJECTS.map(s=>s.id);render()">Tout cocher</button><button class="b pri" ${sel.length?'':'disabled'} onclick="start()">Commencer (${sel.length})</button></div>`;
}
function tog(id){sel=sel.includes(id)?sel.filter(x=>x!=id):[...sel,id];render()}
function start(only){if(only)sel=[only];
 if(!hasPass()&&!trial())return lock("Votre essai gratuit de 2 jours est terminé.");
 let pool=[];sel.forEach(id=>QB[id].forEach((q,i)=>{if(hasPass()||i<CONFIG.gratuitQCM)pool.push({q:q[0],o:q[1],a:q[2],e:q[3],s:id})}));
 if(!pool.length)return lock("Pas encore de QCM dans cette sélection.");
 Q={list:shuf(pool).slice(0,hasPass()?30:25),i:0,sc:0,ans:null};render();
}
function quiz(){
 if(Q.i>=Q.list.length){const p=Math.round(100*Q.sc/Q.list.length);
  return `<div class="card end"><h2>${p>=70?'🎉 Excellent':p>=50?'👍 Bien':'💪 Continuez'}</h2><div class="score">${Q.sc}/${Q.list.length}</div><p>${p} % de bonnes réponses</p></div>
  <button class="b redo" onclick="start()">🔄 Recommencer</button><button class="b chg" onclick="Q=null;render()">📚 Changer de domaine</button>`}
 const q=Q.list[Q.i],s=SUBJECTS.find(x=>x.id==q.s);
 return `<div class="qh"><span style="background:${s.c}">${s.n}</span><b>${Q.i+1}/${Q.list.length}</b></div><div class="prog"><i style="width:${100*Q.i/Q.list.length}%"></i></div>
 <h3 class="qt">${esc(q.q)}</h3>${q.o.map((o,k)=>`<button class="b opt ${Q.ans==null?'':k==q.a?'good':k==Q.ans?'bad':''}" ${Q.ans==null?'':'disabled'} onclick="answer(${k})">${'ABCD'[k]}. ${esc(o)}</button>`).join('')}
 ${Q.ans!=null?`<p class="exp">${esc(q.e||'')}</p>`:''}<button class="b ghost" onclick="Q=null;render()">Quitter</button>`;
}
function answer(k){
 if(Q.ans!=null)return;const q=Q.list[Q.i];Q.ans=k;S.done=(S.done||0)+1;
 if(k==q.a){Q.sc++;S.ok=(S.ok||0)+1}else if(navigator.vibrate)navigator.vibrate([250,100,250]);
 save();render();
 setTimeout(()=>{if(!Q)return;Q.i++;Q.ans=null;render()},k==q.a?900:2200); // passage automatique, réponse non modifiable
}
function fiches(){
 return `<h2>Fiches de conseils</h2>${FICHES.map((f,i)=>`<div class="card fi" onclick="fiche(${i})"><b>${f[0]}</b><span>${hasPass()||i<2?'Lire':'🔒'}</span></div>`).join('')}`;
}
function fiche(i){if(!hasPass()&&i>=2)return lock("Les fiches complètes sont réservées aux abonnés.");modal(`<h3>${FICHES[i][0]}</h3><p>${FICHES[i][1]}</p><button class="b pri" onclick="closeM()">Fermer</button>`)}
function pass(){
 return `<h2>Choisissez votre pass</h2><p class="mut">Accès à tous les QCM, toutes les fiches, sans limite.</p>${CONFIG.plans.map(p=>`<div class="card plan"><div><b>${p.nom}</b><small>${p.jours} jours</small></div><div><b>${fmt(p.prix)} F</b><button class="b pri sm" onclick="buy('${p.id}')">Choisir</button></div></div>`).join('')}`;
}
function buy(id){
 const p=CONFIG.plans.find(x=>x.id==id);
 modal(`<h3>Achat : ${p.nom}</h3><label>Pays</label><input value="${esc(S.user.pays)}" readonly><label>Numéro Orange Money</label><div class="tel"><span>${S.user.ind}</span><input id="pt" type="tel" value="${S.user.tel}"></div>
 <p class="mut">Montant : <b>${fmt(p.prix)} F CFA</b></p><button class="b pri" onclick="omConfirm('${id}')">Payer avec Orange Money</button><button class="b ghost" onclick="closeM()">Annuler</button>`);
}
function omConfirm(id){
 const p=CONFIG.plans.find(x=>x.id==id),n=$('#pt').value.replace(/\D/g,'');if(n.length<8)return alert('Numéro invalide');
 modal(`<h3>🟠 Confirmation Orange Money</h3><p>Paiement de <b>${fmt(p.prix)} F</b> vers <b>${CONFIG.receveur}</b> depuis <b>${S.user.ind} ${n}</b>.</p><input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="Code secret Orange Money"><button class="b pri" onclick="omPay('${id}')">Valider le paiement</button>`);
}
// ⚠️ Branchez ici l'API Orange Money (via votre serveur). Le code secret n'est ni stocké ni envoyé dans cette version.
function omPay(id){
 if(!/^\d{4}$/.test($('#pin').value))return alert('Entrez votre code secret (4 chiffres).');
 modal('<h3>⏳ Paiement en cours…</h3>');setTimeout(()=>codeAsk(id),1500);
}
function codeAsk(id){
 modal(`<h3>🔑 Code de déblocage</h3><p>Entrez votre code (3 lettres + 1 chiffre). Il ne sert qu'une fois.</p><input id="cd" maxlength="4" placeholder="Ex : ABC1"><button class="b pri" onclick="unlock('${id}')">Débloquer mon pass</button>
 <a class="b wa" target="_blank" href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Bonjour, je veux mon code de déblocage ConcoursPro. Nom : '+S.user.pre+' '+S.user.nom+', numéro : '+S.user.ind+S.user.tel)}">Demander le code sur WhatsApp</a>`);
}
function unlock(id){
 const c=$('#cd').value.trim().toUpperCase();S.used=S.used||[];
 if(!/^[A-Z]{3}\d$/.test(c))return alert('Format invalide : 3 lettres + 1 chiffre.');
 if(!CONFIG.codes.includes(c)||S.used.includes(c))return alert('Code invalide ou déjà utilisé.');
 const p=CONFIG.plans.find(x=>x.id==id);S.used.push(c);S.pass={id,exp:Date.now()+p.jours*864e5};save();
 modal(`<h3>✅ Pass activé</h3><p>${p.nom} actif jusqu'au ${new Date(S.pass.exp).toLocaleDateString('fr-FR')}.</p><button class="b pri" onclick="closeM();tab='home';render()">Continuer</button>`);
}
function settings(){
 return `<h2>Paramètres</h2>
 <div class="card fi" onclick="notif()"><b>🔔 Notifications</b><span>${'Notification' in window&&Notification.permission=='granted'?'Activées':'Activer'}</span></div>
 <div class="card fi" onclick="compte()"><b>👤 Compte</b><span>Voir</span></div>
 <div class="card fi" onclick="concours()"><b>📢 Concours ouverts</b><span>Voir</span></div>
 <div class="card fi" onclick="partage()"><b>📤 Partager l'application</b><span>Partager</span></div>
 <div class="card fi" onclick="cibleReset()"><b>🎯 Changer ma cible</b><span>Modifier</span></div>
 <a class="card fi" target="_blank" href="https://wa.me/${CONFIG.whatsapp}"><b>💬 Aide / WhatsApp</b><span>Écrire</span></a>`;
}
function notif(){
 if(!('Notification' in window))return alert('Notifications non supportées sur ce navigateur.');
 Notification.requestPermission().then(r=>{if(r=='granted')new Notification(CONFIG.appName,{body:'Vous recevrez les annonces de concours.',icon:'icon.svg'});render()});
}
function compte(){const u=S.user;modal(`<h3>Mon compte</h3><p>${esc(u.pre)} ${esc(u.nom)}<br>${esc(u.em)}<br>${esc(u.pays)} · ${u.ind} ${u.tel}</p><button class="b pri" onclick="closeM()">Fermer</button>`)}
function concours(){modal(`<h3>Concours ouverts</h3>${ANNONCES.map(a=>`<div class="card"><b>${a[0]}</b><br><small>${a[1]}</small></div>`).join('')}<button class="b pri" onclick="closeM()">Fermer</button>`)}
function cibleReset(){S.cible=null;save();render()}
function partage(){
 const u=location.href.split('#')[0],t=encodeURIComponent('Prépare tes concours avec '+CONFIG.appName+' : '),e=encodeURIComponent(u);
 if(navigator.share)navigator.share({title:CONFIG.appName,text:'Prépare tes concours !',url:u}).catch(()=>{});
 else modal(`<h3>Partager</h3><a class="b wa" target="_blank" href="https://wa.me/?text=${t}${e}">WhatsApp</a><a class="b tg" target="_blank" href="https://t.me/share/url?url=${e}&text=${t}">Telegram</a><a class="b fb" target="_blank" href="https://www.facebook.com/sharer/sharer.php?u=${e}">Facebook</a><button class="b ghost" onclick="navigator.clipboard.writeText('${u}');closeM()">Copier le lien</button>`);
}
try{if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js')}catch(e){}
render();
