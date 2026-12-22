'use strict';

// 1. Generic Accessible Tab Groups (Results Explorer, Dynamics Explorer, Agentic Deep-Dive, Quick-Start CLI)
document.querySelectorAll('[data-tab-group]').forEach((group) => {
  const groupName = group.dataset.tabGroup;
  const buttons = [...group.querySelectorAll('[data-tab-target]')];
  const panels = [...document.querySelectorAll(`[data-tab-panel="${groupName}"]`)];
  if (!buttons.length || !panels.length) return;

  const activate = (targetId) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.tabTarget === targetId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== targetId;
    });
    if (groupName === 'main-results') {
      const filterBar = document.querySelector('#results-family-filter');
      if (filterBar) filterBar.hidden = targetId === 'res-paper-img';
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => activate(btn.dataset.tabTarget));
  });

  // Initialize to whichever button is marked active, or the first button
  const initial = buttons.find((b) => b.classList.contains('active')) || buttons[0];
  activate(initial.dataset.tabTarget);
});

// 2. Method Family Highlight / Dimming Filter in Main Results Explorer
const familyButtons = [...document.querySelectorAll('[data-family-filter]')];
if (familyButtons.length) {
  familyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const fam = btn.dataset.familyFilter;
      familyButtons.forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('#results-explorer tbody tr[data-family]').forEach((row) => {
        const match = fam === 'all' || row.dataset.family === fam;
        row.classList.toggle('dimmed', !match);
      });
    });
  });
}

// 3. Sortable Academic Data Tables (keeps reference rows pinned at top)
document.querySelectorAll('table.sortable-table').forEach((table) => {
  const headers = [...table.querySelectorAll('thead th.sortable')];
  const tbody = table.querySelector('tbody');
  if (!tbody || !headers.length) return;

  // Store original method order for effortless reset
  [...tbody.querySelectorAll('tr')].forEach((tr, idx) => {
    tr.dataset.origIndex = String(idx);
  });

  headers.forEach((th) => {
    th.addEventListener('click', () => {
      const colIdx = th.cellIndex;
      const currentDir = th.dataset.sortDir || '';
      const nextDir = currentDir === 'desc' ? 'asc' : currentDir === 'asc' ? '' : 'desc';

      headers.forEach((h) => delete h.dataset.sortDir);
      if (nextDir) th.dataset.sortDir = nextDir;

      const allRows = [...tbody.querySelectorAll('tr')];
      const refRows = allRows.filter((r) => r.classList.contains('ref-row'));
      const methodRows = allRows.filter((r) => !r.classList.contains('ref-row'));

      if (!nextDir) {
        methodRows.sort((a, b) => Number(a.dataset.origIndex) - Number(b.dataset.origIndex));
      } else {
        methodRows.sort((a, b) => {
          const cellA = a.cells[colIdx];
          const cellB = b.cells[colIdx];
          const valA = parseFloat(cellA?.dataset.val ?? cellA?.textContent ?? '0');
          const valB = parseFloat(cellB?.dataset.val ?? cellB?.textContent ?? '0');
          if (Number.isNaN(valA) || Number.isNaN(valB)) return 0;
          return nextDir === 'desc' ? valB - valA : valA - valB;
        });
      }

      [...refRows, ...methodRows].forEach((r) => tbody.appendChild(r));
    });
  });
});

// 4. Copy Buttons (Quick-Start CLI & BibTeX Citation)
async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    textarea.remove();
    return ok;
  }
}

const copyCliBtn = document.querySelector('#copy-cli-btn');
copyCliBtn?.addEventListener('click', async () => {
  const activeCodePanel = document.querySelector('[data-tab-panel="cli"]:not([hidden]) code');
  if (!activeCodePanel) return;
  const ok = await copyTextToClipboard(activeCodePanel.textContent.trim());
  const prev = copyCliBtn.textContent;
  copyCliBtn.textContent = ok ? 'Copied!' : 'Select code below';
  setTimeout(() => {
    copyCliBtn.textContent = prev;
  }, 2200);
});

const copyBibBtn = document.querySelector('#copy-bibtex');
const copyStatus = document.querySelector('#copy-status');
let bibTimer;
copyBibBtn?.addEventListener('click', async () => {
  const code = document.querySelector('#bibtex-code')?.textContent.trim() || '';
  const ok = await copyTextToClipboard(code);
  clearTimeout(bibTimer);
  const label = copyBibBtn.querySelector('span');
  if (label) label.textContent = ok ? 'Copied!' : 'Copy';
  if (copyStatus) {
    copyStatus.textContent = ok
      ? 'Placeholder note copied — BibTeX entry will be updated upon arXiv release.'
      : 'BibTeX entry coming soon upon arXiv release.';
  }
  bibTimer = setTimeout(() => {
    if (label) label.textContent = 'Copy';
    if (copyStatus) copyStatus.textContent = '';
  }, 3800);
});

// 5. Accessible High-Resolution Figure Lightbox (<dialog>)
const dialog = document.querySelector('#figure-dialog');
if (dialog && typeof dialog.showModal === 'function') {
  const dialogTitle = dialog.querySelector('#dialog-title');
  const dialogImg = dialog.querySelector('#dialog-img');
  const dialogCaption = dialog.querySelector('#dialog-caption');
  const dialogPng = dialog.querySelector('#dialog-open-png');
  const dialogPdf = dialog.querySelector('#dialog-open-pdf');
  const dialogBody = dialog.querySelector('.dialog-body');
  let lastTrigger = null;

  document.querySelectorAll('[data-zoom]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      lastTrigger = link;
      const img = link.querySelector('img');
      dialogTitle.textContent = link.dataset.title || 'Paper Figure';
      dialogImg.src = link.getAttribute('href');
      dialogImg.alt = img ? img.alt : '';
      dialogCaption.textContent = link.dataset.caption || '';
      dialogPng.href = link.getAttribute('href');
      if (link.dataset.pdf) {
        dialogPdf.href = link.dataset.pdf;
        dialogPdf.hidden = false;
      } else {
        dialogPdf.hidden = true;
      }
      dialog.showModal();
      document.body.classList.add('modal-open');
      dialogBody?.scrollTo(0, 0);
    });
  });

  dialog.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    lastTrigger?.focus({ preventScroll: true });
  });
}

// 6. Sticky Navigation Active Section Highlighting
const navAnchors = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const observedSections = navAnchors
  .map((a) => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && observedSections.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
      });
    },
    { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
  );
  observedSections.forEach((sec) => io.observe(sec));
}
