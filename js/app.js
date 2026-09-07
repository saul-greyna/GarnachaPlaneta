/* ==========================================================================
   GARNACHA PLANETA - INICIALIZACIÓN Y EVENT LISTENERS (js/app.js)
   Punto de entrada de la aplicación, vinculación de eventos y reloj en vivo.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Selector de estación en Pantalla de Bienvenida
  const btnWaiter = document.getElementById('btn-select-waiter-station');
  const btnKitchen = document.getElementById('btn-select-kitchen-station');
  if (btnWaiter) btnWaiter.addEventListener('click', () => navigateTo('waiter'));
  if (btnKitchen) btnKitchen.addEventListener('click', () => navigateTo('kitchen'));

  // 2. Cabecera: Home y Conmutador de estación
  const btnHome = document.getElementById('btn-header-home');
  if (btnHome) btnHome.addEventListener('click', () => navigateTo('welcome'));

  const btnSwitch = document.getElementById('btn-quick-switch');
  if (btnSwitch) {
    btnSwitch.addEventListener('click', () => {
      if (State.currentView === 'welcome') navigateTo('waiter');
      else if (State.currentView === 'waiter' || State.currentView === 'order') navigateTo('kitchen');
      else navigateTo('waiter');
    });
  }

  // Alternar modo amplio / móvil
  const btnWide = document.getElementById('btn-toggle-wide');
  const container = document.getElementById('app-container');
  if (btnWide && container) {
    btnWide.addEventListener('click', () => {
      container.classList.toggle('wide-mode');
      const isWide = container.classList.contains('wide-mode');
      btnWide.innerHTML = isWide ? Icons.mobile : Icons.screen;
      showToast(isWide ? 'Vista Ampliada KDS activada' : 'Vista Terminal Móvil activada', 'success', isWide ? 'screen' : 'mobile');
    });
  }

  // 3. Pestañas en Estación Mesero (Mapa vs Pedidos en Cocina)
  const tabMap = document.getElementById('tab-btn-map');
  const tabMon = document.getElementById('tab-btn-monitor');
  if (tabMap) {
    tabMap.addEventListener('click', () => {
      State.waiterTab = 'map';
      renderWaiterStation();
    });
  }
  if (tabMon) {
    tabMon.addEventListener('click', () => {
      State.waiterTab = 'monitor';
      renderWaiterStation();
    });
  }

  // 4. Filtros de resumen de mesas
  const pillFree = document.getElementById('filter-free-btn');
  const pillOcc = document.getElementById('filter-occupied-btn');
  if (pillFree) {
    pillFree.addEventListener('click', () => {
      showToast('Visualizando 12 mesas en salón', 'success', 'table');
    });
  }
  if (pillOcc) {
    pillOcc.addEventListener('click', () => {
      showToast('Mesas ocupadas en servicio activo', 'alert', 'alert');
    });
  }

  // 5. Botón Volver al Mapa desde la Comanda
  const btnBackMap = document.getElementById('btn-back-to-map');
  if (btnBackMap) {
    btnBackMap.addEventListener('click', () => navigateTo('waiter'));
  }

  // 6. Chips rápidos para especificaciones del cliente
  document.querySelectorAll('.quick-note-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const chipText = chip.dataset.chip;
      const notesTextarea = document.getElementById('client-specifications-input');
      if (notesTextarea) {
        const current = notesTextarea.value.trim();
        notesTextarea.value = current.length > 0 ? `${current}, ${chipText}` : chipText;
        showToast(`Instrucción agregada: "${chipText}"`, 'success', 'check');
      }
    });
  });

  // 7. Botones de acción en la Comanda (Verde: Enviar / Rojo: Cobrar)
  const btnSend = document.getElementById('btn-trigger-send');
  const btnCharge = document.getElementById('btn-trigger-charge');
  if (btnSend) btnSend.addEventListener('click', handleSendToKitchen);
  if (btnCharge) btnCharge.addEventListener('click', handleOpenChargeModal);

  // 8. Filtros en KDS de Cocina
  document.querySelectorAll('.kds-filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.kds-filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      State.kdsFilter = btn.dataset.filter;
      renderKitchenKDS();
    });
  });

  // 9. Modal de Cobro y Cierre
  const btnCloseCheckout = document.getElementById('btn-close-checkout');
  const modalBackdrop = document.getElementById('checkout-modal-backdrop');
  if (btnCloseCheckout && modalBackdrop) {
    btnCloseCheckout.addEventListener('click', () => modalBackdrop.classList.remove('show'));
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) modalBackdrop.classList.remove('show');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('show')) {
      modalBackdrop.classList.remove('show');
    }
  });

  // Métodos de pago
  document.querySelectorAll('.btn-pay-method').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-pay-method').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const method = btn.dataset.method;
      State.checkout.method = method;

      const cashBox = document.getElementById('modal-cash-box');
      if (cashBox) {
        if (method === 'cash') {
          cashBox.style.display = 'flex';
        } else {
          cashBox.style.display = 'none';
          State.checkout.amountPaid = State.checkout.total;
        }
      }
      updateCashChangeDisplay();
    });
  });

  // Botones de efectivo rápido
  document.querySelectorAll('.btn-cash-quick').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.cash;
      if (type === 'exact') {
        State.checkout.amountPaid = State.checkout.total;
      } else {
        State.checkout.amountPaid = parseFloat(type);
      }
      updateCashChangeDisplay();
    });
  });

  // Confirmar pago
  const btnConfirmPay = document.getElementById('btn-confirm-checkout-action');
  if (btnConfirmPay) {
    btnConfirmPay.addEventListener('click', handleConfirmPayment);
  }

  // 10. Reloj en vivo KDS
  function updateLiveClock() {
    const clockEl = document.getElementById('kds-live-clock');
    if (clockEl) {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }
  }
  updateLiveClock();
  setInterval(updateLiveClock, 15000);

  // Renderizado inicial
  renderCurrentView();
});
