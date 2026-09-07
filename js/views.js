/* ==========================================================================
   GARNACHA PLANETA - RENDERIZADOR DE VISTAS (js/views.js)
   Control de navegación, renderizado de mapas, monitor, comandas y KDS.
   ========================================================================== */

function navigateTo(viewName) {
  State.currentView = viewName;
  document.querySelectorAll('.view-panel').forEach(v => v.classList.remove('active'));

  const targetEl = document.getElementById(`view-${viewName}`);
  if (targetEl) {
    targetEl.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const labelEl = document.getElementById('current-station-name');
  if (labelEl) {
    if (viewName === 'welcome') labelEl.textContent = 'Inicio';
    else if (viewName === 'waiter') labelEl.textContent = 'Salón';
    else if (viewName === 'order') labelEl.textContent = 'Comanda';
    else if (viewName === 'kitchen') labelEl.textContent = 'KDS Cocina';
  }

  renderCurrentView();
}

function renderCurrentView() {
  updateHeaderKPIs();
  if (State.currentView === 'welcome') {
    renderWelcomeScreen();
  } else if (State.currentView === 'waiter') {
    renderWaiterStation();
  } else if (State.currentView === 'order') {
    renderOrderView();
  } else if (State.currentView === 'kitchen') {
    renderKitchenKDS();
  }
}

function updateHeaderKPIs() {
  const activeCount = State.kitchenOrders.filter(o => o.status !== 'archivado').length;
  const pill = document.getElementById('header-orders-count');
  if (pill) {
    pill.textContent = activeCount;
    const hasReady = State.kitchenOrders.some(o => o.status === 'listo');
    if (hasReady) {
      pill.className = 'kds-ready-pill';
      pill.title = 'Hay pedidos listos para servicio';
    } else {
      pill.className = 'active-orders-pill';
    }
  }
}

/* ==========================================================================
   PANTALLA DE BIENVENIDA
   ========================================================================== */
function renderWelcomeScreen() {
  const occupied = State.tables.filter(t => t.status === 'ocupada').length;
  const inKitchen = State.kitchenOrders.filter(o => o.status !== 'archivado').length;

  const kpiFolio = document.getElementById('welcome-kpi-folio');
  const kpiOcc = document.getElementById('welcome-kpi-occupied');
  const kpiKit = document.getElementById('welcome-kpi-kitchen');

  if (kpiFolio) kpiFolio.textContent = `#${State.folioCounter}`;
  if (kpiOcc) kpiOcc.textContent = occupied;
  if (kpiKit) kpiKit.textContent = inKitchen;
}

/* ==========================================================================
   ESTACIÓN MESERO: MAPA DE 12 MESAS Y MONITOR EN VIVO
   ========================================================================== */
function renderWaiterStation() {
  const mapSection = document.getElementById('waiter-subview-map');
  const monitorSection = document.getElementById('waiter-subview-monitor');
  const btnTabMap = document.getElementById('tab-btn-map');
  const btnTabMon = document.getElementById('tab-btn-monitor');

  if (State.waiterTab === 'map') {
    if (mapSection) mapSection.style.display = 'block';
    if (monitorSection) monitorSection.style.display = 'none';
    if (btnTabMap) btnTabMap.classList.add('active');
    if (btnTabMon) btnTabMon.classList.remove('active');
    renderTablesGrid();
  } else {
    if (mapSection) mapSection.style.display = 'none';
    if (monitorSection) monitorSection.style.display = 'block';
    if (btnTabMap) btnTabMap.classList.remove('active');
    if (btnTabMon) btnTabMon.classList.add('active');
    renderWaiterMonitor();
  }

  const badge = document.getElementById('waiter-monitor-badge');
  const activeKitchen = State.kitchenOrders.filter(o => o.status !== 'archivado');
  if (badge) {
    badge.textContent = activeKitchen.length;
    const hasReady = activeKitchen.some(o => o.status === 'listo');
    if (hasReady) {
      badge.className = 'waiter-tab-badge';
      badge.textContent = `${activeKitchen.length} Listos`;
    } else {
      badge.className = 'waiter-tab-badge pending';
    }
  }
}

function renderTablesGrid() {
  const grid = document.getElementById('tables-grid-container');
  if (!grid) return;
  grid.innerHTML = '';

  let freeCount = 0;
  let occupiedCount = 0;

  State.tables.forEach(table => {
    const isOccupied = table.status === 'ocupada';
    if (isOccupied) occupiedCount++;
    else freeCount++;

    const total = calculateTableTotal(table);
    const tile = document.createElement('article');
    tile.className = `table-tile status-${table.status}`;
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    tile.setAttribute('aria-label', `${table.name}, estado ${table.status}`);

    let bodyHtml = '';
    if (isOccupied) {
      const timerStr = getMinutesAgo(table.startTime);
      bodyHtml = `
        <div class="table-tile-body">
          <span class="table-folio-tag">Folio #${table.folio || '---'}</span>
          <span class="table-timer-tag">${Icons.clock} ${timerStr}</span>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="table-tile-body">
          <span class="table-free-hint">Disponible</span>
          <span class="table-free-subhint">Abrir comanda</span>
        </div>
      `;
    }

    const itemsCount = (table.items || []).reduce((acc, i) => acc + (i.qty || 0), 0);

    tile.innerHTML = `
      <div class="table-tile-header">
        <span class="table-number">${table.name}</span>
        <span class="table-status-tag">${isOccupied ? 'Ocupada' : 'Disponible'}</span>
      </div>
      ${bodyHtml}
      <div class="table-tile-footer">
        <span class="table-items-count">${itemsCount} art.</span>
        <span class="table-amount-bold">${formatCurrency(total)}</span>
      </div>
    `;

    tile.addEventListener('click', () => openTableOrder(table.id));
    tile.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openTableOrder(table.id);
      }
    });

    grid.appendChild(tile);
  });

  const freeVal = document.getElementById('counter-free-val');
  const occVal = document.getElementById('counter-occupied-val');
  if (freeVal) freeVal.textContent = freeCount;
  if (occVal) occVal.textContent = occupiedCount;
}

function openTableOrder(tableId) {
  State.selectedTableId = tableId;
  navigateTo('order');
}

function renderWaiterMonitor() {
  const container = document.getElementById('waiter-orders-list-container');
  if (!container) return;
  container.innerHTML = '';

  const activeOrders = State.kitchenOrders.filter(o => o.status !== 'archivado');

  if (activeOrders.length === 0) {
    container.innerHTML = `
      <div class="monitor-empty-state">
        <div class="empty-icon-box">${Icons.receipt}</div>
        <p class="empty-title">Sin comandas activas</p>
        <p class="empty-desc">Las comandas enviadas a cocina aparecerán aquí con su estado en tiempo real.</p>
      </div>
    `;
    return;
  }

  activeOrders.forEach(order => {
    const card = document.createElement('div');
    const isReady = order.status === 'listo';
    card.className = `waiter-order-card ${isReady ? 'ready-state' : ''}`;

    const itemsSummary = order.items.map(i => `${i.qty}x ${i.name}`).join(' • ');

    let statusContent = `<span class="status-icon-wrap">${Icons.pending}</span><span>Pendiente</span>`;
    if (order.status === 'preparando') {
      statusContent = `<span class="status-icon-wrap">${Icons.flame}</span><span>En preparación</span>`;
    }
    if (order.status === 'listo') {
      statusContent = `<span class="status-icon-wrap">${Icons.checkCircle}</span><span>Listo para servicio</span>`;
    }

    card.innerHTML = `
      <div class="waiter-order-head">
        <div>
          <span class="waiter-order-folio">Folio #${order.folio}</span>
          <span class="waiter-order-table">(${order.tableName})</span>
        </div>
        <span class="waiter-status-badge status-${order.status}">${statusContent}</span>
      </div>
      <div class="waiter-order-items-compact">${itemsSummary}</div>
      ${order.notes ? `
        <div class="waiter-order-note-box">
          <strong>Observación:</strong> ${order.notes}
        </div>
      ` : ''}
      <div class="waiter-order-foot">
        <span class="order-time-stamp">${Icons.clock} Enviado hace ${getMinutesAgo(order.timestamp)}</span>
        <button class="btn-view-order-link" onclick="openTableOrder(${order.tableId})">
          <span>Ver Comanda</span>
          ${Icons.arrowRight}
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

/* ==========================================================================
   VISTA DE COMANDA DE LA MESA ELEGIDA
   ========================================================================== */
function renderOrderView() {
  const table = State.tables.find(t => t.id === State.selectedTableId);
  if (!table) return;

  const tableNameEl = document.getElementById('order-current-table-name');
  const statusTagEl = document.getElementById('order-current-status-tag');
  const notesInput = document.getElementById('client-specifications-input');

  if (tableNameEl) tableNameEl.textContent = table.name;
  if (statusTagEl) {
    if (table.status === 'ocupada') {
      statusTagEl.textContent = `Ocupada • Folio #${table.folio || '---'}`;
      statusTagEl.style.color = 'var(--planeta-primary)';
    } else {
      statusTagEl.textContent = 'Mesa Disponible';
      statusTagEl.style.color = 'var(--text-secondary)';
    }
  }

  if (notesInput) {
    notesInput.value = table.notes || '';
  }

  renderQuickMenuItems();
  renderComandaItems(table);
  updateReactiveTotals(table);
}

function renderQuickMenuItems() {
  const container = document.getElementById('quick-menu-items');
  if (!container) return;
  container.innerHTML = '';

  State.menu.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'antojito-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', `Agregar ${item.name} por $${item.price}`);

    btn.innerHTML = `
      <div class="antojito-top">
        <span class="antojito-category-tag">${item.category || 'Especialidad'}</span>
        <span class="antojito-add-pill">+</span>
      </div>
      <span class="antojito-name">${item.name}</span>
      <span class="antojito-price">${formatCurrency(item.price)}</span>
    `;

    btn.addEventListener('click', () => addItemToCurrentTable(item));
    container.appendChild(btn);
  });
}

function renderComandaItems(table) {
  const container = document.getElementById('comanda-items-rows');
  const badge = document.getElementById('comanda-items-count-badge');
  if (!container) return;
  container.innerHTML = '';

  const totalItemsCount = (table.items || []).reduce((acc, i) => acc + (i.qty || 0), 0);
  if (badge) {
    badge.textContent = `${totalItemsCount} ${totalItemsCount === 1 ? 'artículo' : 'artículos'}`;
  }

  if (!table.items || table.items.length === 0) {
    container.innerHTML = `
      <div class="comanda-empty">
        <div class="empty-icon-box">${Icons.receipt}</div>
        <p class="empty-title">Comanda sin partidas</p>
        <p class="empty-desc">Selecciona antojitos del catálogo superior para registrar la orden.</p>
      </div>
    `;
    return;
  }

  table.items.forEach(item => {
    const row = document.createElement('div');
    row.className = 'comanda-row';
    const subtotal = item.price * item.qty;

    row.innerHTML = `
      <div class="comanda-item-meta">
        <span class="comanda-item-title">${item.name}</span>
        <span class="comanda-item-unit">${formatCurrency(item.price)} c/u</span>
      </div>
      <div class="stepper-controls">
        <button class="step-btn btn-minus" data-id="${item.id}" aria-label="Restar">−</button>
        <span class="step-qty-val">${item.qty}</span>
        <button class="step-btn btn-plus" data-id="${item.id}" aria-label="Sumar">+</button>
      </div>
      <div class="comanda-item-subtotal">${formatCurrency(subtotal)}</div>
    `;

    row.querySelector('.btn-minus').addEventListener('click', (e) => {
      e.stopPropagation();
      changeItemQuantity(item.id, -1);
    });

    row.querySelector('.btn-plus').addEventListener('click', (e) => {
      e.stopPropagation();
      changeItemQuantity(item.id, 1);
    });

    container.appendChild(row);
  });
}

function updateReactiveTotals(table) {
  const total = calculateTableTotal(table);
  const subtotalWithoutTax = total / 1.16;
  const taxAmount = total - subtotalWithoutTax;

  const subEl = document.getElementById('order-subtotal-display');
  const taxEl = document.getElementById('order-tax-display');
  const totalEl = document.getElementById('order-total-display');

  if (subEl) subEl.textContent = formatCurrency(subtotalWithoutTax);
  if (taxEl) taxEl.textContent = formatCurrency(taxAmount);
  if (totalEl) totalEl.textContent = formatCurrency(total);

  const btnCharge = document.getElementById('btn-trigger-charge');
  const btnSend = document.getElementById('btn-trigger-send');
  if (btnCharge && btnSend) {
    if (total === 0 && table.status === 'libre') {
      btnCharge.style.opacity = '0.5';
      btnSend.style.opacity = '0.5';
    } else {
      btnCharge.style.opacity = '1';
      btnSend.style.opacity = '1';
    }
  }
}

/* ==========================================================================
   ESTACIÓN COCINA (KDS): TARJETAS CRONOLÓGICAS Y ESTADOS INTERACTIVOS
   ========================================================================== */
function renderKitchenKDS() {
  const container = document.getElementById('kds-orders-grid');
  if (!container) return;
  container.innerHTML = '';

  let orders = State.kitchenOrders.filter(o => o.status !== 'archivado');

  const allCount = orders.length;
  const pendCount = orders.filter(o => o.status === 'pendiente').length;
  const prepCount = orders.filter(o => o.status === 'preparando').length;
  const readyCount = orders.filter(o => o.status === 'listo').length;

  const cAll = document.getElementById('kds-count-all');
  const cPend = document.getElementById('kds-count-pending');
  const cPrep = document.getElementById('kds-count-prep');
  const cReady = document.getElementById('kds-count-ready');

  if (cAll) cAll.textContent = allCount;
  if (cPend) cPend.textContent = pendCount;
  if (cPrep) cPrep.textContent = prepCount;
  if (cReady) cReady.textContent = readyCount;

  if (State.kdsFilter !== 'all') {
    orders = orders.filter(o => o.status === State.kdsFilter);
  }

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="kds-empty-state">
        <div class="empty-icon-box">${Icons.chef}</div>
        <h3 class="empty-title">Cocina al día</h3>
        <p class="empty-desc">
          No hay comandas activas bajo este filtro. Los nuevos pedidos registrados por salón aparecerán aquí automáticamente.
        </p>
      </div>
    `;
    return;
  }

  orders.forEach(order => {
    const card = document.createElement('article');
    card.className = `kds-order-card status-card-${order.status}`;

    const itemsHtml = order.items.map(item => `
      <div class="kds-item-row">
        <span class="kds-item-qty">${item.qty}</span>
        <span class="kds-item-name">${item.name}</span>
      </div>
    `).join('');

    const notesHtml = order.notes ? `
      <div class="kds-notes-highlight-box">
        <div class="kds-notes-label">
          ${Icons.alert}
          <span>INSTRUCCIÓN DE COCINA:</span>
        </div>
        <div class="kds-notes-text">"${order.notes}"</div>
      </div>
    ` : '';

    card.innerHTML = `
      <div class="kds-card-head">
        <div>
          <div class="kds-folio-badge">
            <span>Folio #${order.folio}</span>
          </div>
          <div class="kds-time-elapsed">
            ${Icons.clock}
            <span>Hace ${getMinutesAgo(order.timestamp)}</span>
          </div>
        </div>
        <span class="kds-table-badge">${order.tableName}</span>
      </div>

      <div class="kds-items-table">
        ${itemsHtml}
      </div>

      ${notesHtml}

      <div class="kds-status-actions">
        <button class="kds-state-btn btn-kds-pendiente ${order.status === 'pendiente' ? 'active' : ''}" data-folio="${order.folio}" data-newstatus="pendiente">
          ${Icons.pending}
          <span>Pendiente</span>
        </button>
        <button class="kds-state-btn btn-kds-preparando ${order.status === 'preparando' ? 'active' : ''}" data-folio="${order.folio}" data-newstatus="preparando">
          ${Icons.flame}
          <span>Preparando</span>
        </button>
        <button class="kds-state-btn btn-kds-listo ${order.status === 'listo' ? 'active' : ''}" data-folio="${order.folio}" data-newstatus="listo">
          ${Icons.checkCircle}
          <span>Listo</span>
        </button>
      </div>

      <div class="kds-card-footer">
        <button class="btn-kds-archive" data-folio="${order.folio}" title="Archivar comanda despachada">
          <span>Despachar Orden</span>
          ${Icons.arrowRight}
        </button>
      </div>
    `;

    card.querySelectorAll('.kds-state-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetFolio = Number(btn.dataset.folio);
        const newStatus = btn.dataset.newstatus;
        updateKdsOrderStatus(targetFolio, newStatus);
      });
    });

    const archiveBtn = card.querySelector('.btn-kds-archive');
    if (archiveBtn) {
      archiveBtn.addEventListener('click', () => {
        const targetFolio = Number(archiveBtn.dataset.folio);
        archiveKdsOrder(targetFolio);
      });
    }

    container.appendChild(card);
  });
}
