import { applyDeliveryReview, isValidWeight, redeemReward, validateDeliveryInput, pointsFor as calculatePoints } from './core.mjs';

const STORAGE_KEY = 'ecopunto-demo-v1';

const MATERIALS = {
  plastico: { label: 'Plástico', rate: 10, unit: 'kg' },
  vidrio: { label: 'Vidrio', rate: 8, unit: 'kg' },
  papel: { label: 'Papel y cartón', rate: 6, unit: 'kg' },
  metal: { label: 'Metal', rate: 14, unit: 'kg' },
};

const ROLE_LABELS = { citizen: 'Ciudadano', operator: 'Operador', admin: 'Administrador' };
const ROLE_ICONS = { citizen: 'C', operator: 'O', admin: 'A' };
const NAV_ITEMS = {
  citizen: [
    ['overview', '▦', 'Resumen'],
    ['new-delivery', '+', 'Registrar entrega'],
    ['history', '↺', 'Historial'],
    ['rewards', '◇', 'Recompensas'],
    ['help', '?', 'Ayuda y arquitectura'],
  ],
  operator: [
    ['operator', '⌁', 'Bandeja de validación'],
    ['history', '↺', 'Historial de entregas'],
    ['help', '?', 'Ayuda y arquitectura'],
  ],
  admin: [
    ['admin', '▥', 'Panel administrativo'],
    ['history', '↺', 'Todas las entregas'],
    ['rewards', '◇', 'Catálogo'],
    ['help', '?', 'Ayuda y arquitectura'],
  ],
};

const initialData = {
  session: null,
  users: [
    { id: 'u-carlos', name: 'Carlos Yañez', email: 'carlos@ecopunto.demo', role: 'citizen', points: 120 },
    { id: 'u-millaray', name: 'Millaray Carrasco', email: 'millaray@ecopunto.demo', role: 'citizen', points: 76 },
    { id: 'u-operador', name: 'Felipe Humar', email: 'operador@ecopunto.demo', role: 'operator', points: 0 },
    { id: 'u-admin', name: 'Ana Torres', email: 'admin@ecopunto.demo', role: 'admin', points: 0 },
  ],
  centers: [
    { id: 'center-renca', name: 'Centro Renca', address: 'Av. Brasil 3900 · Renca', code: 'RENCA-01' },
    { id: 'center-norte', name: 'Punto Limpio Norte', address: 'Av. Domingo Santa María 2100', code: 'NORTE-02' },
    { id: 'center-plaza', name: 'Centro Plaza', address: 'Plaza de Armas · Santiago', code: 'PLAZA-03' },
  ],
  rewards: [
    { id: 'r-seed', name: 'Kit de semillas nativas', description: 'Tres sobres para iniciar un jardín de polinizadores.', cost: 90, icon: '01' },
    { id: 'r-bottle', name: 'Botella reutilizable', description: 'Botella de acero para reducir plásticos de un solo uso.', cost: 180, icon: '02' },
    { id: 'r-workshop', name: 'Taller de compostaje', description: 'Cupo para un taller comunitario de compostaje doméstico.', cost: 250, icon: '03' },
    { id: 'r-bag', name: 'Bolsa de tela', description: 'Bolsa resistente para tus compras cotidianas.', cost: 60, icon: '04' },
  ],
  deliveries: [
    { id: 'EP-0001', userId: 'u-carlos', centerId: 'center-renca', material: 'plastico', preliminaryWeight: 2.2, validatedWeight: 2, status: 'approved', points: 20, observation: 'Material limpio y separado.', createdAt: '2026-10-28T10:15:00', validatedAt: '2026-10-28T10:26:00' },
    { id: 'EP-0002', userId: 'u-carlos', centerId: 'center-norte', material: 'vidrio', preliminaryWeight: 3, validatedWeight: null, status: 'pending', points: 0, observation: '', createdAt: '2026-11-01T11:40:00', validatedAt: null },
    { id: 'EP-0003', userId: 'u-millaray', centerId: 'center-plaza', material: 'metal', preliminaryWeight: 1.5, validatedWeight: 1.4, status: 'approved', points: 19.6, observation: 'Peso validado en balanza.', createdAt: '2026-10-30T15:20:00', validatedAt: '2026-10-30T15:31:00' },
    { id: 'EP-0004', userId: 'u-millaray', centerId: 'center-renca', material: 'papel', preliminaryWeight: 0.5, validatedWeight: 0.4, status: 'rejected', points: 0, observation: 'Material contaminado con residuos orgánicos.', createdAt: '2026-10-31T09:12:00', validatedAt: '2026-10-31T09:18:00' },
  ],
  auditLog: [],
  lastId: 4,
};

let state = loadState();
let activeView = state.session ? defaultView(state.session.role) : 'login';

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return clone(initialData);
    const parsed = JSON.parse(saved);
    const merged = { ...clone(initialData), ...parsed };
    merged.users = Array.isArray(parsed.users) ? parsed.users : clone(initialData.users);
    merged.centers = Array.isArray(parsed.centers) ? parsed.centers : clone(initialData.centers);
    merged.rewards = Array.isArray(parsed.rewards) ? parsed.rewards : clone(initialData.rewards);
    merged.deliveries = Array.isArray(parsed.deliveries) ? parsed.deliveries : clone(initialData.deliveries);
    merged.auditLog = Array.isArray(parsed.auditLog) ? parsed.auditLog : [];
    return merged;
  } catch { return clone(initialData); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function resetData() {
  state = clone(initialData);
  activeView = 'login';
  saveState();
  render();
  toast('Datos de demostración restablecidos.', 'success');
}
function currentUser() { return state.users.find((user) => user.id === state.session?.userId); }
function defaultView(role) { return role === 'citizen' ? 'overview' : role === 'operator' ? 'operator' : 'admin'; }
function getCenter(id) { return state.centers.find((center) => center.id === id) || { name: 'Centro no disponible', address: '' }; }
function getUser(id) { return state.users.find((user) => user.id === id) || { name: 'Usuario desconocido', email: '' }; }
function formatDate(iso) { return new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso)); }
function formatNumber(value) { return new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 }).format(value); }
function initials(name) { return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase(); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char])); }
function pointsFor(material, weight) { return calculatePoints(material, weight); }
function addAudit(action, details) {
  state.auditLog.unshift({ id: `AU-${String(state.auditLog.length + 1).padStart(5, '0')}`, action, details, actor: currentUser()?.name || 'Sistema', timestamp: new Date().toISOString() });
  state.auditLog = state.auditLog.slice(0, 200);
}
function getUserDeliveries(userId = currentUser()?.id) { return state.deliveries.filter((delivery) => delivery.userId === userId); }
function statusLabel(status) { return { pending: 'Pendiente', approved: 'Aprobada', rejected: 'Rechazada' }[status] || status; }
function statusClass(status) { return `status-${status}`; }
function dateTime(iso) { return new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)); }

function render() {
  const app = document.querySelector('#app');
  if (!state.session) {
    app.innerHTML = renderLogin();
    bindLogin();
    return;
  }
  const user = currentUser();
  const validViews = NAV_ITEMS[user.role].map(([id]) => id);
  if (!validViews.includes(activeView)) activeView = defaultView(user.role);
  app.innerHTML = renderShell(user);
  bindShell();
  renderView();
}

function renderLogin() {
  return `<main class="login-screen">
    <section class="login-visual">
      <div class="brand-lockup"><span class="brand-mark">↗</span><span class="brand-name">EcoPunto</span></div>
      <div class="eyebrow" style="margin-top: 18vh">Prototipo académico · TI3043</div>
      <h1>Reciclar también es dejar huella.</h1>
      <p>Una experiencia demostrable para registrar entregas, validar materiales y transformar cada kilo en una señal de impacto.</p>
      <div class="login-grid-label">TRAZABILIDAD / RECICLAJE / 2026</div>
    </section>
    <section class="login-panel">
      <form class="login-card" id="login-form">
        <div class="eyebrow">Acceso de demostración</div>
        <h2>Ingresa al sistema</h2>
        <p>Elige un rol para recorrer el flujo según el actor del sistema. No se usan credenciales reales.</p>
        <div class="field">
          <label for="role">Rol a simular</label>
          <select id="role" required>
            <option value="citizen">Ciudadano · Carlos Yañez</option>
            <option value="operator">Operador · Felipe Humar</option>
            <option value="admin">Administrador · Ana Torres</option>
          </select>
        </div>
        <div class="demo-note"><span>◆</span><div><strong>Modo académico.</strong><br />Los datos se guardan solo en este navegador para poder repetir la demostración.</div></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Entrar al prototipo <span>→</span></button>
      </form>
    </section>
  </main>`;
}

function bindLogin() {
  document.querySelector('#login-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const role = document.querySelector('#role').value;
    const user = state.users.find((item) => item.role === role);
    state.session = { userId: user.id, startedAt: new Date().toISOString() };
    activeView = defaultView(role);
    saveState();
    render();
    toast(`Sesión de ${ROLE_LABELS[role].toLowerCase()} iniciada.`, 'success');
  });
}

function renderShell(user) {
  const nav = NAV_ITEMS[user.role].map(([id, icon, label]) => `<button class="${activeView === id ? 'active' : ''}" data-view="${id}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`).join('');
  return `<a class="skip-link" href="#main-content">Saltar al contenido</a><div class="shell">
    <aside class="sidebar" id="sidebar">
      <div class="brand-lockup"><span class="brand-mark">↗</span><span class="brand-name">EcoPunto</span></div>
      <div class="role-chip"><small>Sesión activa</small><strong>${escapeHtml(user.name)}</strong><div style="color:var(--lime);font-size:.75rem;margin-top:4px">${ROLE_LABELS[user.role]}</div></div>
      <div class="nav-section-label">Módulos</div>
      <nav class="nav" aria-label="Navegación principal">${nav}</nav>
      <div class="sidebar-footer"><div><strong>Prototipo 0.1</strong><br />Persistencia local · sin backend</div><button class="reset-btn" id="switch-role">⇄ Cambiar rol de demostración</button><button class="reset-btn" id="reset-data">↻ Restablecer datos demo</button></div>
    </aside>
    <div class="main">
      <header class="topbar"><button class="mobile-menu" id="mobile-menu" aria-label="Abrir menú">☰</button><div class="topbar-context"><p>ECOPUNTO / ${ROLE_LABELS[user.role].toUpperCase()} / VISTA ${activeView.toUpperCase()}</p></div><div class="topbar-right"><span class="demo-badge"><span class="status-dot"></span> Datos simulados</span><span class="avatar" title="${escapeHtml(user.name)}">${initials(user.name)}</span></div></header>
      <main class="content" id="main-content"></main>
    </div>
  </div>`;
}

function bindShell() {
  document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => { activeView = button.dataset.view; closeMobileMenu(); render(); }));
  document.querySelector('#switch-role').addEventListener('click', () => { state.session = null; activeView = 'login'; saveState(); render(); toast('Selecciona otro rol para continuar la demostración.', 'success'); });
  document.querySelector('#reset-data').addEventListener('click', () => openModal('Restablecer demostración', 'Se eliminarán los cambios locales y volverán los datos iniciales del prototipo. Esta acción no afecta información real.', 'Restablecer', resetData));
  document.querySelector('#mobile-menu').addEventListener('click', () => document.querySelector('#sidebar').classList.toggle('open'));
}
function closeMobileMenu() { document.querySelector('#sidebar')?.classList.remove('open'); }
function setView(view) { activeView = view; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

function renderView() {
  const root = document.querySelector('#main-content');
  const views = { overview: renderOverview, 'new-delivery': renderNewDelivery, history: renderHistory, rewards: renderRewards, operator: renderOperator, admin: renderAdmin, help: renderHelp };
  root.innerHTML = (views[activeView] || renderOverview)();
  bindView();
}

function pageHeading(kicker, title, description, actions = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${description}</p></div>${actions ? `<div class="heading-actions">${actions}</div>` : ''}</div>`;
}

function renderOverview() {
  const user = currentUser();
  const deliveries = getUserDeliveries();
  const approvedPoints = deliveries.filter((item) => item.status === 'approved').reduce((sum, item) => sum + item.points, 0);
  const pending = deliveries.filter((item) => item.status === 'pending').length;
  const recent = deliveries.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);
  return `${pageHeading('Resumen ciudadano', `Hola, ${escapeHtml(user.name.split(' ')[0])}.`, 'Tu actividad de reciclaje, ordenada y visible en un solo lugar.', '<button class="btn btn-primary" data-view="new-delivery">+ Registrar entrega</button>')}
    <section class="hero-panel"><div><div class="eyebrow">Panel de impacto · actualizado ahora</div><h2>Cada entrega aprobada se convierte en trazabilidad.</h2><p>Registra tu material en el centro, deja que el operador valide el peso y sigue el estado hasta recibir tus eco-puntos.</p><div style="margin-top:22px"><button class="btn" style="background:var(--lime);color:var(--ink)" data-view="history">Ver mi historial →</button></div></div><div class="hero-side"><div class="signal-ring"><span>${formatNumber(user.points)}<br />ECO-PUNTOS</span></div></div></section>
    <section class="grid grid-4 section-gap"><div class="card metric highlight"><div class="metric-label">Saldo disponible</div><div class="metric-value">${formatNumber(user.points)}</div><div class="metric-foot">eco-puntos acreditados</div></div><div class="card metric"><div class="metric-label">Entregas registradas</div><div class="metric-value">${deliveries.length}</div><div class="metric-foot">en tu historial</div></div><div class="card metric"><div class="metric-label">Pendientes</div><div class="metric-value">${pending}</div><div class="metric-foot">esperando validación</div></div><div class="card metric"><div class="metric-label">Impacto acumulado</div><div class="metric-value">${formatNumber(deliveries.filter((d) => d.status === 'approved').reduce((sum, d) => sum + Number(d.validatedWeight || 0), 0))}<span style="font-size:1rem"> kg</span></div><div class="metric-foot">material validado</div></div></section>
    <section class="card section-gap"><div class="card-header"><div><h2>Actividad reciente</h2><p>El estado se actualiza después de la validación del operador.</p></div><button class="btn btn-secondary btn-small" data-view="history">Ver todo</button></div>${renderDeliveryTable(recent, { citizen: true })}</section>
    <section class="grid grid-2 section-gap"><div class="card"><div class="card-header"><div><h2>Próximo hito</h2><p>Tu saldo está cerca de una recompensa.</p></div><span class="card-kicker">meta / 180</span></div><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:9px"><strong>Botella reutilizable</strong><span class="mono">${formatNumber(user.points)} / 180</span></div><div class="progress"><span style="width:${Math.min(100, user.points / 180 * 100)}%"></span></div><p class="muted" style="margin:12px 0 0;font-size:.78rem">${Math.max(0, 180 - user.points)} puntos restantes para desbloquearla.</p></div><div class="card"><div class="card-header"><div><h2>Regla de acreditación</h2><p>Transparencia en el cálculo.</p></div><span class="card-kicker">RF05</span></div><div class="code-note"><strong>Material aprobado × peso validado</strong><br />Plástico 10 · Vidrio 8 · Papel 6 · Metal 14 eco-puntos por kg.</div></div></section>`;
}

function renderNewDelivery() {
  const user = currentUser();
  return `${pageHeading('Nueva trazabilidad', 'Registra una entrega.', 'Completa los datos preliminares. El operador confirmará el peso y el estado en el centro.', '<button class="btn btn-secondary" data-view="history">Ver historial</button>')}
    <div class="grid grid-2"><section class="card"><div class="card-header"><div><h2>Datos de recepción</h2><p>Campos obligatorios marcados para la demostración.</p></div><span class="card-kicker">RF02 / RF03</span></div><form id="delivery-form"><div class="form-grid"><div class="field full"><label for="center">Centro de reciclaje *</label><select id="center" required><option value="">Selecciona un centro</option>${state.centers.map((center) => `<option value="${center.id}">${escapeHtml(center.name)} · ${escapeHtml(center.address)}</option>`).join('')}</select><span class="field-hint">También puedes identificarlo con el código QR del centro.</span></div><div class="field full"><button type="button" class="btn btn-secondary btn-small" id="qr-demo">▣ Simular lectura QR · Centro Renca</button><span class="field-hint" id="qr-status">QR disponible como apoyo; la selección manual sigue activa.</span></div><div class="field"><label for="material">Material *</label><select id="material" required><option value="">Selecciona material</option>${Object.entries(MATERIALS).map(([id, material]) => `<option value="${id}">${material.label} · ${material.rate} pts/kg</option>`).join('')}</select></div><div class="field"><label for="weight">Peso preliminar (kg) *</label><input id="weight" type="number" min="0.1" max="100" step="0.1" placeholder="Ej. 2,5" required /><span class="field-hint">El operador podrá corregirlo al validar.</span></div><div class="field full"><label for="note">Nota para el operador (opcional)</label><textarea id="note" maxlength="240" placeholder="Ej. Material separado y limpio."></textarea></div></div><div class="form-actions"><button class="btn btn-secondary" type="button" data-view="overview">Cancelar</button><button class="btn btn-primary" type="submit">Enviar a validación →</button></div></form></section><section class="card"><div class="card-header"><div><h2>Cómo funciona</h2><p>Flujo crítico que se demostrará en la presentación.</p></div><span class="card-kicker">flujo / 01</span></div><ul class="feature-list"><li><div><strong>Registras</strong><br /><span class="muted">La entrega queda asociada a tu cuenta y a un centro.</span></div></li><li><div><strong>Se valida</strong><br /><span class="muted">El operador revisa el material y registra el peso real.</span></div></li><li><div><strong>Se acredita</strong><br /><span class="muted">Solo una entrega aprobada genera eco-puntos.</span></div></li><li><div><strong>Se consulta</strong><br /><span class="muted">Puedes ver estado, observación y puntos desde tu historial.</span></div></li></ul><div class="code-note" style="margin-top:22px"><strong>Aviso académico:</strong> esta versión usa datos de demostración en el navegador; no hay autenticación ni base de datos productiva.</div></section></div>`;
}

function renderHistory() {
  const isAdmin = currentUser().role === 'admin';
  const deliveries = isAdmin ? state.deliveries : currentUser().role === 'operator' ? state.deliveries : getUserDeliveries();
  return `${pageHeading(isAdmin ? 'Control operacional' : 'Trazabilidad', isAdmin ? 'Todas las entregas.' : 'Tu historial.', isAdmin ? 'Consulta el estado general del flujo de recepción.' : 'Cada registro conserva fecha, centro, material, estado y puntos.', isAdmin ? '<button class="btn btn-secondary" data-view="admin">Volver al panel</button>' : '<button class="btn btn-primary" data-view="new-delivery">+ Registrar entrega</button>')}<section class="card"><div class="card-header"><div><h2>${deliveries.length} registros en la vista</h2><p>Ordenados desde el más reciente.</p></div><span class="card-kicker">RNF04 · trazabilidad</span></div>${renderDeliveryTable(deliveries.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), { citizen: !isAdmin && currentUser().role !== 'operator', showUser: isAdmin })}</section>`;
}

function renderDeliveryTable(deliveries, options = {}) {
  if (!deliveries.length) return '<div class="empty-state"><div class="empty-icon">∅</div><strong>No hay registros todavía.</strong><br />Cuando registres una entrega aparecerá aquí.</div>';
  return `<div class="table-wrap"><table><thead><tr><th>ID / Fecha</th>${options.showUser ? '<th>Ciudadano</th>' : ''}<th>Centro</th><th>Material</th><th>Peso validado</th><th>Estado</th><th>Puntos</th>${currentUser()?.role === 'operator' ? '<th>Acción</th>' : ''}</tr></thead><tbody>${deliveries.map((delivery) => { const material = MATERIALS[delivery.material]; const center = getCenter(delivery.centerId); return `<tr><td><strong class="mono">${delivery.id}</strong><br /><span class="muted">${dateTime(delivery.createdAt)}</span></td>${options.showUser ? `<td>${escapeHtml(getUser(delivery.userId).name)}</td>` : ''}<td><strong>${escapeHtml(center.name)}</strong><br /><span class="muted">${escapeHtml(center.address)}</span></td><td>${material.label}</td><td>${delivery.validatedWeight ? `${formatNumber(delivery.validatedWeight)} kg` : `<span class="muted">${formatNumber(delivery.preliminaryWeight)} kg prelim.</span>`}</td><td><span class="status ${statusClass(delivery.status)}">${statusLabel(delivery.status)}</span>${delivery.observation ? `<div class="muted" style="font-size:.7rem;margin-top:5px;max-width:190px">${escapeHtml(delivery.observation)}</div>` : ''}</td><td><strong class="mono">${delivery.points ? `+${formatNumber(delivery.points)}` : '—'}</strong></td>${currentUser()?.role === 'operator' ? `<td>${delivery.status === 'pending' ? `<button class="btn btn-primary btn-small" data-review="${delivery.id}">Revisar</button>` : '<span class="muted">Cerrada</span>'}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>`;
}

function renderRewards() {
  const user = currentUser();
  return `${pageHeading('Catálogo de impacto', 'Recompensas.', 'Canjes demostrativos para explicar cómo se usa el saldo ciudadano.', '<button class="btn btn-secondary" data-view="overview">Volver al resumen</button>')}<section class="card"><div class="card-header"><div><h2>Tu saldo: <span style="color:var(--ink-soft)">${formatNumber(user.points)} eco-puntos</span></h2><p>La disponibilidad se calcula localmente; el canje real requeriría persistencia y autorización en backend.</p></div><span class="card-kicker">RF07 / RF08</span></div><div class="reward-grid">${state.rewards.map((reward) => { const canRedeem = user.points >= reward.cost; return `<article class="reward-card ${canRedeem ? '' : 'disabled'}"><div class="reward-icon">${reward.icon}</div><h3>${escapeHtml(reward.name)}</h3><p>${escapeHtml(reward.description)}</p><div class="reward-cost"><span>${formatNumber(reward.cost)} pts</span>${canRedeem ? `<button class="btn btn-primary btn-small" data-redeem="${reward.id}">Canjear</button>` : '<span class="muted">Saldo insuficiente</span>'}</div></article>`; }).join('')}</div></section><section class="card section-gap"><div class="card-header"><div><h2>Regla visible</h2><p>Una recompensa no puede descontar puntos sin confirmación explícita.</p></div><span class="card-kicker">control / UX</span></div><div class="code-note">En la versión académica, el canje es demostrativo y descuenta el costo solo después de confirmar. En producción debería incorporar una transacción segura, control de concurrencia y registro auditable.</div></section>`;
}

function renderOperator() {
  const pending = state.deliveries.filter((delivery) => delivery.status === 'pending');
  return `${pageHeading('Operación en centro', 'Bandeja de validación.', 'Confirma el peso real y decide si una entrega se acredita o se rechaza.', '<button class="btn btn-secondary" data-view="history">Ver historial completo</button>')}<section class="grid grid-3"><div class="card metric highlight"><div class="metric-label">Pendientes de revisar</div><div class="metric-value">${pending.length}</div><div class="metric-foot">requieren una decisión</div></div><div class="card metric"><div class="metric-label">Aprobadas hoy</div><div class="metric-value">${state.deliveries.filter((d) => d.status === 'approved').length}</div><div class="metric-foot">entregas acreditadas</div></div><div class="card metric"><div class="metric-label">Regla activa</div><div class="metric-value" style="font-size:1.65rem">PESO REAL</div><div class="metric-foot">base de cálculo de puntos</div></div></section><section class="card section-gap"><div class="card-header"><div><h2>Cola de revisión</h2><p>El operador debe validar antes de asignar puntos.</p></div><span class="card-kicker">flujo crítico · RF04 / RF05</span></div>${pending.length ? `<div class="table-wrap"><table><thead><tr><th>ID / Ciudadano</th><th>Centro</th><th>Material</th><th>Peso preliminar</th><th>Acción</th></tr></thead><tbody>${pending.map((delivery) => `<tr><td><strong class="mono">${delivery.id}</strong><br /><span class="muted">${escapeHtml(getUser(delivery.userId).name)} · ${dateTime(delivery.createdAt)}</span></td><td>${escapeHtml(getCenter(delivery.centerId).name)}</td><td>${MATERIALS[delivery.material].label}</td><td>${formatNumber(delivery.preliminaryWeight)} kg</td><td><button class="btn btn-primary btn-small" data-review="${delivery.id}">Abrir revisión →</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty-state"><div class="empty-icon">✓</div><strong>La bandeja está al día.</strong><br />No hay entregas pendientes de validación.</div>'}</section>`;
}

function renderAdmin() {
  const approved = state.deliveries.filter((d) => d.status === 'approved');
  const totalWeight = approved.reduce((sum, d) => sum + Number(d.validatedWeight || 0), 0);
  const totalPoints = approved.reduce((sum, d) => sum + Number(d.points || 0), 0);
  const byMaterial = Object.entries(MATERIALS).map(([key, material]) => ({ label: material.label, weight: approved.filter((d) => d.material === key).reduce((sum, d) => sum + Number(d.validatedWeight || 0), 0) })).sort((a, b) => b.weight - a.weight);
  return `${pageHeading('Visión de sistema', 'Panel administrativo.', 'Indicadores básicos para comprender el comportamiento del prototipo.', '<button class="btn btn-secondary" data-view="help">Ver arquitectura</button>')}<section class="grid grid-4"><div class="card metric highlight"><div class="metric-label">Entregas totales</div><div class="metric-value">${state.deliveries.length}</div><div class="metric-foot">${state.deliveries.filter((d) => d.status === 'pending').length} pendientes</div></div><div class="card metric"><div class="metric-label">Usuarios demo</div><div class="metric-value">${state.users.length}</div><div class="metric-foot">${state.users.filter((u) => u.role === 'citizen').length} ciudadanos</div></div><div class="card metric"><div class="metric-label">Material validado</div><div class="metric-value">${formatNumber(totalWeight)}<span style="font-size:1rem"> kg</span></div><div class="metric-foot">solo aprobadas</div></div><div class="card metric"><div class="metric-label">Puntos emitidos</div><div class="metric-value">${formatNumber(totalPoints)}</div><div class="metric-foot">con regla visible</div></div></section><section class="grid grid-2 section-gap"><div class="card"><div class="card-header"><div><h2>Material por peso validado</h2><p>Resumen generado desde entregas aprobadas.</p></div><span class="card-kicker">RF10</span></div><div style="display:grid;gap:17px">${byMaterial.map((item) => `<div><div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:6px;font-size:.82rem"><strong>${item.label}</strong><span class="mono">${formatNumber(item.weight)} kg</span></div><div class="progress"><span style="width:${totalWeight ? Math.max(3, item.weight / totalWeight * 100) : 0}%"></span></div></div>`).join('')}</div></div><div class="card"><div class="card-header"><div><h2>Usuarios y roles</h2><p>Vista de control del prototipo.</p></div><span class="card-kicker">acceso / demo</span></div><div class="table-wrap"><table><thead><tr><th>Usuario</th><th>Rol</th><th>Saldo</th></tr></thead><tbody>${state.users.map((user) => `<tr><td><strong>${escapeHtml(user.name)}</strong><br /><span class="muted">${escapeHtml(user.email)}</span></td><td><span class="status ${user.role === 'citizen' ? 'status-approved' : 'status-pending'}">${ROLE_LABELS[user.role]}</span></td><td class="mono">${user.role === 'citizen' ? formatNumber(user.points) : '—'}</td></tr>`).join('')}</tbody></table></div></div></section><section class="card section-gap"><div class="card-header"><div><h2>Últimos movimientos</h2><p>Registro operativo resumido.</p></div><button class="btn btn-secondary btn-small" data-view="history">Abrir trazabilidad</button></div>${renderDeliveryTable(state.deliveries.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4), { showUser: true })}</section><section class="card section-gap"><div class="card-header"><div><h2>Bitácora local</h2><p>Últimas acciones registradas en este navegador.</p></div><span class="card-kicker">auditoría / demo</span></div>${state.auditLog.length ? `<div class="table-wrap"><table><thead><tr><th>ID</th><th>Fecha</th><th>Actor</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>${state.auditLog.slice(0, 10).map((event) => `<tr><td class="mono">${escapeHtml(event.id)}</td><td>${dateTime(event.timestamp)}</td><td>${escapeHtml(event.actor)}</td><td><strong>${escapeHtml(event.action)}</strong></td><td>${escapeHtml(event.details)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty-state"><strong>Sin movimientos auditables todavía.</strong><br />Las acciones aparecerán después del primer registro, validación o canje.</div>'}</section>`;
}

function renderHelp() {
  return `${pageHeading('Guía de presentación', 'Cómo explicar EcoPunto.', 'Esta sección acompaña la demostración y conecta el prototipo con los criterios de la evaluación.', '<button class="btn btn-primary" id="demo-flow">Ejecutar flujo sugerido →</button>')}<section class="grid grid-2"><div class="card"><div class="card-header"><div><h2>Flujo recomendado · 10 minutos</h2><p>Guion breve para recorrer el producto.</p></div><span class="card-kicker">presentación</span></div><ol class="feature-list" style="counter-reset:item"><li><div><strong>Contexto · 1 min</strong><br /><span class="muted">Problema: registros manuales, poca trazabilidad y puntos difíciles de comprobar.</span></div></li><li><div><strong>Ciudadano · 3 min</strong><br /><span class="muted">Registrar una entrega y explicar el estado PENDIENTE.</span></div></li><li><div><strong>Operador · 3 min</strong><br /><span class="muted">Revisar el peso, aprobar y mostrar la acreditación automática.</span></div></li><li><div><strong>Arquitectura · 2 min</strong><br /><span class="muted">Relacionar interfaz, API/servicios, repositorio y base de datos en nube.</span></div></li><li><div><strong>Cierre · 1 min</strong><br /><span class="muted">Seguridad, ética, OWASP y siguiente paso de producción.</span></div></li></ol></div><div class="card"><div class="card-header"><div><h2>Decisiones de seguridad</h2><p>Controles recomendados para evolucionar el prototipo.</p></div><span class="card-kicker">OWASP Mobile Top 10</span></div><ul class="feature-list"><li><div><strong>Autenticación y autorización</strong><br /><span class="muted">Sesiones seguras, roles mínimos y control de acceso por recurso.</span></div></li><li><div><strong>Validación de datos</strong><br /><span class="muted">Peso, material y estados validados en backend; nunca confiar solo en el cliente.</span></div></li><li><div><strong>Protección de datos</strong><br /><span class="muted">HTTPS, contraseñas con hash, secretos fuera del código y logs sin datos sensibles.</span></div></li><li><div><strong>Integridad de puntos</strong><br /><span class="muted">Transacciones auditables y cálculo en servidor al aprobar una entrega.</span></div></li></ul></div></section><section class="card section-gap"><div class="card-header"><div><h2>Arquitectura propuesta</h2><p>La versión actual simula el flujo en el navegador; esta es la evolución técnica documentable.</p></div><span class="card-kicker">cloud-ready</span></div><div class="architecture"><div class="architecture-step"><strong>1 · Cliente</strong><span>Web responsive / PWA para ciudadano, operador y administrador.</span></div><div class="architecture-step"><strong>2 · API</strong><span>HTTPS + controladores con autenticación y validación.</span></div><div class="architecture-step"><strong>3 · Servicios</strong><span>Entregas, puntos, recompensas, notificaciones y reportes.</span></div><div class="architecture-step"><strong>4 · Datos</strong><span>Base gestionada en nube, respaldos y auditoría.</span></div></div><div class="grid grid-3" style="margin-top:18px"><div class="code-note"><strong>SaaS</strong><br />EcoPunto se consume como servicio; los centros no instalan ni mantienen el sistema.</div><div class="code-note"><strong>IaaS</strong><br />La nube entrega cómputo, red y almacenamiento para escalar por demanda.</div><div class="code-note"><strong>Ética</strong><br />Transparencia del cálculo, privacidad y acceso equitativo a la información.</div></div></section><section class="card section-gap"><div class="card-header"><div><h2>Estado de la evidencia</h2><p>Qué demuestra esta aplicación y qué no debe presentarse como real.</p></div><span class="card-kicker">honestidad académica</span></div><div class="code-note"><strong>Demostrable:</strong> flujo funcional local, roles, validaciones, estados, cálculo y persistencia del navegador.<br /><strong>No demostrable todavía:</strong> despliegue productivo, usuarios reales, firmas, entrevistas reales, pruebas externas, base de datos remota y evidencia Scrum histórica. Esas evidencias deben adjuntarse solo si efectivamente existen.</div></section>`;
}

function bindView() {
  document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => setView(button.dataset.view)));
  const deliveryForm = document.querySelector('#delivery-form');
  if (deliveryForm) deliveryForm.addEventListener('submit', handleDeliverySubmit);
  document.querySelector('#qr-demo')?.addEventListener('click', () => { document.querySelector('#center').value = 'center-renca'; document.querySelector('#qr-status').textContent = '✓ Código RENCA-01 identificado; Centro Renca seleccionado.'; toast('Centro Renca identificado mediante QR simulado.', 'success'); });
  document.querySelectorAll('[data-review]').forEach((button) => button.addEventListener('click', () => openReviewModal(button.dataset.review)));
  document.querySelectorAll('[data-redeem]').forEach((button) => button.addEventListener('click', () => handleRedeem(button.dataset.redeem)));
  document.querySelector('#demo-flow')?.addEventListener('click', () => { setView('new-delivery'); toast('Paso 1 listo: registra una entrega y luego cambia al rol Operador.', 'success'); });
}

function handleDeliverySubmit(event) {
  event.preventDefault();
  if (currentUser()?.role !== 'citizen') { toast('Solo un ciudadano puede registrar entregas.', 'error'); return; }
  const centerId = document.querySelector('#center').value;
  const material = document.querySelector('#material').value;
  const weight = Number(document.querySelector('#weight').value);
  const note = document.querySelector('#note').value.trim();
  const validationError = validateDeliveryInput(state.centers.map((center) => center.id), { centerId, material, weight });
  if (validationError) { toast(validationError, 'error'); return; }
  state.lastId += 1;
  const delivery = { id: `EP-${String(state.lastId).padStart(4, '0')}`, userId: currentUser().id, centerId, material, preliminaryWeight: weight, validatedWeight: null, status: 'pending', points: 0, observation: note, createdAt: new Date().toISOString(), validatedAt: null };
  state.deliveries.push(delivery);
  addAudit('ENTREGA_REGISTRADA', `${delivery.id}; peso preliminar ${weight} kg`);
  saveState();
  setView('history');
  toast(`${delivery.id} quedó PENDIENTE de validación.`, 'success');
}

function openReviewModal(id) {
  const delivery = state.deliveries.find((item) => item.id === id);
  if (!delivery) return;
  const user = getUser(delivery.userId);
  document.querySelector('#modal-root').innerHTML = `<div class="modal-backdrop" role="presentation"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="review-title"><div class="eyebrow">Revisión operativa · ${delivery.id}</div><h2 id="review-title">Validar entrega</h2><p><strong>${escapeHtml(user.name)}</strong> registró ${formatNumber(delivery.preliminaryWeight)} kg de <strong>${MATERIALS[delivery.material].label}</strong> en ${escapeHtml(getCenter(delivery.centerId).name)}.</p><div class="form-grid"><div class="field"><label for="validated-weight">Peso validado (kg) *</label><input id="validated-weight" type="number" min="0.1" max="100" step="0.1" value="${delivery.preliminaryWeight}" /></div><div class="field"><label for="review-status">Decisión *</label><select id="review-status"><option value="approved">Aprobar entrega</option><option value="rejected">Rechazar entrega</option></select></div><div class="field full"><label for="review-note">Observación</label><textarea id="review-note" placeholder="Explica la decisión para dejar trazabilidad.">${escapeHtml(delivery.observation)}</textarea></div></div><div id="review-preview" class="code-note" style="margin:16px 0"></div><div class="modal-actions"><button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" id="confirm-review">Confirmar decisión</button></div></div></div>`;
  updateReviewPreview(delivery);
  document.querySelector('#validated-weight').addEventListener('input', () => updateReviewPreview(delivery));
  document.querySelector('#review-status').addEventListener('change', () => updateReviewPreview(delivery));
  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.querySelector('#confirm-review').addEventListener('click', () => applyReview(delivery.id));
  document.querySelector('.modal-backdrop').addEventListener('click', (event) => { if (event.target.classList.contains('modal-backdrop')) closeModal(); });
}
function updateReviewPreview(delivery) { const approved = document.querySelector('#review-status')?.value === 'approved'; const weight = Number(document.querySelector('#validated-weight')?.value || 0); const preview = document.querySelector('#review-preview'); if (!preview) return; preview.innerHTML = approved ? `<strong>Resultado:</strong> se acreditarán <strong>${formatNumber(pointsFor(delivery.material, weight))} eco-puntos</strong> al aprobar ${formatNumber(weight)} kg.` : '<strong>Resultado:</strong> la entrega se cerrará como rechazada y no sumará eco-puntos.'; }
function applyReview(id) {
  if (currentUser()?.role !== 'operator') { toast('Solo un operador puede validar entregas.', 'error'); return; }
  const delivery = state.deliveries.find((item) => item.id === id);
  if (!delivery) { toast('La entrega no existe.', 'error'); return; }
  const approved = document.querySelector('#review-status').value === 'approved';
  const weight = Number(document.querySelector('#validated-weight').value);
  const observation = document.querySelector('#review-note').value.trim();
  if (!isValidWeight(weight)) { toast('El peso validado debe estar entre 0.1 y 100 kg.', 'error'); return; }
  const user = state.users.find((item) => item.id === delivery.userId);
  const result = applyDeliveryReview(delivery, user, approved ? 'approved' : 'rejected', weight, observation);
  if (!result.ok) { toast(result.error, 'error'); return; }
  addAudit(approved ? 'ENTREGA_APROBADA' : 'ENTREGA_RECHAZADA', `${delivery.id}; peso ${weight} kg; ${approved ? `${result.points} puntos` : 'sin puntos'}; observación: ${delivery.observation}`);
  saveState(); closeModal(); render(); toast(`${delivery.id} fue ${approved ? 'aprobada y acreditada' : 'rechazada'}.`, approved ? 'success' : 'error');
}

function handleRedeem(id) {
  if (currentUser()?.role !== 'citizen') { toast('Solo un ciudadano puede canjear recompensas.', 'error'); return; }
  const reward = state.rewards.find((item) => item.id === id);
  const user = currentUser();
  if (!reward) { toast('La recompensa no existe.', 'error'); return; }
  openModal(`Canjear ${reward.name}`, `Se descontarán ${formatNumber(reward.cost)} eco-puntos de tu saldo. Este canje es demostrativo y se registra solo en este navegador.`, 'Confirmar canje', () => {
    const result = redeemReward(user, reward);
    if (!result.ok) { toast(result.error, 'error'); return; }
    addAudit('RECOMPENSA_CANJEADA', `${reward.id}; costo ${reward.cost} puntos; saldo restante ${result.remainingPoints}`);
    saveState();
    render();
    toast(`Canje demostrado: ${reward.name}.`, 'success');
  });
}
function openModal(title, message, confirmText, onConfirm) { document.querySelector('#modal-root').innerHTML = `<div class="modal-backdrop" role="presentation"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="generic-modal-title"><h2 id="generic-modal-title">${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p><div class="modal-actions"><button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" id="generic-confirm">${escapeHtml(confirmText)}</button></div></div></div>`; document.querySelector('[data-close-modal]').addEventListener('click', closeModal); document.querySelector('#generic-confirm').addEventListener('click', () => { onConfirm(); closeModal(); }); document.querySelector('.modal-backdrop').addEventListener('click', (event) => { if (event.target.classList.contains('modal-backdrop')) closeModal(); }); }
function closeModal() { document.querySelector('#modal-root').innerHTML = ''; }
function toast(message, type = 'success') { const region = document.querySelector('#toast-region'); const item = document.createElement('div'); item.className = `toast ${type}`; item.innerHTML = `<span style="color:${type === 'error' ? 'var(--red)' : 'var(--ink-soft)'}">${type === 'error' ? '!' : '✓'}</span><div><strong>${type === 'error' ? 'Revisa el dato' : 'Acción registrada'}</strong>${escapeHtml(message)}</div>`; region.appendChild(item); setTimeout(() => item.remove(), 4200); }

render();
