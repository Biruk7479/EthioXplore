/**
 * EthioXplore Component Interactions
 * File: components.js
 * Usage: <script src="components.js"></script> at bottom of body
 *
 * Covers: Toggle, Chip, Rating, TabBar, BottomNav, DatePicker, Modal, BottomSheet
 */

/* ── Toggle ── */
document.querySelectorAll('.toggle').forEach(toggle => {
  toggle.addEventListener('click', () => toggle.classList.toggle('on'));
});

/* ── Chip / Filter (single-select within a .chip-row) ── */
document.querySelectorAll('.chip-row').forEach(row => {
  row.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      row.querySelectorAll('.chip').forEach(c => {
        c.classList.remove('chip-on', 'chip-teal-on', 'chip-gold-on');
        c.classList.add('chip-off');
      });
      chip.classList.remove('chip-off');
      chip.classList.add('chip-on');
    });
  });
});

/* ── Rating (interactive) ── */
document.querySelectorAll('.rating[data-interactive]').forEach(widget => {
  const stars = widget.querySelectorAll('.star');
  stars.forEach((star, i) => {
    star.addEventListener('click', () => {
      stars.forEach((s, j) => {
        s.className = 'star ' + (j <= i ? 'on' : 'off');
      });
      widget.dataset.value = i + 1;
      widget.dispatchEvent(new CustomEvent('rating:change', { detail: { value: i + 1 } }));
    });
    star.addEventListener('mouseenter', () => {
      stars.forEach((s, j) => s.classList.toggle('on', j <= i));
    });
    star.addEventListener('mouseleave', () => {
      const current = parseInt(widget.dataset.value || 0);
      stars.forEach((s, j) => s.classList.toggle('on', j < current));
    });
  });
});

/* ── TabBar ── */
document.querySelectorAll('.tab-bar').forEach(bar => {
  bar.querySelectorAll('.tab-item').forEach(tab => {
    tab.addEventListener('click', () => {
      bar.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      // Optionally show/hide panels:
      const target = tab.dataset.panel;
      if (target) {
        document.querySelectorAll('[data-tab-panel]').forEach(p => {
          p.style.display = p.dataset.tabPanel === target ? '' : 'none';
        });
      }
    });
  });
});

/* ── Bottom Navigation ── */
document.querySelectorAll('.bottom-nav').forEach(nav => {
  nav.querySelectorAll('.bnav-item').forEach(item => {
    item.addEventListener('click', () => {
      nav.querySelectorAll('.bnav-item').forEach(i => {
        i.classList.remove('active');
        const lbl = i.querySelector('.bnav-label');
        if (lbl) lbl.style.color = '';
      });
      item.classList.add('active');
      const lbl = item.querySelector('.bnav-label');
      if (lbl) lbl.style.color = 'var(--forest)';
    });
  });
});

/* ── Modal ──
   Usage:
     openModal('my-modal-id');
     closeModal('my-modal-id');
   HTML:
     <div class="modal-backdrop" id="my-modal-id" style="display:none;" onclick="closeModalOnBackdrop(event,'my-modal-id')">
       <div class="modal">...</div>
     </div>
*/
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'none'; document.body.style.overflow = ''; }
}
function closeModalOnBackdrop(event, id) {
  if (event.target === event.currentTarget) closeModal(id);
}

/* ── BottomSheet ──
   Usage:
     openSheet('my-sheet-id');
     closeSheet('my-sheet-id');
   HTML:
     <div class="sheet-backdrop" id="my-sheet-id" style="display:none;">
       <div class="bottom-sheet">...</div>
     </div>
*/
function openSheet(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
}
function closeSheet(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'none'; document.body.style.overflow = ''; }
}

/* ── Toast ──
   Usage: showToast('Booking confirmed!', 'success')
   Types: 'success' | 'warning' | 'danger' | 'info'
*/
function showToast(message, type = 'success', duration = 3000) {
  const icons = { success: '✅', warning: '⚠️', danger: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.style.cssText = `
    position:fixed; bottom:24px; left:50%; transform:translateX(-50%);
    z-index:9999; min-width:280px; max-width:360px;
    box-shadow:0 8px 32px rgba(0,0,0,.18);
    animation: slideUp .3s ease;
  `;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <div class="toast-text"><span>${message}</span></div>
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity .3s';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
