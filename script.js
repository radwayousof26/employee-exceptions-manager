'use strict';

const STORAGE_KEY = 'employee-exception-manager-v1';
const DEFAULT_EMPLOYEES = [
  {id:'emp-ahmed',name:'أحمد',subject:'اللغة الإنجليزية',contract:'Full Time',stages:'الإعدادي - الثانوي',situation:'طالب ماجستير - معيد في جامعة دمنهور',request:'الحضور 5 ساعات من السايت ثم استكمال 3 ساعات من المنزل.',shift:'من 4 مساءً (ثابت)، ولكن فقط (في شهر 1) سيبدأ الشيفت بعض الأيام 5 مساءً، وسيتم تغيير موعد بداية الشيفت قبلها بيوم.',endDate:'شهر 5',details:'والدته تحتاج إلى عملية تغيير مفصل وهو متواجد معها لخدمتها، مع السفر إلى دمنهور لانتداب الجامعة، ثم العودة إلى السايت لاستكمال العمل (طريق السفر غير ثابت لذلك يحتاج لمرونة ساعة واحدة في موعد الشيفت).\nيمكنه العمل أيام الأجازات إذا تطلب الأمر.',status:'pending'},
  {id:'emp-ibrahim',name:'إبراهيم',subject:'اللغة العربية',contract:'Full Time',stages:'الإعدادي',situation:'متزوج - يسكن في المحمودية - تم تعيينه بمدرسة بمحرم بك',request:'العمل يوم (الخميس) من المنزل.',shift:'من 1 ظهرًا، ومع بداية الترم الثاني قد يغيّر مواعيد العمل إلى 2 ظهرًا حسب جدول المدرسة.',endDate:'لا يوجد',details:'متزوج، منجب حديثًا، المواصلات مكلفة وصعبة من مكان مدرسته.\nيمكنه العمل أيام الأجازات إذا تطلب الأمر.',status:'pending'},
  {id:'emp-hazem',name:'حازم',subject:'التاريخ',contract:'Full Time',stages:'البكالوريا',situation:'يعمل معلم للبكالوريا بأماكن بعيدة عن الفرع',request:'العمل يوم (الخميس) من المنزل.',shift:'من 10 صباحًا إلى 6 مساءً.',endDate:'انتهاء امتحانات الثانوية',details:'لا يمكنه إلغاء دروسه أو تغيير موعدها أو أماكنها حتى انتهاء العام الدراسي فقط.',status:'pending'},
  {id:'emp-mostafa',name:'مصطفى',subject:'الرياضيات',contract:'Full Time',stages:'الابتدائي - الإعدادي',situation:'طالب هندسة',request:'مرونة ساعتين في موعد بداية الشيفت في أيام الدراسة، والعمل من المنزل في أسابيع الامتحانات.',shift:'من 10 صباحًا إلى 6 مساءً.',endDate:'عند التخرج',details:'الكلية تتغير مواعيد المحاضرات بشكل لا يمكن توقعه، وأيام الامتحانات يصعب الحضور من السايت.\nفي الأجازة سيكون العمل من السايت 100%.',status:'pending'},
  {id:'emp-rodina',name:'رودينا',subject:'اللغة الإنجليزية',contract:'Full Time',stages:'الثانوي',situation:'معلمة إعدادي',request:'العمل يوم (الخميس) من المنزل.',shift:'من 10 صباحًا إلى 6 مساءً.',endDate:'عند انتهاء الترم الأول',details:'يصعب تغيير موعد أو أماكن دروسها في ليالي الامتحان حاليًا ولا يمكن الموازنة بين أماكنها وبين الحضور في السايت.\nبدايةً من انتهاء الامتحانات سيكون العمل من السايت 100%.',status:'pending'},
  {id:'emp-verena',name:'فيرينا',subject:'Science',contract:'Full Time',stages:'الإعدادي',situation:'طالبة ماجستير',request:'العمل أسابيع الامتحانات فقط من المنزل.',shift:'من 12 مساءً إلى 8 مساءً.',endDate:'عند الانتهاء من الماجستير',details:'أيام الامتحانات يصعب الحضور من السايت.\nفي الأجازة سيكون العمل من السايت 100%.',status:'pending'},
  {id:'emp-samar',name:'سمر',subject:'Science',contract:'Full Time',stages:'الإعدادي',situation:'مريضة بالتهاب مزمن في أعصاب القدم',request:'العمل يومي (الإثنين - الثلاثاء) فقط من المنزل.',shift:'من 8 صباحًا إلى 4 مساءً.',endDate:'لا يوجد',details:'يصعب عليها استخدام السلم يوميًا، مع عدم وجود مصعد في منزلها؛ فتحتاج يومين من المنزل لتخفيف الضغط على قدميها فقط.',status:'pending'},
  {id:'emp-youssef',name:'يوسف',subject:'Math',contract:'Full Time',stages:'الثانوي',situation:'طالب هندسة',request:'مرونة ساعتين في موعد بداية الشيفت في أيام الدراسة، والعمل 4 ساعات من المنزل أيام الأحد والثلاثاء والأربعاء.',shift:'السبت والإثنين من 12 مساءً إلى 8 مساءً.',endDate:'شهر 6 بعد التخرج',details:'أيام الامتحانات يصعب الحضور من السايت.\nفي الأجازة سيكون العمل من السايت 100%.',status:'pending'},
  {id:'emp-shams',name:'شمس',subject:'الفيزياء',contract:'Full Time',stages:'البكالوريا',situation:'معلم بكالوريا - هو المسؤول عن رعاية والديه',request:'العمل 3 ساعات يوم الثلاثاء فقط من المنزل.',shift:'من 10 صباحًا إلى 6 مساءً (ما عدا الأيام الطارئة لخدمة والديه) سيتم تغيير ساعات العمل للضرورة القصوى فقط.',endDate:'نهاية الترم الثاني (العمل من المنزل)',details:'يصعب تغيير موعد وأماكن دروسه حاليًا.\nبعد انتهاء الترم الثاني سيكون العمل من السايت 100%.',status:'pending'},
  {id:'emp-hossam',name:'حسام',subject:'الدراسات الاجتماعية',contract:'Full Time',stages:'الإعدادي',situation:'معلم دراسات - هو المسؤول عن رعاية والديه - بعد السكن',request:'العمل ساعتين فقط من المنزل (في الضرورة يمكن العمل من السايت من 8 صباحًا إلى 4 عصرًا بدايةً من الترم الثاني).',shift:'من 10 صباحًا إلى 4 مساءً.',endDate:'لا يوجد',details:'يصعب تغيير موعد وأماكن دروسه حاليًا، ويصعب توقّع ظروف أسرته (منزله في العطارين).',status:'pending'},
  {id:'emp-salma',name:'سلمى',subject:'الرياضيات',contract:'Part Time',stages:'الإعدادي',situation:'تم تعيينها في مدرسة نائية ببرج العرب - تسكن في العجمي',request:'العمل من المنزل دائمًا.',shift:'من 6 مساءً إلى 10 مساءً.',endDate:'لا يوجد',details:'لا يمكنها الحضور مع بُعد السكن ومكان التعيين.',status:'pending'},
  {id:'emp-ruwida',name:'رويدا',subject:'Integrated Science',contract:'Part Time',stages:'الثانوي',situation:'طالبة ماجستير - معيدة بكلية علوم',request:'يومين (يتم تحديدهم حسب جدول امتحاناتها والتصحيح) من المنزل + أسابيع الامتحانات.',shift:'من 10 صباحًا إلى 2 مساءً.',endDate:'لا يوجد',details:'لا يمكنها الحضور بشكل ثابت أيام الامتحانات والعملي واللجان، ولكن في حالة الإتاحة سيتم العمل 100% من السايت.',status:'pending'}
];

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const grid = $('#employeeGrid');
const employeeDialog = $('#employeeDialog');
const confirmDialog = $('#confirmDialog');
const form = $('#employeeForm');
let employees = loadEmployees();
let managementMode = false;
let editingId = null;
let deletingId = null;
let toastTimer;

function loadEmployees(){
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if(!saved) return structuredClone(DEFAULT_EMPLOYEES);
    const parsed = JSON.parse(saved);
    if(!Array.isArray(parsed)) throw new Error('صيغة البيانات غير صحيحة');
    return parsed.map(normalizeEmployee);
  } catch(error) {
    console.error('تعذر تحميل البيانات المحفوظة:', error);
    return structuredClone(DEFAULT_EMPLOYEES);
  }
}
function normalizeEmployee(person,index){
  const fallback = DEFAULT_EMPLOYEES[index] || {};
  return {
    id:String(person.id || `emp-${Date.now()}-${index}`),
    name:String(person.name ?? fallback.name ?? ''),
    subject:String(person.subject ?? fallback.subject ?? ''),
    contract:String(person.contract ?? fallback.contract ?? 'Full Time'),
    stages:String(person.stages ?? fallback.stages ?? ''),
    situation:String(person.situation ?? fallback.situation ?? ''),
    request:String(person.request ?? fallback.request ?? ''),
    shift:String(person.shift ?? fallback.shift ?? ''),
    endDate:String(person.endDate ?? fallback.endDate ?? 'لا يوجد'),
    details:String(person.details ?? fallback.details ?? ''),
    status:['pending','approved','rejected'].includes(person.status) ? person.status : 'pending'
  };
}
function persist(){
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(employees)); }
  catch(error){ console.error(error); showToast('تعذر حفظ البيانات في المتصفح. قد تكون مساحة التخزين ممتلئة.'); }
}
function escapeHTML(value){return String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function statusLabel(status){return status==='approved'?'مقبول':status==='rejected'?'مرفوض':'قيد المراجعة';}
function statusSymbol(status){return status==='approved'?'✓':status==='rejected'?'×':'◷';}
function updateStats(){
  const counts=employees.reduce((acc,person)=>{acc[person.status]++;return acc;},{approved:0,rejected:0,pending:0});
  $('#totalCount').textContent=employees.length;
  $('#approvedCount').textContent=counts.approved;
  $('#rejectedCount').textContent=counts.rejected;
  $('#pendingCount').textContent=counts.pending;
}
function updateSubjectOptions(){
  const select=$('#subjectFilter');
  const current=select.value;
  const subjects=[...new Set(employees.map(person=>person.subject.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
  select.innerHTML='<option value="all">كل المواد</option>'+subjects.map(subject=>`<option value="${escapeHTML(subject)}">${escapeHTML(subject)}</option>`).join('');
  if(subjects.includes(current)) select.value=current;
}
function matchesFilters(person){
  const query=$('#searchInput').value.trim().toLocaleLowerCase('ar');
  const status=$('#statusFilter').value;
  const contract=$('#contractFilter').value;
  const subject=$('#subjectFilter').value;
  const haystack=[person.name,person.subject].join(' ').toLocaleLowerCase('ar');
  return (!query||haystack.includes(query))&&(status==='all'||person.status===status)&&(contract==='all'||person.contract===contract)&&(subject==='all'||person.subject===subject);
}
function render(){
  updateStats();updateSubjectOptions();
  const filtered=employees.filter(matchesFilters);
  $('#resultCount').textContent=`عرض ${filtered.length} من ${employees.length} طلبًا`;
  $('#emptyState').hidden=filtered.length!==0;
  grid.hidden=filtered.length===0;
  grid.innerHTML=filtered.map(person=>cardTemplate(person)).join('');
}
function cardTemplate(person){
  const idx=employees.findIndex(item=>item.id===person.id);
  const status=person.status;
  return `<article class="employee-card status-${status}" data-id="${escapeHTML(person.id)}">
    <div class="card-top">
      <div class="identity"><div class="avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c.5-3.4 2.7-5.2 6.5-5.2s6 1.8 6.5 5.2"/></svg></div><div><h3 class="employee-name">${escapeHTML(person.name)}</h3><p class="employee-subject">${escapeHTML(person.subject)}</p></div></div>
      <div class="identity-actions">
        <div class="order-controls"><button class="mini-btn" data-action="up" aria-label="تحريك لأعلى" title="تحريك لأعلى" ${idx===0?'disabled':''}>↑</button><button class="mini-btn" data-action="down" aria-label="تحريك لأسفل" title="تحريك لأسفل" ${idx===employees.length-1?'disabled':''}>↓</button></div>
        <button class="user-details-btn" type="button" data-action="details" aria-label="إظهار تفاصيل ${escapeHTML(person.name)}" aria-expanded="false" title="إظهار / إخفاء التفاصيل"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c.5-3.4 2.7-5.2 6.5-5.2s6 1.8 6.5 5.2"/></svg></button>
      </div>
    </div>
    <div class="meta-row"><span class="meta-chip">${escapeHTML(person.contract)}</span><span class="meta-chip">المراحل: ${escapeHTML(person.stages)}</span></div>
    <section class="request-box"><div class="request-title"><span>✦</span> البيانات الأساسية والطلب</div><div class="request-list">
      <div class="request-item"><b>الحالة</b><p>${escapeHTML(person.situation)}</p></div>
      <div class="request-item"><b>الإذن المطلوب</b><p>${escapeHTML(person.request)}</p></div>
      <div class="request-item"><b>موعد الشيفت</b><p>${escapeHTML(person.shift)}</p></div>
      <div class="request-item"><b>انتهاء الاستثناء</b><p>${escapeHTML(person.endDate)}</p></div>
    </div></section>
    <div class="status-line"><span class="status-pill ${status}"><span class="status-symbol">${statusSymbol(status)}</span>${statusLabel(status)}</span>${status==='approved'?'<span class="status-symbol" style="color:var(--green)" aria-label="تم القبول">✓ تم القبول</span>':status==='rejected'?'<span class="status-symbol" style="color:var(--red)" aria-label="تم الرفض">× تم الرفض</span>':''}</div>
    <div class="decision-actions"><button class="decision-btn accept-btn" data-action="approve" type="button">✓ قبول الطلب</button><button class="decision-btn reject-btn" data-action="reject" type="button">× رفض الطلب</button></div>
    <section class="details-panel" hidden><h4 class="details-heading">التفاصيل والمبررات</h4><p class="details-text">${escapeHTML(person.details)||'لا توجد تفاصيل إضافية.'}</p></section>
    <div class="card-footer-tools"><button class="tool-btn" data-action="edit" type="button">✎ تعديل البيانات</button><button class="tool-btn delete" data-action="delete" type="button">⌫ حذف الموظف</button></div>
  </article>`;
}
function showToast(message){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2600);}
function setStatus(id,status){const person=employees.find(item=>item.id===id);if(!person)return;person.status=status;persist();render();showToast(`تم تحديث حالة طلب ${person.name} إلى: ${statusLabel(status)}`);}
function toggleDetails(card,button){const panel=$('.details-panel',card);const opening=panel.hidden;panel.hidden=!opening;button.setAttribute('aria-expanded',String(opening));button.setAttribute('aria-label',`${opening?'إخفاء':'إظهار'} تفاصيل ${$('.employee-name',card).textContent}`);}
function toggleManagement(){managementMode=!managementMode;document.body.classList.toggle('management-mode',managementMode);$('#managementToggle').innerHTML=managementMode?'✓ إنهاء الإدارة':'<span class="btn-icon">⚙</span> وضع الإدارة';$('#managementNote').hidden=!managementMode;render();showToast(managementMode?'تم تفعيل وضع الإدارة':'تم إنهاء وضع الإدارة');}
function openEditor(person=null){
  editingId=person?person.id:null;
  $('#dialogTitle').textContent=person?'تعديل بيانات الموظف':'إضافة موظف جديد';
  form.reset();
  const fields=['name','subject','contract','stages','situation','request','shift','endDate','details'];
  fields.forEach(key=>{form.elements[key].value=person?.[key]??(key==='contract'?'Full Time':'');});
  employeeDialog.showModal();
}
function closeEditor(){employeeDialog.close();editingId=null;}
function moveEmployee(id,direction){const from=employees.findIndex(person=>person.id===id);const to=from+direction;if(from<0||to<0||to>=employees.length)return;[employees[from],employees[to]]=[employees[to],employees[from]];persist();render();}
function askDelete(person){deletingId=person.id;$('#confirmText').textContent=`هل أنت متأكد من حذف الموظف ${person.name}؟ لا يمكن التراجع عن هذا الإجراء إلا باستعادة نسخة احتياطية.`;confirmDialog.showModal();}
function deleteEmployee(){if(!deletingId)return;const person=employees.find(item=>item.id===deletingId);employees=employees.filter(item=>item.id!==deletingId);persist();render();confirmDialog.close();showToast(`تم حذف ${person?.name||'الموظف'}`);deletingId=null;}

grid.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');if(!button)return;
  const card=button.closest('.employee-card');const person=employees.find(item=>item.id===card?.dataset.id);if(!person)return;
  switch(button.dataset.action){
    case 'details':toggleDetails(card,button);break;
    case 'approve':setStatus(person.id,'approved');break;
    case 'reject':setStatus(person.id,'rejected');break;
    case 'edit':if(managementMode)openEditor(person);break;
    case 'delete':if(managementMode)askDelete(person);break;
    case 'up':if(managementMode)moveEmployee(person.id,-1);break;
    case 'down':if(managementMode)moveEmployee(person.id,1);break;
  }
});
$('#managementToggle').addEventListener('click',toggleManagement);
$('#addEmployeeBtn').addEventListener('click',()=>{if(managementMode)openEditor();});
$('#closeDialog').addEventListener('click',closeEditor);
$('#cancelDialog').addEventListener('click',closeEditor);
form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=Object.fromEntries(new FormData(form).entries());
  const wasEditing=Boolean(editingId);
  if(editingId){const index=employees.findIndex(person=>person.id===editingId);if(index>=0)employees[index]={...employees[index],...data};}
  else employees.push({id:`emp-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,...data,status:'pending'});
  persist();render();closeEditor();showToast(wasEditing?'تم حفظ تعديلات الموظف':'تمت إضافة الموظف بنجاح');
});
$('#confirmDelete').addEventListener('click',deleteEmployee);
$('#cancelDelete').addEventListener('click',()=>{confirmDialog.close();deletingId=null;});
$('#searchInput').addEventListener('input',render);
$('#statusFilter').addEventListener('change',render);
$('#contractFilter').addEventListener('change',render);
$('#subjectFilter').addEventListener('change',render);
$('#clearFilters').addEventListener('click',()=>{$('#searchInput').value='';$('#statusFilter').value='all';$('#contractFilter').value='all';$('#subjectFilter').value='all';render();});
$('#exportBtn').addEventListener('click',()=>{
  const backup={app:'إدارة استثناءات الموظفين',version:1,exportedAt:new Date().toISOString(),employees};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json;charset=utf-8'});
  const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`employee-exceptions-backup-${new Date().toISOString().slice(0,10)}.json`;document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);showToast('تم تصدير النسخة الاحتياطية');
});
$('#importBtn').addEventListener('click',()=>$('#importFile').click());
$('#importFile').addEventListener('change',async event=>{
  const file=event.target.files?.[0];if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());const list=Array.isArray(parsed)?parsed:parsed.employees;
    if(!Array.isArray(list))throw new Error('لم يتم العثور على قائمة الموظفين داخل الملف.');
    if(!confirm(`سيتم استبدال البيانات الحالية بـ ${list.length} سجلًا من النسخة المختارة. هل تريد المتابعة؟`))return;
    employees=list.map(normalizeEmployee);persist();render();showToast(`تم استيراد ${employees.length} سجلًا بنجاح`);
  }catch(error){alert(`تعذر استيراد الملف: ${error.message}`);}finally{event.target.value='';}
});

render();
