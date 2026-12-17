'use strict';
const API_URL = 'https://fztegcthbhplyclclbll.supabase.co/functions/v1/employee-exceptions-api';
const $ = (s, root=document) => root.querySelector(s);
const grid = $('#employeeGrid');
const employeeDialog = $('#employeeDialog');
const confirmDialog = $('#confirmDialog');
const decisionDialog = $('#decisionDialog');
const decisionForm = $('#decisionForm');
const form = $('#employeeForm');
let employees = [];
let activeStatusFilter = "all";
let activeStageFilter = "all";
let openDetailsIds = new Set();
let managementMode = false, editingId = null, deletingId = null, toastTimer = null, syncTimer = null, syncing = false;

function token(){ return sessionStorage.getItem('employeeExceptionsToken') || ''; }
async function apiCall(action, data={}) {
  const response = await fetch(API_URL, {
    method:'POST',
    headers:{'Content-Type':'application/json','x-access-token':token()},
    body:JSON.stringify({action,...data})
  });
  const result = await response.json().catch(()=>({error:'استجابة غير مفهومة من الخادم'}));
  if(!response.ok) throw new Error(result.error || 'تعذر الاتصال بالخادم');
  return result;
}
function normalizeEmployee(p,i=0){return {
  id:String(p.id || 'emp-'+crypto.randomUUID()), name:String(p.name||''), subject:String(p.subject||''),
  contract:p.contract==='Part Time'?'Part Time':'Full Time', stages:String(p.stages||''),
  situation:String(p.situation||''), request:String(p.request||''), shift:String(p.shift||''),
  endDate:String(p.end_date ?? p.endDate ?? 'لا يوجد'), details:String(p.details||''), decisionNote:String(p.decision_note ?? p.decisionNote ?? ''),
  status:['pending','approved','rejected','shift_modified'].includes(p.status)?p.status:'pending',
  sort_order:Number(p.sort_order ?? i+1)
};}
async function loadEmployees(showError=true){
  if(syncing)return false; syncing=true;
  try{const result=await apiCall('list');employees=(result.employees||[]).map(normalizeEmployee);render();return true;}
  catch(e){if(showError){console.error(e);showToast(e.message);}return false;}
  finally{syncing=false;}
}
async function persist(){
  try{
    const rows=employees.map((p,i)=>({...p,end_date:p.endDate,decision_note:p.decisionNote||'',sort_order:i+1}));
    await apiCall('upsert',{employees:rows});
    employees=rows.map(normalizeEmployee); render(); return true;
  }catch(e){console.error(e);showToast('لم يتم الحفظ: '+e.message);await loadEmployees(false);return false;}
}
function escapeHTML(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function statusLabel(s){return s==='approved'?'مقبول':s==='rejected'?'مرفوض':s==='shift_modified'?'تعديل الشيفت':'قيد المراجعة';}
function statusSymbol(s){return s==='approved'?'✓':s==='rejected'?'×':s==='shift_modified'?'↻':'◷';}
function updateStats(){const c=employees.reduce((a,p)=>(a[p.status]=(a[p.status]||0)+1,a),{approved:0,rejected:0,pending:0,shift_modified:0});$('#totalCount').textContent=employees.length;$('#approvedCount').textContent=c.approved;$('#rejectedCount').textContent=c.rejected;$('#pendingCount').textContent=c.pending;$('#shiftModifiedCount').textContent=c.shift_modified;document.querySelectorAll('.stat-card[data-filter]').forEach(card=>{const active=card.dataset.filter===activeStatusFilter;card.classList.toggle('is-active',active);card.setAttribute('aria-pressed',String(active));});}
function getStageParts(value){return String(value||'').split(/\\s*(?:[-–—,،;؛/|\\n]+)\\s*/u).map(stage=>stage.trim()).filter(Boolean);}
function updateStageOptions(){const el=$('#stageFilter');if(!el)return;const stages=[...new Set(employees.flatMap(p=>getStageParts(p.stages)))].sort((a,b)=>a.localeCompare(b,'ar'));if(activeStageFilter!=='all'&&!stages.includes(activeStageFilter))activeStageFilter='all';el.innerHTML='<option value="all">كل المراحل الدراسية</option>'+stages.map(stage=>'<option value="'+escapeHTML(stage)+'">'+escapeHTML(stage)+'</option>').join('');el.value=activeStageFilter;}
function matchesFilters(p){const statusMatches=activeStatusFilter==='all'||p.status===activeStatusFilter;const stageMatches=activeStageFilter==='all'||getStageParts(p.stages).includes(activeStageFilter);return statusMatches&&stageMatches;}
function render(){updateStats();updateStageOptions();const filtered=employees.filter(matchesFilters);$('#resultCount').textContent=`عرض ${filtered.length} من ${employees.length} طلبًا`;$('#emptyState').hidden=filtered.length!==0;grid.hidden=filtered.length===0;grid.innerHTML=filtered.map(cardTemplate).join('');}
function cardTemplate(p){const idx=employees.findIndex(x=>x.id===p.id),s=p.status;return `<article class="employee-card status-${s}" data-id="${escapeHTML(p.id)}">
<div class="card-top"><div class="identity"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c.5-3.4 2.7-5.2 6.5-5.2s6 1.8 6.5 5.2"/></svg></div><div><h3 class="employee-name">${escapeHTML(p.name)}</h3><p class="employee-subject">${escapeHTML(p.subject)}</p></div></div>
<div class="identity-actions"><div class="order-controls"><button class="mini-btn" data-action="up" aria-label="تحريك لأعلى" ${idx===0?'disabled':''}>↑</button><button class="mini-btn" data-action="down" aria-label="تحريك لأسفل" ${idx===employees.length-1?'disabled':''}>↓</button></div><button class="user-details-btn" type="button" data-action="details" aria-expanded="${openDetailsIds.has(p.id)}">${openDetailsIds.has(p.id)?'إخفاء':'عرض'}</button></div></div>
<div class="meta-row"><span class="meta-chip">${escapeHTML(p.contract)}</span><span class="meta-chip">المراحل: ${escapeHTML(p.stages)}</span></div>
<section class="request-box"><div class="request-title"><span>✦</span> البيانات الأساسية والطلب</div><div class="request-list">
<div class="request-item"><b>الحالة</b><p>${escapeHTML(p.situation)}</p></div><div class="request-item"><b>الإذن المطلوب</b><p>${escapeHTML(p.request)}</p></div><div class="request-item"><b>موعد الشيفت</b><p>${escapeHTML(p.shift)}</p></div><div class="request-item"><b>انتهاء الاستثناء</b><p>${escapeHTML(p.endDate)}</p></div></div></section>
<div class="status-line"><span class="status-pill ${s}"><span class="status-symbol">${statusSymbol(s)}</span>${statusLabel(s)}</span>${s==='approved'?'<span style="color:var(--green)">✓ تم القبول</span>':s==='rejected'?'<span style="color:var(--red)">× تم الرفض</span>':s==='shift_modified'?'<span style="color:#3569ad">↻ تم تعديل الشيفت</span>':''}</div>
<div class="decision-actions"><button class="decision-btn accept-btn" data-action="approve" type="button">✓ قبول الطلب</button><button class="decision-btn reject-btn" data-action="reject" type="button">× رفض الطلب</button><button class="decision-btn shift-btn" data-action="shift" type="button">↻ تعديل الشيفت</button></div>
${p.decisionNote?`<section class="decision-note ${s}"><h4>${s==='approved'?'قرار القبول':s==='rejected'?'قرار الرفض':s==='shift_modified'?'تفاصيل تعديل الشيفت':'ملاحظة القرار'}</h4><p>${escapeHTML(p.decisionNote)}</p></section>`:''}
<section class="details-panel" ${openDetailsIds.has(p.id)?'':'hidden'}><h4 class="details-heading">التفاصيل والمبررات</h4><p class="details-text">${escapeHTML(p.details)||'لا توجد تفاصيل إضافية.'}</p></section>
<div class="card-footer-tools"><button class="tool-btn" data-action="edit" type="button">✎ تعديل البيانات</button><button class="tool-btn delete" data-action="delete" type="button">⌫ حذف الموظف</button></div></article>`;}
function showToast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2800);}
function openDecisionDialog(id,status){const p=employees.find(x=>x.id===id);if(!p)return;decisionForm.dataset.employeeId=id;decisionForm.dataset.status=status;const labels={approved:'تأكيد قبول الطلب',rejected:'تأكيد رفض الطلب',shift_modified:'تأكيد قرار تعديل الشيفت'};$('#decisionTitle').textContent=labels[status]||'تأكيد القرار';$('#decisionTextLabel').textContent='اكتب القرار ومبرراته';$('#decisionText').placeholder='اكتب تفاصيل القرار ومبرراته هنا...';$('#decisionEmployee').textContent='الموظف: '+p.name;$('#decisionText').value=p.decisionNote||'';decisionDialog.showModal();}
async function saveDecision(event){event.preventDefault();const id=decisionForm.dataset.employeeId,status=decisionForm.dataset.status,p=employees.find(x=>x.id===id);if(!p)return;const field=$('#decisionText'),note=field.value.trim();if(!note){field.setCustomValidity('اكتب نص القرار قبل الحفظ.');field.reportValidity();return;}field.setCustomValidity('');p.status=status;p.decisionNote=note;const save=$('#saveDecision');save.disabled=true;try{const saved=await persist();if(saved){decisionDialog.close();showToast('تم حفظ قرار '+statusLabel(status)+' للموظف '+p.name);}}finally{save.disabled=false;}}
function toggleDetails(card,b){const panel=$('.details-panel',card),id=card.dataset.id,opening=panel.hidden;if(opening)openDetailsIds.add(id);else openDetailsIds.delete(id);panel.hidden=!opening;b.textContent=opening?'إخفاء':'عرض';b.setAttribute('aria-expanded',String(opening));}
function toggleManagement(){managementMode=!managementMode;document.body.classList.toggle('management-mode',managementMode);$('#managementToggle').innerHTML=managementMode?'✓ إنهاء الإدارة':'<span class="btn-icon">⚙</span> وضع الإدارة';$('#managementNote').hidden=!managementMode;render();showToast(managementMode?'تم تفعيل وضع الإدارة':'تم إنهاء وضع الإدارة');}
function openEditor(p=null){editingId=p?p.id:null;$('#dialogTitle').textContent=p?'تعديل بيانات الموظف':'إضافة موظف جديد';form.reset();['name','subject','contract','stages','situation','request','shift','endDate','details'].forEach(k=>form.elements[k].value=p?.[k]??(k==='contract'?'Full Time':''));employeeDialog.showModal();}
function closeEditor(){employeeDialog.close();editingId=null;}
async function moveEmployee(id,d){const i=employees.findIndex(p=>p.id===id),j=i+d;if(i<0||j<0||j>=employees.length)return;[employees[i],employees[j]]=[employees[j],employees[i]];await persist();}
function askDelete(p){deletingId=p.id;$('#confirmText').textContent='هل أنت متأكد من حذف الموظف '+p.name+'؟';confirmDialog.showModal();}
async function deleteEmployee(){if(!deletingId)return;const p=employees.find(x=>x.id===deletingId);try{await apiCall('delete',{id:deletingId});employees=employees.filter(x=>x.id!==deletingId);render();confirmDialog.close();showToast('تم حذف '+(p?.name||'الموظف'));}catch(e){showToast(e.message);}deletingId=null;}
grid.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const card=b.closest('.employee-card'),p=employees.find(x=>x.id===card?.dataset.id);if(!p)return;switch(b.dataset.action){case'details':toggleDetails(card,b);break;case'approve':openDecisionDialog(p.id,'approved');break;case'reject':openDecisionDialog(p.id,'rejected');break;case'shift':openDecisionDialog(p.id,'shift_modified');break;case'edit':if(managementMode)openEditor(p);break;case'delete':if(managementMode)askDelete(p);break;case'up':if(managementMode)await moveEmployee(p.id,-1);break;case'down':if(managementMode)await moveEmployee(p.id,1);break;}});
$('#managementToggle').addEventListener('click',toggleManagement);
$('#addEmployeeBtn').addEventListener('click',()=>{if(managementMode)openEditor();});
$('#closeDialog').addEventListener('click',closeEditor);$('#cancelDialog').addEventListener('click',closeEditor);
form.addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(form).entries()),was=Boolean(editingId);if(editingId){const i=employees.findIndex(p=>p.id===editingId);if(i>=0)employees[i]={...employees[i],...data};}else employees.push({id:'emp-'+crypto.randomUUID(),...data,status:'pending',sort_order:employees.length+1});closeEditor();await persist();showToast(was?'تم حفظ تعديلات الموظف':'تمت إضافة الموظف بنجاح');});
$('#decisionText').addEventListener('input',()=>$('#decisionText').setCustomValidity(''));decisionForm.addEventListener('submit',saveDecision);$('#closeDecision').addEventListener('click',()=>decisionDialog.close());
$('#confirmDelete').addEventListener('click',deleteEmployee);$('#cancelDelete').addEventListener('click',()=>{confirmDialog.close();deletingId=null;});
$('#statsGrid').addEventListener('click',e=>{const card=e.target.closest('.stat-card[data-filter]');if(!card)return;activeStatusFilter=card.dataset.filter;render();});
$('#stageFilter').addEventListener('change',e=>{activeStageFilter=e.target.value;render();});
$('#clearFilters').addEventListener('click',()=>{activeStatusFilter='all';activeStageFilter='all';render();});
$('#exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({app:'إدارة استثناءات الموظفين',version:1,exportedAt:new Date().toISOString(),employees},null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='employee-exceptions-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);showToast('تم تصدير النسخة الاحتياطية');});
$('#importBtn').addEventListener('click',()=>$('#importFile').click());
$('#importFile').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{const parsed=JSON.parse(await file.text()),list=Array.isArray(parsed)?parsed:parsed.employees;if(!Array.isArray(list))throw new Error('لم يتم العثور على قائمة الموظفين داخل الملف.');if(!confirm('سيتم استبدال البيانات الحالية بـ '+list.length+' سجلًا. هل تريد المتابعة؟'))return;await apiCall('replace',{employees:list.map(normalizeEmployee)});await loadEmployees();showToast('تم استيراد '+employees.length+' سجلًا بنجاح');}catch(err){alert('تعذر استيراد الملف: '+err.message);}finally{e.target.value='';}});
function normalizeAccessCode(value){return String(value||'').trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x0660)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-0x06F0));}
async function login(){const input=$('#accessCode'),btn=$('#loginButton'),error=$('#loginError');btn.disabled=true;error.textContent='';const code=normalizeAccessCode(input.value);if(!code){error.textContent='اكتب رمز الدخول أولًا.';btn.disabled=false;input.focus();return;}try{const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',code})});const data=await r.json().catch(()=>({error:'تعذر قراءة استجابة الخادم'}));if(!r.ok)throw new Error(data.error||'تعذر تسجيل الدخول');if(!data.token)throw new Error('الخادم لم يُرجع جلسة دخول صالحة. حاول مرة أخرى.');sessionStorage.setItem('employeeExceptionsToken',data.token);const loaded=await loadEmployees(false);if(!loaded){sessionStorage.removeItem('employeeExceptionsToken');throw new Error('تم قبول رمز الدخول، لكن تعذر تحميل بيانات الموظفين. حاول مرة أخرى.');}$('#loginScreen').hidden=true;document.body.classList.remove('locked');startSync();}catch(e){error.textContent=e.message||'تعذر تسجيل الدخول. حاول مرة أخرى.';input.focus();}finally{btn.disabled=false;}}
function startSync(){clearInterval(syncTimer);syncTimer=setInterval(()=>loadEmployees(false),10000);}
$('#loginForm').addEventListener('submit',e=>{e.preventDefault();login();});
(async()=>{if(token()){const loaded=await loadEmployees(false);if(loaded){$('#loginScreen').hidden=true;document.body.classList.remove('locked');startSync();}else{sessionStorage.removeItem('employeeExceptionsToken');$('#loginScreen').hidden=false;document.body.classList.add('locked');}}})();
