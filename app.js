/* English from Zero — App engine */
const S = {
  screen: 'home', mod: null, unit: null, hist: [],
  xp: +localStorage.getItem('ez_xp')||0,
  streak: +localStorage.getItem('ez_st')||0,
  last: localStorage.getItem('ez_last')||null,
  prog: JSON.parse(localStorage.getItem('ez_prog')||'{}'),
  name: localStorage.getItem('ez_name')||''
};
const sel = {};

function save() {
  localStorage.setItem('ez_xp', S.xp);
  localStorage.setItem('ez_st', S.streak);
  localStorage.setItem('ez_last', S.last);
  localStorage.setItem('ez_prog', JSON.stringify(S.prog));
  localStorage.setItem('ez_name', S.name);
  document.getElementById('s-xp').textContent = S.xp;
  document.getElementById('s-streak').textContent = S.streak;
}
function toast(m, ok) {
  const t = document.getElementById('toast');
  t.textContent = m;
  t.style.display = 'block';
  t.style.background = ok===true ? '#22c55e' : ok===false ? '#ef4444' : '#1c2538';
  t.style.color = ok===true ? '#0c1222' : '#fff';
  t.style.border = '1px solid ' + (ok===true?'#16a34a':ok===false?'#dc2626':'#2a3548');
  setTimeout(()=>t.style.display='none', 2200);
}
function modal(title, sub, emoji='✓') {
  document.getElementById('m-emoji').textContent = emoji;
  document.getElementById('m-title').textContent = title;
  document.getElementById('m-sub').textContent = sub;
  document.getElementById('modal').style.display = 'flex';
}
function closeModal() { document.getElementById('modal').style.display = 'none'; }

function norm(s){return(s||'').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.,!?]$/,'');}
function ok(u,a){const x=norm(u),y=norm(a);if(x===y)return true;if(y.includes('/')&&y.split('/').some(o=>norm(o)===x))return true;return false;}

function doneIn(m){return Object.values(DATA.units).filter(u=>u.m===m&&S.prog[Object.keys(DATA.units).find(k=>DATA.units[k]===u)]?.done).length;}
function totalIn(m){return Object.values(DATA.units).filter(u=>u.m===m).length;}
function totalDone(){return Object.values(S.prog).filter(p=>p.done).length;}
function totalUnits(){return Object.keys(DATA.units).length;}

function streakUp(){
  const t=new Date().toDateString();
  if(S.last===t)return;
  const y=new Date();y.setDate(y.getDate()-1);
  S.streak=S.last===y.toDateString()?S.streak+1:1;
  S.last=t;save();
}

/* NAV */
function go(s, d={}) {
  S.hist.push({s:S.screen,mod:S.mod,unit:S.unit});
  S.screen=s; if(d.mod)S.mod=d.mod; if(d.unit!=null)S.unit=d.unit;
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.s===s));
  document.getElementById('btn-back').style.display=['home','modules','practice','progress','more'].includes(s)?'none':'block';
  const titles={home:['English from Zero','A1 → C2 + Profesional'],modules:['Módulos','Todo el programa'],practice:['Práctica','Rutina y herramientas'],progress:['Progreso','Tu avance real'],more:['Más','Anexos y ajustes']};
  if(titles[s]){document.getElementById('h-title').textContent=titles[s][0];document.getElementById('h-sub').textContent=titles[s][1];}
  const app=document.getElementById('app');app.innerHTML='';app.classList.add('fade');
  ({home:rHome,modules:rMods,module:()=>rMod(S.mod),unit:()=>rUnit(S.unit),practice:rPractice,progress:rProgress,more:rMore,annex:rAnnex,daily:rDaily})[s]?.();
}
function goBack(){
  if(!S.hist.length)return go('home');
  const p=S.hist.pop();S.screen=p.s;S.mod=p.mod;S.unit=p.unit;
  const h=S.hist;S.hist=[];go(p.s,{mod:p.mod,unit:p.unit});S.hist=h;
}

/* HOME */
function rHome(){
  const d=totalDone(),t=totalUnits(),pct=Math.round(d/t*100)||0;
  const next=Object.entries(DATA.units).find(([k,u])=>!S.prog[k]?.done);
  document.getElementById('app').innerHTML=`
    <p style="color:var(--muted);font-size:13px;font-weight:500;margin-bottom:4px">Hola${S.name?', '+S.name:''}</p>
    <h2 style="font-size:22px;font-weight:700;margin-bottom:14px">Continúa tu camino</h2>
    <div class="card">
      <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:8px">
        <span>${d} / ${t} unidades</span><span style="color:var(--accent)">${pct}%</span>
      </div>
      <div class="bar"><div style="width:${pct}%"></div></div>
    </div>
    <button class="btn btn-primary" style="margin:8px 0 16px" onclick="${next?`go('unit',{unit:${next[0]},mod:'${next[1].m}'})`:`go('modules')`}">
      ${next?'Continuar · Unidad '+next[0]:'Ver módulos'}
    </button>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      <button class="card" style="cursor:pointer;text-align:left" onclick="go('daily')">
        <div style="font-size:22px">⏱</div>
        <div style="font-weight:600;font-size:13px;margin-top:4px">Rutina 60 min</div>
      </button>
      <button class="card" style="cursor:pointer;text-align:left" onclick="go('practice')">
        <div style="font-size:22px">🎯</div>
        <div style="font-weight:600;font-size:13px;margin-top:4px">Práctica</div>
      </button>
    </div>
    <div class="section-title">Módulos</div>
    ${DATA.modules.map(m=>{
      const di=Object.values(DATA.units).filter(u=>u.m===m.id&&S.prog[Object.keys(DATA.units).find(k=>DATA.units[k]===u)]?.done).length;
      const ti=Object.values(DATA.units).filter(u=>u.m===m.id).length;
      const p=ti?Math.round(di/ti*100):0;
      return `<div class="mod-item" onclick="go('module',{mod:'${m.id}'})">
        <div class="mod-icon" style="background:${m.color}22;color:${m.color}">${m.num}</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600">${m.name}</div>
          <div style="font-size:12px;color:var(--muted)">${m.level} · ${di}/${ti}</div>
          <div class="bar" style="height:4px;margin-top:6px"><div style="width:${p}%;background:${m.color}"></div></div>
        </div>
      </div>`;
    }).join('')}`;
}

/* MODULES */
function rMods(){
  document.getElementById('app').innerHTML=DATA.modules.map(m=>{
    const di=Object.values(DATA.units).filter(u=>u.m===m.id).filter(u=>S.prog[Object.keys(DATA.units).find(k=>DATA.units[k]===u)]?.done).length;
    const ti=Object.values(DATA.units).filter(u=>u.m===m.id).length;
    return `<div class="mod-item" onclick="go('module',{mod:'${m.id}'})">
      <div class="mod-icon" style="background:${m.color}22;color:${m.color}">${m.num}</div>
      <div style="flex:1">
        <div style="font-weight:600">${m.name}</div>
        <div style="font-size:12px;color:var(--muted)">${m.level} · ${ti} unidades · ${di} hechas</div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px">${m.desc}</div>
      </div>
    </div>`;
  }).join('');
}

/* MODULE DETAIL */
function rMod(mid){
  const m=DATA.modules.find(x=>x.id===mid);
  document.getElementById('h-title').textContent=m.name;
  document.getElementById('h-sub').textContent=m.level;
  const units=Object.entries(DATA.units).filter(([,u])=>u.m===mid).sort((a,b)=>+a[0]-+b[0]);
  document.getElementById('app').innerHTML=`
    <p style="color:var(--muted);font-size:13px;margin-bottom:14px">${m.desc}</p>
    ${units.map(([id,u])=>{
      const done=S.prog[id]?.done;
      return `<div class="unit-item" onclick="go('unit',{unit:${id}})">
        <div style="width:36px;height:36px;border-radius:10px;background:${done?'rgba(34,197,94,.15)':'var(--surface2)'};color:${done?'var(--accent2)':'var(--muted)'};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0">${done?'✓':id}</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:14px">${u.t}</div>
          <div style="font-size:11px;color:var(--muted)">${u.lv}${done&&S.prog[id].score!=null?' · '+S.prog[id].score+'%':''}</div>
        </div>
        ${done?'<span class="badge done">Hecha</span>':''}
      </div>`;
    }).join('')}`;
}

/* UNIT */
function rUnit(id){
  const u=DATA.units[id]; if(!u)return;
  document.getElementById('h-title').textContent='Unidad '+id;
  document.getElementById('h-sub').textContent=u.t;
  let h=`<div class="card" style="border-left:3px solid var(--accent)">
    <div class="section-title">Objetivo</div>
    <div style="font-weight:600;font-size:14px">${u.obj}</div>
  </div>`;
  if(u.exp) h+=`<div class="card"><div class="section-title">Explicación</div><div style="font-size:14px;white-space:pre-line">${u.exp}</div></div>`;
  if(u.ex) h+=`<div class="card"><div class="section-title">Ejemplos</div>${u.ex.map(e=>`<div style="margin-bottom:8px"><div style="font-weight:600;color:var(--accent)">${e.en}</div><div style="font-size:13px;color:var(--muted)">${e.es}</div></div>`).join('')}</div>`;
  if(u.voc) h+=`<div class="card"><div class="section-title">Vocabulario</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${u.voc.map(([en,es])=>`<div style="background:var(--bg);border-radius:8px;padding:8px 10px"><div style="font-weight:600;font-size:13px">${en}</div><div style="font-size:11px;color:var(--muted)">${es}</div></div>`).join('')}</div></div>`;
  if(u.q&&u.q.length){
    h+=`<div class="section-title" style="margin-top:8px">Ejercicios</div>`;
    u.q.forEach((q,i)=>{
      h+=`<div class="ex-box" id="ex${i}"><div style="font-size:12px;color:var(--muted);font-weight:600;margin-bottom:6px">Pregunta ${i+1}</div><div style="font-weight:600;margin-bottom:10px">${q.q}</div>`;
      if(q.type==='c') h+=q.o.map(o=>`<button class="opt" id="o${i}_${o.replace(/\s/g,'_')}" onclick="pick(${i},'${o.replace(/'/g,"\\'")}')">${o}</button>`).join('');
      else h+=`<input type="text" id="i${i}" placeholder="Tu respuesta..." onkeydown="if(event.key==='Enter')check(${i})">`;
      h+=`<div id="f${i}" style="margin-top:8px;font-size:13px;font-weight:600;display:none"></div></div>`;
    });
    h+=`<div style="display:flex;gap:8px;margin-top:12px">
      <button class="btn btn-primary" onclick="checkAll(${id})">Comprobar</button>
      <button class="btn btn-success" onclick="finish(${id})">Terminar</button>
    </div>`;
  } else {
    h+=`<button class="btn btn-success" style="margin-top:12px" onclick="finish(${id})">Marcar como completada</button>`;
  }
  document.getElementById('app').innerHTML=h;
}

function pick(i,v){sel[i]=v;document.querySelectorAll(`[id^="o${i}_"]`).forEach(b=>b.classList.remove('sel'));const b=document.getElementById(`o${i}_${v.replace(/\s/g,'_')}`);if(b)b.classList.add('sel');}
function check(i){
  const u=DATA.units[S.unit],q=u.q[i];
  const user=q.type==='c'?(sel[i]||''):(document.getElementById('i'+i)?.value||'');
  const good=ok(user,q.a);
  const f=document.getElementById('f'+i),box=document.getElementById('ex'+i);
  f.style.display='block';
  if(good){f.innerHTML='<span style="color:var(--accent2)">✓ Correcto</span>';box.classList.add('ok');box.classList.remove('bad');
    if(q.type==='c'){const b=document.getElementById(`o${i}_${user.replace(/\s/g,'_')}`);if(b)b.classList.add('ok');}
  }else{f.innerHTML=`<span style="color:var(--danger)">✗ ${q.a}</span>`;box.classList.add('bad');box.classList.remove('ok');
    if(q.type==='c'){const b=document.getElementById(`o${i}_${(sel[i]||'').replace(/\s/g,'_')}`);if(b)b.classList.add('bad');}
  }
  return good;
}
function checkAll(id){
  const u=DATA.units[id]; let c=0;
  u.q.forEach((_,i)=>{if(check(i))c++;});
  const score=Math.round(c/u.q.length*100);
  if(!S.prog[id])S.prog[id]={};S.prog[id].score=score;save();streakUp();
  if(score>=80){S.xp+=15;save();modal('¡Muy bien!',`+15 XP · ${score}%`,'⭐');}
  else toast(`${c}/${u.q.length} correctas (${score}%)`,score>=50);
}
function finish(id){
  if(!S.prog[id])S.prog[id]={};S.prog[id].done=true;
  if(S.prog[id].score==null)S.prog[id].score=100;
  S.xp+=20;streakUp();save();
  modal('Unidad completada','+20 XP','🏆');
  setTimeout(()=>{closeModal();if(S.mod)go('module',{mod:S.mod});},1600);
}

/* PRACTICE */
function rPractice(){
  document.getElementById('app').innerHTML=`
    <div class="card">
      <div style="font-weight:700;margin-bottom:10px">Rutina diaria · 60 min</div>
      ${DATA.daily.map(r=>`<div style="display:flex;gap:10px;font-size:13px;margin-bottom:6px"><span style="color:var(--accent);font-weight:600;width:48px">${r.t}</span><span>${r.d}</span></div>`).join('')}
      <button class="btn btn-primary" style="margin-top:12px" onclick="go('daily')">Empezar rutina</button>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
      <button class="card" style="cursor:pointer;text-align:left" onclick="toast('Elige un audio corto y repite casi a la vez. Grábate y compara.')"><div style="font-size:22px">🎧</div><div style="font-weight:600;font-size:13px;margin-top:4px">Shadowing</div></button>
      <button class="card" style="cursor:pointer;text-align:left" onclick="toast('Habla 4 min → 3 min → 2 min del mismo tema. Menos pausas cada vez.')"><div style="font-size:22px">⏱</div><div style="font-weight:600;font-size:13px;margin-top:4px">Técnica 4/3/2</div></button>
      <button class="card" style="cursor:pointer;text-align:left" onclick="go('annex')"><div style="font-size:22px">📚</div><div style="font-weight:600;font-size:13px;margin-top:4px">Anexos</div></button>
      <button class="card" style="cursor:pointer;text-align:left" onclick="toast('Próximamente: registro personal de errores')"><div style="font-size:22px">📝</div><div style="font-weight:600;font-size:13px;margin-top:4px">Errores</div></button>
    </div>`;
}
function rDaily(){
  document.getElementById('h-title').textContent='Rutina 60 min';
  document.getElementById('app').innerHTML=`
    ${DATA.daily.map((r,i)=>`<div class="card" style="display:flex;gap:12px;align-items:flex-start">
      <input type="checkbox" style="width:20px;height:20px;margin-top:2px;accent-color:var(--accent2)" onchange="this.parentElement.style.borderColor=this.checked?'var(--accent2)':'var(--border)'">
      <div><div style="font-weight:600;color:var(--accent)">${r.t}</div><div style="font-size:13px">${r.d}</div></div>
    </div>`).join('')}
    <button class="btn btn-success" onclick="streakUp();S.xp+=10;save();modal('Día completado','+10 XP','🔥')">Completar día</button>`;
}

/* PROGRESS */
function rProgress(){
  const d=totalDone(),t=totalUnits(),pct=Math.round(d/t*100)||0;
  document.getElementById('app').innerHTML=`
    <div class="card" style="text-align:center">
      <div style="font-size:40px;font-weight:700;color:var(--accent)">${pct}%</div>
      <div style="color:var(--muted);font-size:13px">${d} de ${t} unidades</div>
      <div class="bar" style="margin:12px auto;max-width:180px"><div style="width:${pct}%"></div></div>
      <div style="margin-top:10px;font-weight:600;font-size:13px">🔥 ${S.streak} días · ⚡ ${S.xp} XP</div>
    </div>
    ${DATA.modules.map(m=>{
      const di=Object.values(DATA.units).filter(u=>u.m===m.id).filter(u=>S.prog[Object.keys(DATA.units).find(k=>DATA.units[k]===u)]?.done).length;
      const ti=Object.values(DATA.units).filter(u=>u.m===m.id).length;
      const p=ti?Math.round(di/ti*100):0;
      return `<div class="card" style="padding:12px">
        <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:6px"><span>${m.name}</span><span style="color:${m.color}">${p}%</span></div>
        <div class="bar" style="height:6px"><div style="width:${p}%;background:${m.color}"></div></div>
      </div>`;
    }).join('')}`;
}

/* MORE */
function rMore(){
  document.getElementById('app').innerHTML=`
    <div class="card">
      <div class="section-title">Tu nombre</div>
      <input type="text" id="nm" value="${S.name}" placeholder="Cómo te llamas">
      <button class="btn btn-primary" style="margin-top:10px" onclick="S.name=document.getElementById('nm').value;save();toast('Guardado',true)">Guardar</button>
    </div>
    <button class="btn btn-ghost" style="margin-bottom:8px" onclick="go('annex')">📚 Anexos (verbos + phrasal)</button>
    <button class="btn btn-ghost" style="color:var(--danger)" onclick="if(confirm('¿Borrar todo el progreso?')){localStorage.clear();location.reload()}">Reiniciar progreso</button>
    <p style="text-align:center;font-size:11px;color:var(--muted);margin-top:24px">English from Zero · v2.0<br>Programa integral A1–C2 + Profesional + Agronegocios<br>${totalUnits()} unidades</p>`;
}

function rAnnex(){
  document.getElementById('h-title').textContent='Anexos';
  document.getElementById('app').innerHTML=`
    <div class="card">
      <div style="font-weight:700;margin-bottom:10px">Verbos irregulares</div>
      <table><tr><th>Base</th><th>Pasado</th><th>Participio</th></tr>
      ${DATA.annex.irr.map(([b,p,pp])=>`<tr><td>${b}</td><td>${p}</td><td>${pp}</td></tr>`).join('')}
      </table>
    </div>
    <div class="card">
      <div style="font-weight:700;margin-bottom:10px">Phrasal verbs</div>
      ${DATA.annex.pv.map(([v,m])=>`<div style="display:flex;justify-content:space-between;font-size:13px;padding:5px 0;border-bottom:1px solid var(--border)"><span style="color:var(--accent);font-weight:600">${v}</span><span style="color:var(--muted)">${m}</span></div>`).join('')}
    </div>`;
}

document.addEventListener('DOMContentLoaded',()=>{save();go('home');});
