(() => {
  const state = { tasks:[], appointments:[], notes:[], shopping:[], reminders:[], settings:{autoRestart:true, playBeep:true} };
  const els = {
    tabs: document.querySelectorAll('.tab'),
    views: document.querySelectorAll('.tab-content'),
    onAirBadge: document.getElementById('onAirBadge'),
    noteInput: document.getElementById('noteInput'),
    processBtn: document.getElementById('processBtn'),
    clearNoteBtn: document.getElementById('clearNoteBtn'),
    addShoppingBtn: document.getElementById('addShoppingBtn'),
    shoppingInput: document.getElementById('shoppingInput'),
    lists: {
      task: document.getElementById('taskList'),
      appointment: document.getElementById('appointmentList'),
      note: document.getElementById('noteList'),
      shopping: document.getElementById('shoppingList'),
      reminder: document.getElementById('reminderList'),
      fullTask: document.getElementById('fullTaskList'),
      fullAppointment: document.getElementById('fullAppointmentList'),
      fullReminder: document.getElementById('fullReminderList'),
      fullShopping: document.getElementById('fullShoppingList')
    },
    convo: document.getElementById('conversation'),
    autoRestartChk: document.getElementById('autoRestartChk'),
    playBeepChk: document.getElementById('playBeepChk'),
    beep: document.getElementById('beep'),
    popup: document.getElementById('reminderPopup'),
    popupText: document.getElementById('popupText'),
    popupConfirm: document.getElementById('confirmReminderBtn')
  };

  const KEY = 'martha_v1_state';
  function load(){ try{ const raw=localStorage.getItem(KEY); if(raw) Object.assign(state, JSON.parse(raw)); } catch(e){} }
  function save(){ localStorage.setItem(KEY, JSON.stringify(state)); }

  function li(text, meta, onRemove){ const el=document.createElement('li'); const left=document.createElement('div'); left.innerHTML=`<div>${text}</div>${meta?`<div class="meta">${meta}</div>`:''}`; const del=document.createElement('button'); del.className='btn'; del.textContent='✖'; del.addEventListener('click', onRemove); el.append(left, del); return el; }

  function render(){
    const L = els.lists; Object.values(L).forEach(ul=>{if(ul) ul.innerHTML='';});
    state.tasks.forEach((t,i)=>{const item=li(t.text,t.meta||'',()=>{state.tasks.splice(i,1);save();render();}); L.task&&L.task.appendChild(item); L.fullTask&&L.fullTask.appendChild(item.cloneNode(true));});
    state.appointments.forEach((a,i)=>{const meta=a.when?new Date(a.when).toLocaleString():a.meta||''; const item=li(a.text,meta,()=>{state.appointments.splice(i,1);save();render();}); L.appointment&&L.appointment.appendChild(item); L.fullAppointment&&L.fullAppointment.appendChild(item.cloneNode(true));});
    state.notes.forEach((n,i)=>{const item=li(n.text,n.meta||'',()=>{state.notes.splice(i,1);save();render();}); L.note&&L.note.appendChild(item);});
    state.shopping.forEach((s,i)=>{const item=li(s.text,s.meta||'',()=>{state.shopping.splice(i,1);save();render();}); L.shopping&&L.shopping.appendChild(item); L.fullShopping&&L.fullShopping.appendChild(item.cloneNode(true));});
    state.reminders.sort((a,b)=>a.when-b.when); state.reminders.forEach((r,i)=>{const meta=new Date(r.when).toLocaleString(); const item=li(r.text,meta,()=>{state.reminders.splice(i,1);save();render();}); L.reminder&&L.reminder.appendChild(item); L.fullReminder&&L.fullReminder.appendChild(item.cloneNode(true));});
    els.autoRestartChk.checked=!!state.settings.autoRestart; els.playBeepChk.checked=!!state.settings.playBeep;
  }

  els.tabs.forEach(btn=>{btn.addEventListener('click',()=>{els.tabs.forEach(b=>b.classList.remove('active')); els.views.forEach(v=>v.classList.remove('active')); btn.classList.add('active'); document.getElementById(btn.dataset.tab).classList.add('active');});});

  // --- Microfono continuo
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const synth=window.speechSynthesis;
  let recognition=null;

  function pushMsg(who,text){ const div=document.createElement('div'); div.className='msg '+(who==='user'?'user':'ai'); div.textContent=text; els.convo.appendChild(div); els.convo.scrollTop=els.convo.scrollHeight; }
  function speak(text){ try{ const u=new SpeechSynthesisUtterance(text); u.lang='it-IT'; synth.cancel(); synth.speak(u); }catch(e){} }
  function setMicUI(){ els.onAirBadge.textContent='MIC: ON AIR'; els.onAirBadge.className='badge on'; }

  function ensureSR(){
    if(!SR){ pushMsg('ai','Il tuo browser non supporta il riconoscimento vocale.'); return null; }
    if(!recognition){
      recognition=new SR();
      recognition.lang='it-IT'; recognition.continuous=true; recognition.interimResults=false;
      recognition.onresult=(ev)=>{for(let i=ev.resultIndex;i<ev.results.length;i++){if(ev.results[i].isFinal){const text=ev.results[i][0].transcript.trim(); if(els.playBeepChk.checked){ try{ els.beep.currentTime=0; els.beep.play(); }catch(e){} } els.noteInput.value=(els.noteInput.value+' '+text).trim(); if(/^ciao\s+martha/i.test(text)){ pushMsg('user',text); pushMsg('ai','Ciao! Sono pronta, dimmi pure.'); speak('Ciao! Sono pronta, dimmi pure.'); }}}};
      recognition.onend=()=>{try{recognition.start();}catch(e){}};
    }
    return recognition;
  }

  function parseItalianDate(text){
    text=text.toLowerCase(); const now=new Date(); const base=new Date(now.getFullYear(),now.getMonth(),now.getDate(),9,0,0); let dayOffset=0;
    if(/(oggi)\b/.test(text)) dayOffset=0; else if(/(domani)\b/.test(text)) dayOffset=1; else if(/(dopodomani)\b/.test(text)) dayOffset=2;
    let h=9,m=0; const m1=text.match(/\b(\d{1,2})[:\.](\d{2})\b/); const m2=text.match(/\b(alle|ore)\s*(\d{1,2})\b/);
    if(m1){h=Math.min(23,parseInt(m1[1],10)); m=Math.min(59,parseInt(m1[2],10));} else if(m2){h=Math.min(23,parseInt(m2[2],10));}
    const dt=new Date(base); dt.setDate(base.getDate()+dayOffset); dt.setHours(h,m,0,0); return dt;
  }

  function splitSentences(raw){return raw.replace(/\s+e\s+/gi,' | ').split(/[\.\,|\|]/g).map(s=>s.trim()).filter(Boolean);}
  function categorize(sentence){
    const s=sentence.toLowerCase();
    if(/\b(comprare|acquista|prendere)\b/.test(s) || /(latte|pane|uova|acqua|spesa)/.test(s)) return {type:'shopping', text:sentence};
    if(/\b(ricorda|ricordami|ricordarsi|promemoria)\b/.test(s)){ const when=parseItalianDate(s); return {type:'reminder', text:sentence.replace(/\b(ricorda|ricordami|ricordarsi|promemoria)\b/gi,'').trim()||sentence, when}; }
    if(/\b(appuntamento|dentista|medico|riunione|meeting|colloquio)\b/.test(s)){ const when=parseItalianDate(s); return {type:'appointment', text:sentence, when}; }
    return {type:'task', text:sentence};
  }

  function processNote(raw){
    const parts=splitSentences(raw); const results=parts.map(categorize);
    results.forEach(r=>{if(r.type==='task') state.tasks.push({text:r.text}); if(r.type==='appointment') state.appointments.push({text:r.text, when:r.when}); if(r.type==='reminder') state.reminders.push({text:r.text, when:r.when.getTime()}); if(r.type==='shopping') state.shopping.push({text:r.text});});
    state.notes.push({text:raw}); save(); render(); pushMsg('ai','Ho elaborato la nota e smistato gli elementi nelle rispettive liste.'); }

  els.processBtn.addEventListener('click',()=>{const tx=els.noteInput.value.trim(); if(!tx)return; processNote(tx); els.noteInput.value='';});
  els.clearNoteBtn.addEventListener('click',()=>els.noteInput.value='');
  els.addShoppingBtn.addEventListener('click',()=>{const v=els.shoppingInput.value.trim(); if(!v)return; state.shopping.push({text:v}); els.shoppingInput.value=''; save(); render();});

  function showPopup(text){els.popupText.textContent=text; els.popup.classList.remove('hidden');}
  els.popupConfirm.addEventListener('click',()=>els.popup.classList.add('hidden'));
  function checkReminders(){const now=Date.now(); for(let i=0;i<state.reminders.length;i++){const r=state.reminders[i]; if(!r.fired && r.when<=now){r.fired=true; save(); render(); showPopup(`È il momento: ${r.text}`); if(state.settings.playBeep){try{els.beep.currentTime=0; els.beep.play();}catch(e){}} break;}}}
  setInterval(checkReminders,3000);

  els.autoRestartChk.addEventListener('change',()=>{state.settings.autoRestart=!!els.autoRestartChk.checked; save();});
  els.playBeepChk.addEventListener('change',()=>{state.settings.playBeep=!!els.playBeepChk.checked; save();});

  // --- INIT ---
  load(); render(); setMicUI(); ensureSR()?.start();
})();
