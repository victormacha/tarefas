/* Shindo Competitive — UI helpers (escaping, dates, modal forms, toasts, small components). */
(function () {
  const SC = window.SC, S = SC.store;
  const U = SC.ui = {};
  const t = (k, p) => SC.i18n.t(k, p);
  U.t = t;
  U.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const esc = U.esc;
  const loc = () => (S.lang() === 'pt' ? 'pt-BR' : 'en-GB');
  U.date = (ts) => (ts ? new Date(ts).toLocaleDateString(loc(), { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
  U.dt = (ts) => (ts ? new Date(ts).toLocaleString(loc(), { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
  U.rel = (ts) => {            // "in 2d 4h" / "3h ago"
    const diff = ts - S.now(), a = Math.abs(diff), d = Math.floor(a / 864e5), h = Math.floor((a % 864e5) / 36e5), m = Math.floor((a % 36e5) / 6e4);
    const s = d ? d + 'd ' + h + 'h' : h ? h + 'h ' + m + 'm' : m + 'm';
    return diff >= 0 ? t('time.in', { x: s }) : t('time.ago', { x: s });
  };
  U.region = (id) => { const r = SC.config.regions.find((x) => x.id === id); return r ? t('region.' + id) : '—'; };
  U.regionAbbr = (id) => { const r = SC.config.regions.find((x) => x.id === id); return r ? r.abbr : '—'; };
  U.ctxLabel = (d, ctx) => {
    const p = SC.engine.parse(ctx);
    if (p.cat === 'spec') { const it = SC.engine.specItem(d, ctx); return t('grp.' + p.group + '.one') + ': ' + (it ? it.name : '?'); }
    return t('cat.' + p.cat) + ' ' + p.mode + ' · ' + (p.scope === 'global' ? t('scope.global') : U.regionAbbr(p.scope));
  };
  U.badge = (cls, text) => '<span class="badge ' + cls + '">' + esc(text) + '</span>';
  U.statusBadge = (kind, st) => {
    const map = { pending: 'warn', accepted: 'info', submitted: 'info', refused: 'bad', completed: 'good', cancelled: 'mute',
      pending_confirmation: 'warn', awaiting_evidence: 'warn', under_review: 'info', approved: 'good', rejected: 'bad', disputed: 'bad' };
    return U.badge(map[st] || 'mute', t(kind + '.' + st));
  };
  U.titleLabel = (ti) => (ti.key === 'custom' ? ti.text : t('title.' + ti.key));
  U.titleBadges = (e) => (e && e.titles && e.titles.length ? e.titles.map((ti) => '<span class="chip gold">' + esc(U.titleLabel(ti)) + '</span>').join('') : '');
  U.regionOptions = (sel, withAll) => (withAll ? '<option value="">' + esc(t('all')) + '</option>' : '') + SC.config.regions.map((r) => '<option value="' + r.id + '"' + (r.id === sel ? ' selected' : '') + '>' + esc(t('region.' + r.id)) + '</option>').join('');
  U.empty = (title, text, action) => '<div class="empty"><div class="empty-mark" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 24l5 5 9-11" fill="none" stroke="currentColor" stroke-width="2"/></svg></div><h3>' + esc(title) + '</h3>' + (text ? '<p>' + esc(text) + '</p>' : '') + (action || '') + '</div>';
  U.avatar = (name) => '<span class="avatar" aria-hidden="true">' + esc((name || '?').trim().charAt(0).toUpperCase()) + '</span>';

  /* ---------- toasts ---------- */
  U.toast = (msg, kind) => {
    const box = document.getElementById('toasts'); if (!box) return;
    const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = msg; box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3600);
  };

  /* ---------- modal form builder ----------
     U.form({title, intro, fields:[{name,label,type,options,required,value,hint}], submit, danger, onSubmit(vals)->string|void}) */
  let lastFocus = null;
  U.closeModal = () => { const m = document.getElementById('modal-root'); if (m) m.innerHTML = ''; document.body.classList.remove('modal-open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); };
  U.form = (o) => {
    lastFocus = document.activeElement;
    const field = (f) => {
      const id = 'f_' + f.name, req = f.required ? ' required' : '';
      let ctl = '';
      if (f.type === 'textarea') ctl = '<textarea id="' + id + '" name="' + f.name + '" rows="3"' + req + '>' + esc(f.value || '') + '</textarea>';
      else if (f.type === 'select') ctl = '<select id="' + id + '" name="' + f.name + '"' + req + '>' + (f.options || []).map((op) => '<option value="' + esc(op.v) + '"' + (String(op.v) === String(f.value) ? ' selected' : '') + '>' + esc(op.l) + '</option>').join('') + '</select>';
      else if (f.type === 'checkbox') return '<label class="check"><input type="checkbox" name="' + f.name + '"' + (f.value ? ' checked' : '') + req + '> <span>' + esc(f.label) + '</span></label>' + (f.hint ? '<p class="hint">' + esc(f.hint) + '</p>' : '');
      else ctl = '<input id="' + id + '" name="' + f.name + '" type="' + (f.type || 'text') + '" value="' + esc(f.value == null ? '' : f.value) + '"' + req + (f.list ? ' list="' + f.list + '"' : '') + (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') + (f.maxlength ? ' maxlength="' + f.maxlength + '"' : '') + '>';
      return '<div class="field"><label for="' + id + '">' + esc(f.label) + (f.required ? ' <i>*</i>' : '') + '</label>' + ctl + (f.hint ? '<p class="hint">' + esc(f.hint) + '</p>' : '') + '</div>';
    };
    const root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-back" data-modal-back><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h3 id="modal-title">' + esc(o.title) + '</h3>' +
      (o.intro ? '<p class="modal-intro">' + o.intro + '</p>' : '') +
      '<form novalidate>' + (o.fields || []).map(field).join('') + '<p class="form-error" role="alert" hidden></p>' +
      '<div class="modal-actions"><button type="button" class="btn ghost" data-close>' + esc(t('cancel')) + '</button><button type="submit" class="btn ' + (o.danger ? 'danger' : 'primary') + '">' + esc(o.submit || t('save')) + '</button></div></form></div></div>';
    document.body.classList.add('modal-open');
    const form = root.querySelector('form'), err = root.querySelector('.form-error');
    const first = form.querySelector('input,select,textarea,button'); if (first) first.focus();
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const bad = [...form.querySelectorAll('[required]')].find((el) => (el.type === 'checkbox' ? !el.checked : !String(el.value).trim()));
      if (bad) { err.hidden = false; err.textContent = t('err.required'); bad.focus(); return; }
      const vals = {}; [...form.elements].forEach((el) => { if (!el.name) return; vals[el.name] = el.type === 'checkbox' ? el.checked : (el.type === 'number' ? el.value : el.value.trim()); });
      const r = o.onSubmit ? o.onSubmit(vals) : null;
      if (typeof r === 'string') { err.hidden = false; err.textContent = r; return; }
      U.closeModal();
    });
    return form;
  };
  U.confirm = (title, message, onYes, danger) => U.form({ title, intro: esc(message), fields: [], submit: t('confirm'), danger, onSubmit: () => { onYes(); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.modal-back')) U.closeModal(); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]') || e.target.matches('[data-modal-back]')) U.closeModal();
  });

  /* error key → message */
  U.errMsg = (e) => t('err.' + e.k, e);
  U.errList = (errs) => '<ul class="err-list">' + errs.map((e) => '<li>' + esc(e.until ? t('err.' + e.k, Object.assign({}, e, { until: U.dt(e.until) })) : U.errMsg(e)) + '</li>').join('') + '</ul>';
})();
