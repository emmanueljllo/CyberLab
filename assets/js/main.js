const CyberLab = (() => {
  const sections = {
    dashboard:'Dashboard',
    osint:'Herramientas OSINT',
    'email-analysis':'Análisis de correos',
    'username-analysis':'Investigación de usuarios',
    'domain-analysis':'Análisis de dominios',
    'ip-analysis':'Análisis de direcciones IP',
    'threat-analysis':'Análisis de amenazas',
    'risk-management':'Gestión de riesgos',
    'risk-matrix':'Matriz de riesgos',
    'treatment-plan':'Plan de tratamiento',
    laboratory:'Laboratorio práctico',
    documentation:'Documentación',
    history:'Historial de actividades',
    settings:'Configuración'
  };
  const storage = {
    read(key,fallback){try{const value=JSON.parse(localStorage.getItem(key));return Array.isArray(fallback)&&!Array.isArray(value)?fallback:value??fallback}catch{return fallback}},
    write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(error){console.error('No se pudo acceder a localStorage',error);return false}}
  };
  const risks = () => storage.read('cyberlab.risks',[]);
  const history = () => storage.read('cyberlab.history',[]);
  const treatments = () => storage.read('cyberlab.treatments',[]);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#039;"})[c]);
  const now = () => new Date().toLocaleString('es-ES');
  const pageHeader = (title,subtitle,action='') => `<div class="page-header"><div><h1>${title}</h1><p>${subtitle}</p></div>${action}</div>`;
  const toast = (message,error=false) => {
    const el=document.createElement('div'); el.className=`toast${error?' error':''}`; el.textContent=message;
    document.getElementById('toastRegion').append(el); setTimeout(()=>el.remove(),3200);
  };
  const addHistory = (tool,type,status,result) => {
    const items=history(); items.unshift({tool,type,date:now(),timestamp:new Date().toISOString(),status,result}); storage.write('cyberlab.history',items.slice(0,100));
  };

  function dashboard(){
    const rs=risks(), hs=history(), critical=rs.filter(r=>riskLevel(r.probability*r.impact).key==='critical').length;
    const days=Array.from({length:7},(_,offset)=>{
      const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()-(6-offset));return date;
    });
    const counts=days.map(day=>hs.filter(item=>{
      if(!item.timestamp)return false;const date=new Date(item.timestamp);return date.getFullYear()===day.getFullYear()&&date.getMonth()===day.getMonth()&&date.getDate()===day.getDate();
    }).length);
    const max=Math.max(...counts,1);
    const chartLabel=['dom.','lun.','mar.','mié.','jue.','vie.','sáb.'];
    const bars=days.map((day,index)=>`<div class="chart-bar" style="height:${counts[index]?Math.max(8,counts[index]/max*100):2}%"><span>${chartLabel[day.getDay()]}</span></div>`).join('');
    return `${pageHeader('Dashboard','Resumen operativo del laboratorio')}
      <div class="grid grid-4">
        ${metric('Herramientas','6','Catálogo disponible')}
        ${metric('Investigaciones',hs.length,'Actividades registradas')}
        ${metric('Riesgos',rs.length,'Registros locales')}
        ${metric('Riesgos críticos',critical,'Criterio actual')}
      </div>
      <div class="grid grid-2" style="margin-top:16px">
        <section class="card"><div class="card-head"><h3>Actividad de los últimos 7 días</h3><span class="status ${counts.some(Boolean)?'ready':'pending'}">${counts.some(Boolean)?'Datos locales':'Sin datos'}</span></div>
          <div class="chart-wrap"><div class="chart-bars">${bars}</div></div>
        </section>
        <section class="card"><h3>Accesos rápidos</h3><div class="quick-actions">
          <a href="#osint">◎ Catálogo OSINT</a><a href="#domain-analysis">⌁ Analizar dominio</a>
          <a href="#risk-management">△ Registrar riesgo</a><a href="#laboratory">⌬ Abrir laboratorio</a>
        </div></section>
      </div>
      <div class="grid grid-2" style="margin-top:16px">
        <section class="card"><h3>Últimas actividades</h3><ul class="activity-list">${hs.length?hs.slice(0,5).map(h=>`<li><i class="activity-dot"></i><div>${escapeHtml(h.tool)} — ${escapeHtml(h.type)}<small>${escapeHtml(h.date)} · ${escapeHtml(h.status)}</small></div></li>`).join(''):`<li><i class="activity-dot"></i><div>Sin actividades registradas<small>Los resultados locales aparecerán aquí</small></div></li>`}</ul></section>
        <section class="card"><h3>Estado del laboratorio</h3><p class="muted" style="font-size:13px;line-height:1.7">Frontend operativo. Las integraciones con herramientas externas están pendientes de backend y configuración segura.</p><span class="status ready">Frontend activo</span> <span class="status pending">Integraciones pendientes</span></section>
      </div>`;
  }
  const metric=(label,value,trend)=>`<section class="card metric"><div class="label">${label}</div><div class="value">${value}</div><div class="trend">${trend}</div></section>`;

  function osint(){
    const tools=[
      ['Holehe','HO','Investigación de posibles registros asociados a correos electrónicos.','Demostración'],
      ['Sherlock','SH','Investigación de nombres de usuario en plataformas públicas.','Pendiente'],
      ['theHarvester','TH','Recopilación de información pública sobre dominios.','Pendiente'],
      ['VirusTotal','VT','Consulta de reputación de archivos, dominios, IP y URLs mediante API.','Configuración'],
      ['AbuseIPDB','AI','Consulta de reputación de direcciones IP mediante API.','Configuración'],
      ['crt.sh','CT','Consulta pública de certificados digitales y subdominios.','Pendiente']
    ];
    return `${pageHeader('Herramientas OSINT','Catálogo de herramientas y estado de integración')}
      <div class="grid tool-grid">${tools.map(([name,ico,desc,status])=>`<article class="card tool-card"><div class="tool-icon">${ico}</div><h3>${name}</h3><p>${desc}</p><div class="status-row"><span class="status pending">${status}</span><button class="btn small" data-info="${name}">Detalles</button></div></article>`).join('')}</div>
      <div class="card" style="margin-top:16px"><h3>Nota de integración</h3><p class="muted" style="font-size:13px">CyberLab no simula resultados externos. Las consultas reales requieren un backend autorizado y claves API almacenadas fuera del código público.</p></div>`;
  }

  function analysisPage(type){
    const configs={
      'email-analysis':{title:'Análisis de correos',desc:'Validación básica y preparación de integración con fuentes OSINT.',icon:'@',label:'Correo electrónico',placeholder:'analista@ejemplo.com',kind:'email'},
      'username-analysis':{title:'Investigación de usuarios',desc:'Validación de nombres de usuario y preparación para Sherlock.',icon:'◉',label:'Nombre de usuario',placeholder:'usuario_ejemplo',kind:'text'},
      'domain-analysis':{title:'Análisis de dominios',desc:'Validación de dominios y preparación para DNS, WHOIS y crt.sh.',icon:'⌁',label:'Dominio',placeholder:'ejemplo.com',kind:'text'},
      'ip-analysis':{title:'Análisis de direcciones IP',desc:'Validación local IPv4/IPv6 y preparación para fuentes de reputación.',icon:'⌖',label:'Dirección IP',placeholder:'192.0.2.1',kind:'text'},
      'threat-analysis':{title:'Análisis de amenazas',desc:'Documentación local de indicadores y fuentes de inteligencia.',icon:'⚠',label:'Indicador',placeholder:'IP, dominio, URL o hash',kind:'text'}
    };
    const c=configs[type];
    return `${pageHeader(c.title,c.desc)}<div class="grid grid-2"><section class="card module-intro"><div class="tool-icon">${c.icon}</div><div><h3>Nueva consulta</h3><p>Esta interfaz realiza validaciones locales. Los proveedores externos aparecerán como pendientes hasta disponer de una integración segura.</p>
      <form id="analysisForm" data-type="${type}">
      <label>${c.label}</label><input name="query" type="${c.kind==='email'?'email':'text'}" placeholder="${c.placeholder}" required>
      ${type==='threat-analysis'?'<label style="margin-top:12px">Tipo de indicador</label><select name="indicator"><option>Dirección IP</option><option>Dominio</option><option>URL</option><option>Archivo/hash</option></select>':''}
      <button class="btn primary" style="margin-top:14px" type="submit">Registrar análisis</button></form></div></section>
      <section class="card"><h3>Resultado</h3><div id="analysisResult" class="muted" style="font-size:13px;line-height:1.7">Sin consultas realizadas en esta sesión.</div></section></div>`;
  }

  function riskLevel(score){
    if(score<=4)return {key:'low',label:'Bajo'}; if(score<=9)return {key:'medium',label:'Medio'}; if(score<=16)return {key:'high',label:'Alto'}; return {key:'critical',label:'Crítico'};
  }
  function riskManagement(){
    return `${pageHeader('Gestión de riesgos','Registro y seguimiento local de riesgos',`<button class="btn primary" id="newRisk">Nuevo riesgo</button>`)}
      <section class="card" id="riskFormCard" hidden><h3 id="riskFormTitle">Nuevo riesgo</h3><form id="riskForm" class="form-grid">
        <input type="hidden" name="id"><div><label>Código</label><input name="code" required placeholder="R-001"></div>
        <div><label>Nombre</label><input name="name" required></div><div class="full"><label>Descripción</label><textarea name="description" required></textarea></div>
        <div><label>Activo afectado</label><input name="asset" required></div><div><label>Amenaza</label><input name="threat" required></div>
        <div><label>Vulnerabilidad</label><input name="vulnerability" required></div><div><label>Responsable</label><input name="owner" required></div>
        <div><label>Probabilidad (1-5)</label><input name="probability" type="number" min="1" max="5" value="3" required></div>
        <div><label>Impacto (1-5)</label><input name="impact" type="number" min="1" max="5" value="3" required></div>
        <div><label>Tratamiento</label><select name="treatment"><option>Mitigar</option><option>Transferir</option><option>Aceptar</option><option>Evitar</option></select></div>
        <div><label>Probabilidad residual (1-5)</label><input name="residualProbability" type="number" min="1" max="5" value="2" required></div>
        <div><label>Impacto residual (1-5)</label><input name="residualImpact" type="number" min="1" max="5" value="2" required></div>
        <div><label>Riesgo residual (P×I)</label><input name="residual" type="number" min="1" max="25" value="4" readonly></div>
        <div class="full" style="display:flex;gap:8px"><button class="btn primary" type="submit">Guardar</button><button class="btn" type="button" id="cancelRisk">Cancelar</button></div>
      </form></section>
      <section class="card" style="margin-top:16px"><h3>Registros</h3><div class="table-wrap" id="riskTable"></div></section>`;
  }
  function riskTable(){
    const rs=risks();
    const el=document.getElementById('riskTable'); if(!el)return;
    el.innerHTML=rs.length?`<table class="table"><thead><tr><th>Código</th><th>Nombre</th><th>Activo</th><th>P×I</th><th>Nivel</th><th>Residual</th><th>Tratamiento</th><th></th></tr></thead><tbody>${rs.map(r=>{
      const l=riskLevel(Number(r.probability)*Number(r.impact)); const residual=Number(r.residualProbability)&&Number(r.residualImpact)?Number(r.residualProbability)*Number(r.residualImpact):Number(r.residual)||0;
      return `<tr><td>${escapeHtml(r.code)}</td><td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.asset)}</td><td>${r.probability}×${r.impact}</td><td><span class="risk-tag ${l.key}">${l.label}</span></td><td>${residual||'—'}</td><td>${escapeHtml(r.treatment)}</td><td><button class="btn small" data-edit-risk="${escapeHtml(r.id)}">Editar</button> <button class="btn small danger" data-delete-risk="${escapeHtml(r.id)}">Eliminar</button></td></tr>`;
    }).join('')}</tbody></table>`:'<div class="empty">No hay riesgos registrados. Utilice “Nuevo riesgo” para crear el primero.</div>';
  }

  function riskMatrix(){
    const rs=risks();
    let html='<div class="matrix"><div></div>'+[1,2,3,4,5].map(n=>`<div class="axis">${n}</div>`).join('');
    for(let p=5;p>=1;p--){html+=`<div class="axis">${p}</div>`;for(let i=1;i<=5;i++){const count=rs.filter(r=>Number(r.probability)===p&&Number(r.impact)===i).length;const l=riskLevel(p*i);html+=`<div class="matrix-cell ${l.key}" title="Probabilidad ${p}, impacto ${i}: ${l.label}">${count?count:'·'}</div>`} }
    html+='</div><p class="muted" style="font-size:11px;text-align:center">Probabilidad ↓ &nbsp; Impacto →</p>';
    return `${pageHeader('Matriz de riesgos','Visualización 5 × 5 de los registros locales')}<section class="card">${html}<div style="margin-top:22px" class="grid grid-4"><span class="risk-tag low">Bajo</span><span class="risk-tag medium">Medio</span><span class="risk-tag high">Alto</span><span class="risk-tag critical">Crítico</span></div></section>`;
  }

  function treatmentPlan(){
    const ts=treatments();
    const rs=risks();
    const options=rs.map(r=>`<option value="${escapeHtml(r.id)}">${escapeHtml(r.code)} — ${escapeHtml(r.name)}</option>`).join('');
    return `${pageHeader('Plan de tratamiento','Seguimiento de acciones de mitigación',`<button class="btn primary" id="newTreatment">Nueva acción</button>`)}
      <section class="card" id="treatmentFormCard" hidden><h3 id="treatmentFormTitle">Nueva acción</h3><form id="treatmentForm" class="form-grid">
      <input type="hidden" name="id">
      <div><label>Riesgo relacionado</label><select name="riskId" required ${rs.length?'':'disabled'}><option value="">${rs.length?'Seleccione un riesgo':'No hay riesgos registrados'}</option>${options}</select></div><div><label>Responsable</label><input name="owner" required></div>
      <div class="full"><label>Acción propuesta</label><textarea name="action" required></textarea></div>
      <div><label>Control de seguridad</label><input name="control"></div><div><label>Evidencia</label><input name="evidence"></div>
      <div class="full"><label>Resultado esperado</label><textarea name="expected"></textarea></div>
      <div><label>Fecha inicio</label><input name="start" type="date" required></div><div><label>Fecha límite</label><input name="due" type="date" required></div>
      <div><label>Estado</label><select name="status"><option>Planificada</option><option>En progreso</option><option>Completada</option><option>Bloqueada</option></select></div>
      <div class="full" style="display:flex;gap:8px"><button class="btn primary" type="submit">Guardar</button><button class="btn" type="button" id="cancelTreatment">Cancelar</button></div></form></section>
      <section class="card" style="margin-top:16px"><div class="form-grid" style="margin-bottom:12px"><div><label>Filtrar por estado</label><select id="treatmentStatusFilter"><option value="">Todos</option><option>Planificada</option><option>En progreso</option><option>Completada</option><option>Bloqueada</option></select></div><div><label>Filtrar por riesgo</label><select id="treatmentRiskFilter"><option value="">Todos</option>${options}</select></div></div><div class="table-wrap" id="treatmentTable"></div></section>`;
  }

  function laboratory(){
    const labs=[
      ['Reconocimiento OSINT','Identificar qué información pública puede exponerse antes de realizar una consulta activa.',['Definir objetivo autorizado','Clasificar fuentes','Documentar hallazgos']],
      ['Análisis de dominios','Practicar la lectura de registros públicos y certificados.',['Validar el dominio','Consultar fuentes autorizadas','Registrar indicadores']],
      ['Gestión de riesgos','Aplicar probabilidad e impacto a un escenario.',['Seleccionar activo','Calcular P×I','Proponer tratamiento']]
    ];
    return `${pageHeader('Laboratorio práctico','Ejercicios guiados para aprendizaje seguro')}<div class="labs">${labs.map(([title,desc,steps])=>`<article class="lab"><h4>${title}</h4><p>${desc}</p><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol><button class="btn small lab-start" data-lab="${title}">Iniciar práctica</button></article>`).join('')}</div>`;
  }
  function documentation(){
    const docs=['Fundamentos de ciberseguridad','Fundamentos de OSINT','Confidencialidad, integridad y disponibilidad','Gestión de riesgos','ISO 27001','Análisis de amenazas','Seguridad de redes','Protección de la información'];
    return `${pageHeader('Documentación','Biblioteca de conceptos y buenas prácticas')}<div class="grid grid-2">${docs.map(d=>`<section class="card"><h3>${d}</h3><p class="muted" style="font-size:12px">Resumen introductorio preparado para ampliar con contenido educativo.</p><button class="btn small doc-open" data-doc="${d}">Abrir tema</button></section>`).join('')}</div>`;
  }
  function historyPage(){
    const hs=history();
    return `${pageHeader('Historial de actividades','Consultas registradas localmente',`<button class="btn" id="clearHistory">Limpiar historial</button>`)}<section class="card"><div class="table-wrap">${hs.length?`<table class="table"><thead><tr><th>Herramienta</th><th>Tipo</th><th>Fecha</th><th>Estado</th><th>Resultado</th></tr></thead><tbody>${hs.map(h=>`<tr><td>${escapeHtml(h.tool)}</td><td>${escapeHtml(h.type)}</td><td>${escapeHtml(h.date)}</td><td>${escapeHtml(h.status)}</td><td>${escapeHtml(h.result)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">No existen actividades registradas.</div>'}</div></section>`;
  }
  function settings(){
    return `${pageHeader('Configuración','Preferencias locales y conexión opcional al backend')}<section class="card" style="max-width:680px"><h3>Entorno</h3><div class="form-grid"><div><label>Tema</label><select id="themeSetting"><option value="dark">Oscuro</option><option value="light">Claro</option></select></div><div><label>Almacenamiento</label><input value="LocalStorage (datos de demostración)" disabled></div><div><label>URL del API</label><input id="apiBaseUrl" value="${escapeHtml(window.CyberLabAPI?.baseUrl() || 'http://127.0.0.1:8000')}"></div><div><label>Estado del backend</label><input id="apiHealthStatus" value="No comprobado" disabled></div><div class="full" style="display:flex;gap:8px"><button class="btn" type="button" id="saveApiUrl">Guardar URL</button><button class="btn" type="button" id="checkApiHealth">Comprobar API</button></div><div class="full"><p class="muted" style="font-size:12px">Los datos locales siguen activos. El frontend no sustituye automáticamente localStorage por el API; consulte la documentación para una migración progresiva. No introduzca claves API ni datos sensibles innecesarios.</p></div></div></section>`;
  }

  function render(){
    const section=(location.hash.slice(1)||'dashboard').toLowerCase();
    const key=sections[section]?section:'dashboard';
    const renderers={dashboard,riskManagement,riskMatrix,treatmentPlan,laboratory,documentation,historyPage,settings,osint};
    const app=document.getElementById('app');
    if(key==='risk-management')app.innerHTML=riskManagement();
    else if(key==='risk-matrix')app.innerHTML=riskMatrix();
    else if(key==='treatment-plan')app.innerHTML=treatmentPlan();
    else if(key==='laboratory')app.innerHTML=laboratory();
    else if(key==='documentation')app.innerHTML=documentation();
    else if(key==='history')app.innerHTML=historyPage();
    else if(key==='settings')app.innerHTML=settings();
    else if(key==='osint')app.innerHTML=osint();
    else if(['email-analysis','username-analysis','domain-analysis','ip-analysis','threat-analysis'].includes(key))app.innerHTML=analysisPage(key);
    else app.innerHTML=dashboard();
    document.getElementById('breadcrumb').textContent=sections[key];
    document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('active',a.dataset.section===key));
    bindSection(key); window.scrollTo(0,0);
  }

  function bindSection(key){
    document.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>toast(`${b.dataset.info}: integración no disponible actualmente.`));
    if(key==='risk-management'){
      riskTable();
      const residualForm=document.getElementById('riskForm');
      const updateResidual=()=>{const p=Number(residualForm.elements.residualProbability.value)||0;const i=Number(residualForm.elements.residualImpact.value)||0;residualForm.elements.residual.value=p*i||''};
      residualForm.elements.residualProbability.oninput=updateResidual;
      residualForm.elements.residualImpact.oninput=updateResidual;
      updateResidual();
      document.getElementById('newRisk').onclick=()=>{document.getElementById('riskFormCard').hidden=false;residualForm.reset();residualForm.elements.id.value='';document.getElementById('riskFormTitle').textContent='Nuevo riesgo';updateResidual()};
      document.getElementById('cancelRisk').onclick=()=>document.getElementById('riskFormCard').hidden=true;
      residualForm.onsubmit=e=>{
        e.preventDefault();if(!e.target.reportValidity())return;const d=Object.fromEntries(new FormData(e.target));d.id=d.id||`risk-${Date.now()}`;d.probability=Number(d.probability);d.impact=Number(d.impact);d.residualProbability=Number(d.residualProbability);d.residualImpact=Number(d.residualImpact);d.residual=d.residualProbability*d.residualImpact;
        const rs=risks(),idx=rs.findIndex(r=>String(r.id)===String(d.id));idx>=0?rs[idx]=d:rs.push(d);
        if(!storage.write('cyberlab.risks',rs)){toast('No se pudo guardar; el navegador bloqueó localStorage.',true);return}
        addHistory('Gestión de riesgos','Registro de riesgo','Guardado',d.code);riskTable();e.target.reset();document.getElementById('riskFormCard').hidden=true;toast('Riesgo guardado.');
      };
      document.getElementById('riskTable').onclick=e=>{
        const edit=e.target.dataset.editRisk, del=e.target.dataset.deleteRisk;
        if(edit){const r=risks().find(x=>String(x.id)===edit);if(!r)return;Object.entries(r).forEach(([k,v])=>{if(residualForm.elements[k])residualForm.elements[k].value=v});updateResidual();document.getElementById('riskFormTitle').textContent='Editar riesgo';document.getElementById('riskFormCard').hidden=false}
        if(del){if(!storage.write('cyberlab.risks',risks().filter(r=>String(r.id)!==del))){toast('No se pudo eliminar.',true);return}riskTable();toast('Riesgo eliminado')}
      };
    }
    if(key==='treatment-plan'){
      const renderTable=()=>{
        const status=document.getElementById('treatmentStatusFilter').value,risk=document.getElementById('treatmentRiskFilter').value;
        const filtered=treatments().filter(t=>(!status||t.status===status)&&(!risk||t.riskId===risk)),rs=risks();
        document.getElementById('treatmentTable').innerHTML=filtered.length?`<table class="table"><thead><tr><th>Riesgo</th><th>Acción</th><th>Responsable</th><th>Límite</th><th>Estado</th><th></th></tr></thead><tbody>${filtered.map(t=>{const related=rs.find(r=>String(r.id)===String(t.riskId));return `<tr><td>${escapeHtml(related?`${related.code} — ${related.name}`:(t.risk||'Sin relación'))}</td><td>${escapeHtml(t.action)}</td><td>${escapeHtml(t.owner)}</td><td>${escapeHtml(t.due)}</td><td>${escapeHtml(t.status)}</td><td><button class="btn small" data-edit-treatment="${escapeHtml(t.id)}">Editar</button> <button class="btn small danger" data-delete-treatment="${escapeHtml(t.id)}">Eliminar</button></td></tr>`}).join('')}</tbody></table>`:'<div class="empty">No hay acciones que coincidan con los filtros.</div>';
      };
      renderTable();document.getElementById('treatmentStatusFilter').onchange=renderTable;document.getElementById('treatmentRiskFilter').onchange=renderTable;
      document.getElementById('newTreatment').onclick=()=>{const form=document.getElementById('treatmentForm');form.reset();form.elements.id.value='';document.getElementById('treatmentFormTitle').textContent='Nueva acción';document.getElementById('treatmentFormCard').hidden=false};
      document.getElementById('cancelTreatment').onclick=()=>document.getElementById('treatmentFormCard').hidden=true;
      document.getElementById('treatmentForm').onsubmit=e=>{
        e.preventDefault();if(!e.target.reportValidity())return;const d=Object.fromEntries(new FormData(e.target));d.id=d.id||`treatment-${Date.now()}`;const related=risks().find(r=>String(r.id)===String(d.riskId));
        if(!related){toast('Seleccione un riesgo registrado.',true);return}d.risk=`${related.code} — ${related.name}`;if(d.due&&d.start&&d.due<d.start){toast('La fecha límite no puede ser anterior al inicio.',true);return}
        const ts=treatments(),idx=ts.findIndex(t=>t.id===d.id);idx>=0?ts[idx]=d:ts.push(d);if(!storage.write('cyberlab.treatments',ts)){toast('No se pudo guardar el tratamiento.',true);return}addHistory('Plan de tratamiento','Nueva acción','Guardado','Acción registrada');render();toast('Acción registrada.');
      };
      document.getElementById('treatmentTable').onclick=e=>{
        const edit=e.target.dataset.editTreatment,del=e.target.dataset.deleteTreatment;
        if(edit){const t=treatments().find(x=>String(x.id)===edit);if(!t)return;const form=document.getElementById('treatmentForm');Object.entries(t).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v});document.getElementById('treatmentFormTitle').textContent='Editar acción';document.getElementById('treatmentFormCard').hidden=false}
        if(del){if(!storage.write('cyberlab.treatments',treatments().filter(t=>String(t.id)!==del))){toast('No se pudo eliminar.',true);return}render();toast('Acción eliminada')}
      };
    }
    if(['email-analysis','username-analysis','domain-analysis','ip-analysis','threat-analysis'].includes(key)){
      document.getElementById('analysisForm').onsubmit=e=>{
        e.preventDefault();const fd=new FormData(e.target),query=String(fd.get('query')).trim(),out=document.getElementById('analysisResult');
        let valid=true,result='';
        if(key==='email-analysis')valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(query),result=valid?'Formato válido. Integración con proveedores pendientes.':'El formato del correo no es válido.';
        if(key==='domain-analysis')valid=/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(query),result=valid?'Dominio válido. DNS, WHOIS y crt.sh requieren integración futura.':'Dominio no válido.';
        if(key==='ip-analysis')valid=isIp(query),result=valid?'Dirección IP válida. Fuentes de reputación pendientes.':'Dirección IP no válida.';
        if(key==='username-analysis')valid=/^[a-zA-Z0-9_.-]{3,30}$/.test(query),result=valid?'Nombre de usuario válido. La búsqueda con Sherlock está pendiente.':'Nombre de usuario no válido.';
        if(key==='threat-analysis')valid=query.length>=2,result=valid?'Indicador registrado localmente. No se ha realizado consulta externa.':'Introduzca un indicador válido.';
        out.innerHTML=`<strong>${valid?'Validación satisfactoria':'Validación no satisfactoria'}</strong><br>${result}<br><small>Consulta: ${escapeHtml(query)} · ${now()}</small>`;
        addHistory(sections[key],key,'Local',valid?'Validación completada':'Validación fallida');toast(valid?'Análisis registrado.':'Revise el valor introducido.',!valid);
      };
    }
    if(key==='laboratory')document.querySelectorAll('.lab-start').forEach(b=>b.onclick=()=>toast(`Práctica iniciada: ${b.dataset.lab}`));
    if(key==='documentation')document.querySelectorAll('.doc-open').forEach(b=>b.onclick=()=>toast(`Tema disponible próximamente: ${b.dataset.doc}`));
    if(key==='history')document.getElementById('clearHistory').onclick=()=>{storage.write('cyberlab.history',[]);render();toast('Historial limpiado.')};
    if(key==='settings'){
      const s=document.getElementById('themeSetting');s.value=document.body.classList.contains('light')?'light':'dark';s.onchange=()=>{document.body.classList.toggle('light',s.value==='light');storage.write('cyberlab.theme',s.value)};
      document.getElementById('saveApiUrl').onclick=()=>{window.CyberLabAPI?.setBaseUrl(document.getElementById('apiBaseUrl').value);toast('URL del API guardada.')};
      document.getElementById('checkApiHealth').onclick=async()=>{
        const status=document.getElementById('apiHealthStatus');status.value='Comprobando...';
        try{const result=await window.CyberLabAPI.health();status.value=`${result.status} — ${result.service}`}catch(error){status.value='No disponible';toast(error.message,true)}
      };
    }
  }
  function isIp(value){
    if(/^\d{1,3}(?:\.\d{1,3}){3}$/.test(value))return value.split('.').every(p=>Number(p)<=255);
    return /^[0-9a-f:]+$/i.test(value)&&value.includes(':')&&(()=>{try{const hex=value.split(':');if(hex.length<3||hex.length>8)return false;return hex.every(p=>!p||/^[0-9a-f]{1,4}$/i.test(p))}catch{return false}})();
  }
  function renderNavCounts(){}
  function init(){
    if(storage.read('cyberlab.theme','dark')==='light')document.body.classList.add('light');
    window.addEventListener('hashchange',render);
    document.querySelectorAll('.nav a').forEach(a=>a.onclick=()=>{document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebarOverlay').classList.remove('open')});
    document.getElementById('menuButton').onclick=()=>{document.getElementById('sidebar').classList.toggle('open');document.getElementById('sidebarOverlay').classList.toggle('open')};
    document.getElementById('sidebarOverlay').onclick=()=>{document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebarOverlay').classList.remove('open')};
    document.getElementById('themeButton').onclick=()=>{document.body.classList.toggle('light');storage.write('cyberlab.theme',document.body.classList.contains('light')?'light':'dark')};
    render();
  }
  return {init};
})();
document.addEventListener('DOMContentLoaded',CyberLab.init);
