/* ==========================================================================
   GARNACHA PLANETA - OPERACIONES DE COMANDA Y COBRO (js/comanda.js)
   Lógica de adición de antojitos, incremento de folios, envío KDS y cobro.
   ========================================================================== */

function addItemToCurrentTable(item) {
  const table = State.tables.find(t => t.id === State.selectedTableId);
  if (!table) return;

  if (!Array.isArray(table.items)) table.items = [];

  const existing = table.items.find(i => i.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    table.items.push({
      id: item.id,
      name: item.name,
      category: item.category || 'Especialidad',
      price: item.price,
      qty: 1
    });
  }

  renderComandaItems(table);
  updateReactiveTotals(table);
  showToast(`+1 ${item.name} agregado`, 'success', 'check');
}

function changeItemQuantity(itemId, delta) {
  const table = State.tables.find(t => t.id === State.selectedTableId);
  if (!table || !Array.isArray(table.items)) return;

  const idx = table.items.findIndex(i => i.id === itemId);
  if (idx > -1) {
    const newQty = table.items[idx].qty + delta;
    if (newQty <= 0) {
      const removedName = table.items[idx].name;
      table.items.splice(idx, 1);
      showToast(`Partida eliminada: ${removedName}`, 'alert', 'trash');
    } else {
      table.items[idx].qty = newQty;
    }
  }

  renderComandaItems(table);
  updateReactiveTotals(table);
}

/* ==========================================================================
   ACCIÓN GARNACHA (VERDE): "ENVIAR A COCINA"
   ========================================================================== */
function handleSendToKitchen() {
  const table = State.tables.find(t => t.id === State.selectedTableId);
  if (!table) return;

  if (!table.items || table.items.length === 0) {
    showToast('Agrega al menos una partida a la comanda', 'alert', 'alert');
    return;
  }

  const notesInput = document.getElementById('client-specifications-input');
  const currentNotes = notesInput ? notesInput.value.trim() : '';
  table.notes = currentNotes;

  // Incrementar folio correlativo secuencial
  State.folioCounter += 1;
  const newFolio = State.folioCounter;

  // Marcar mesa como ocupada
  table.status = 'ocupada';
  table.folio = newFolio;
  if (!table.startTime) table.startTime = Date.now();

  // Transferir pedido a la cola KDS
  const kitchenEntry = {
    folio: newFolio,
    tableId: table.id,
    tableName: table.name,
    items: JSON.parse(JSON.stringify(table.items)),
    notes: currentNotes,
    timestamp: Date.now(),
    status: 'pendiente'
  };

  const existingKdsIndex = State.kitchenOrders.findIndex(o => o.tableId === table.id && o.status !== 'archivado');
  if (existingKdsIndex > -1) {
    State.kitchenOrders[existingKdsIndex] = kitchenEntry;
  } else {
    State.kitchenOrders.push(kitchenEntry);
  }

  showToast(`Comanda #${newFolio} enviada a Cocina (${table.name})`, 'success', 'chef');

  setTimeout(() => {
    navigateTo('waiter');
  }, 350);
}

/* ==========================================================================
   ACCIÓN PLANETA (ROJO): "COBRAR Y CERRAR"
   ========================================================================== */
function handleOpenChargeModal() {
  const table = State.tables.find(t => t.id === State.selectedTableId);
  if (!table) return;

  const total = calculateTableTotal(table);
  if (total === 0 && table.status === 'libre') {
    showToast('La mesa ya se encuentra disponible sin saldo pendiente', 'alert', 'info');
    return;
  }

  State.checkout.tableId = table.id;
  State.checkout.total = total;
  State.checkout.amountPaid = total;
  State.checkout.method = 'cash';

  const tableLbl = document.getElementById('modal-table-label');
  const totalAmt = document.getElementById('modal-bill-amount');
  if (tableLbl) tableLbl.textContent = table.name;
  if (totalAmt) totalAmt.textContent = formatCurrency(total);

  document.querySelectorAll('.btn-pay-method').forEach(btn => {
    if (btn.dataset.method === 'cash') btn.classList.add('active');
    else btn.classList.remove('active');
  });

  const cashBox = document.getElementById('modal-cash-box');
  if (cashBox) cashBox.style.display = 'flex';

  updateCashChangeDisplay();

  const modal = document.getElementById('checkout-modal-backdrop');
  if (modal) modal.classList.add('show');
}

function updateCashChangeDisplay() {
  const total = State.checkout.total;
  const paid = State.checkout.amountPaid;
  const change = Math.max(0, paid - total);
  const changeEl = document.getElementById('modal-change-num');
  if (changeEl) changeEl.textContent = formatCurrency(change);
}

function handleConfirmPayment() {
  const table = State.tables.find(t => t.id === State.checkout.tableId);
  if (!table) return;

  const paidAmount = State.checkout.amountPaid;
  const totalDue = State.checkout.total;

  if (State.checkout.method === 'cash' && paidAmount < totalDue) {
    showToast('El monto en efectivo recibido es menor al total a liquidar', 'alert', 'alert');
    return;
  }

  // Liberar mesa devolviéndola al estado disponible
  table.status = 'libre';
  table.items = [];
  table.notes = '';
  table.folio = null;
  table.startTime = null;

  // Archivar comanda en cocina si estaba activa
  const kdsOrder = State.kitchenOrders.find(o => o.tableId === table.id && o.status !== 'archivado');
  if (kdsOrder) {
    kdsOrder.status = 'archivado';
  }

  const modal = document.getElementById('checkout-modal-backdrop');
  if (modal) modal.classList.remove('show');

  showToast(`Cuenta de ${table.name} liquidada con éxito`, 'success', 'checkCircle');
  navigateTo('waiter');
}

/* ==========================================================================
   ACTUALIZACIÓN DE ESTADOS KDS
   ========================================================================== */
function updateKdsOrderStatus(folio, newStatus) {
  const order = State.kitchenOrders.find(o => o.folio === folio);
  if (!order) return;

  order.status = newStatus;

  if (newStatus === 'listo') {
    showToast(`Comanda #${folio} (${order.tableName}) lista para servicio`, 'success', 'bell');
  } else {
    showToast(`Comanda #${folio} actualizada: ${newStatus}`, 'success', 'info');
  }

  renderKitchenKDS();
  updateHeaderKPIs();
}

function archiveKdsOrder(folio) {
  const order = State.kitchenOrders.find(o => o.folio === folio);
  if (!order) return;

  order.status = 'archivado';
  showToast(`Comanda #${folio} despachada y archivada`, 'success', 'archive');
  renderKitchenKDS();
  updateHeaderKPIs();
}
