// Unified UI module for consistent modals and notifications
// Usage: UI.showSuccess({...}), UI.showError({...}), UI.confirm({...})

const UI = (() => {
    function ensureStyles() {
        if (document.getElementById('ui-shared-styles')) return;
        const style = document.createElement('style');
        style.id = 'ui-shared-styles';
        style.textContent = `
        .ui-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:5000;padding:16px;}
        .ui-modal{background:#fff;border-radius:14px;max-width:520px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3);border:3px solid #063366;overflow:hidden;animation:uiIn .24s ease-out}
        .ui-header{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #eef2f7;background:linear-gradient(135deg,#063366 0%,#0056b3 100%);color:#fff}
        .ui-body{padding:20px}
        .ui-title{margin:0;font-size:1.25rem;font-weight:700}
        .ui-icon{font-size:1.8rem}
        .ui-success .ui-icon{color:#28a745}
        .ui-error .ui-icon{color:#dc3545}
        .ui-warning .ui-icon{color:#ffc107}
        .ui-actions{display:flex;gap:12px;justify-content:flex-end;padding:16px 20px;background:#f8f9fa;border-top:1px solid #eef2f7}
        .ui-btn{border:none;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer;transition:transform .15s ease, box-shadow .15s ease}
        .ui-btn:active{transform:translateY(1px)}
        .ui-btn-primary{background:linear-gradient(135deg,#063366 0%,#0056b3 100%);color:#fff}
        .ui-btn-primary:hover{box-shadow:0 6px 20px rgba(6,51,102,.35)}
        .ui-btn-danger{background:#dc3545;color:#fff}
        .ui-btn-danger:hover{box-shadow:0 6px 18px rgba(220,53,69,.35)}
        .ui-btn-secondary{background:#6c757d;color:#fff}
        .ui-btn-secondary:hover{box-shadow:0 6px 18px rgba(108,117,125,.35)}
        .ui-check{display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:#e9f7ef;color:#28a745;margin:8px auto 12px auto;font-size:32px}
        .ui-error-x{display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:#fdecea;color:#dc3545;margin:8px auto 12px auto;font-size:32px}
        .ui-center{text-align:center}
        @keyframes uiIn{from{opacity:0;transform:translateY(-10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        @media (max-width: 520px){.ui-modal{max-height:calc(100vh - 24px);overflow:auto}}
        `;
        document.head.appendChild(style);
    }

    function close(overlay) {
        if (overlay && overlay.parentElement) overlay.parentElement.removeChild(overlay);
        document.body.style.overflow = '';
    }

    function makeOverlay() {
        ensureStyles();
        const overlay = document.createElement('div');
        overlay.className = 'ui-overlay';
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) close(overlay);
        });
        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';
        return overlay;
    }

    function show(type, { title = '', message = '', onClose = null, center = true } = {}) {
        const overlay = makeOverlay();
        const modal = document.createElement('div');
        modal.className = `ui-modal ui-${type}`;
        modal.innerHTML = `
            <div class="ui-header">
                <span class="ui-icon">${type === 'success' ? '✓' : type === 'error' ? '✗' : '!'}</span>
                <h3 class="ui-title">${title}</h3>
            </div>
            <div class="ui-body ${center ? 'ui-center' : ''}">
                ${type === 'success' ? '<div class="ui-check">✓</div>' : type === 'error' ? '<div class="ui-error-x">✗</div>' : ''}
                <div>${message}</div>
            </div>
            <div class="ui-actions">
                <button class="ui-btn ui-btn-primary" data-role="ok">OK</button>
            </div>
        `;
        overlay.appendChild(modal);
        modal.querySelector('[data-role="ok"]').addEventListener('click', () => { close(overlay); if (onClose) onClose(); });
        return () => close(overlay);
    }

    function confirm({ title = 'Confirm', message = 'Are you sure?', okText = 'Confirm', cancelText = 'Cancel', onConfirm, onCancel } = {}) {
        const overlay = makeOverlay();
        const modal = document.createElement('div');
        modal.className = 'ui-modal ui-warning';
        modal.innerHTML = `
            <div class="ui-header">
                <span class="ui-icon">!</span>
                <h3 class="ui-title">${title}</h3>
            </div>
            <div class="ui-body ui-center">
                <div>${message}</div>
            </div>
            <div class="ui-actions">
                <button class="ui-btn ui-btn-secondary" data-role="cancel">${cancelText}</button>
                <button class="ui-btn ui-btn-primary" data-role="ok">${okText}</button>
            </div>
        `;
        overlay.appendChild(modal);
        modal.querySelector('[data-role="ok"]').addEventListener('click', () => { close(overlay); if (onConfirm) onConfirm(); });
        modal.querySelector('[data-role="cancel"]').addEventListener('click', () => { close(overlay); if (onCancel) onCancel(); });
        return () => close(overlay);
    }

    return {
        showSuccess: (opts) => show('success', opts),
        showError: (opts) => show('error', opts),
        confirm
    };
})();

window.UI = UI;


