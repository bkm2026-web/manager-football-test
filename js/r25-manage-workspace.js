/* R25.10.3.2 — presentation only. Existing delegated career actions own all writes. */
(function (root) {
  'use strict';

  const paths = {
    export: '<path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5"/>',
    storage: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v7c0 4 16 4 16 0v-7"/>',
    restart: '<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>',
    delete: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7"/>',
    restore: '<path d="M12 16V4m-4 4 4-4 4 4M5 15v5h14v-5"/>',
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  }

  function render(options) {
    const { tr, esc, button, damaged = false, advancedHtml = '', storageHtml = '', summary = {} } = options;
    const t = (ro, en) => esc(tr(ro, en));
    const name = summary.name || tr('Administrarea carierei', 'Manage career');
    const manager = [summary.manager, summary.country].filter(Boolean).join(' · ');
    const pills = [
      summary.tier != null ? tr('Divizia ', 'Division ') + summary.tier : '',
      summary.season != null ? tr('Sezonul ', 'Season ') + summary.season : '',
      summary.sizeLabel || '',
    ].filter(Boolean).map(value => '<span>' + esc(value) + '</span>').join('');
    const link = (target, label) => '<button type="button" class="r23-btn" data-r251032-page-link="' + target + '">' + esc(label) + '<span aria-hidden="true"> ›</span></button>';
    const card = (kind, title, description, action, extra = '') =>
      '<article class="r251032-manage-action ' + extra + '"><span class="r251032-manage-symbol">' + icon(kind) + '</span><h3>' + esc(title) + '</h3><p>' + esc(description) + '</p>' + action + '</article>';
    const page = (key, title, symbol, content, hidden = true) =>
      '<section class="r251032-manage-page" data-r251032-page="' + key + '" data-r251032-title="' + esc(title) + '" data-r251032-icon="' + symbol + '"' + (hidden ? ' hidden' : '') + '>' + content + '</section>';
    const overviewCards = damaged
      ? card('restore', tr('Copia este indisponibilă', 'Save unavailable'), tr('Verifică opțiunile de recuperare.', 'Review recovery options.'), link('restore', tr('Recuperare', 'Recovery')))
        + card('delete', tr('Eliberează slotul', 'Free this slot'), tr('Șterge numai această copie.', 'Delete only this saved copy.'), button('delete', tr('Șterge', 'Delete')), 'r251032-manage-danger')
      : card('export', tr('Copie de siguranță', 'Back up your career'), tr('Descarcă progresul și istoricul.', 'Download progress and history.'), button('export', tr('Exportă', 'Export'), true))
        + card('storage', tr('Stocare locală', 'Local storage'), summary.sizeLabel || tr('Format, dimensiune și sloturi.', 'Format, size and all three slots.'), link('storage', tr('Detalii', 'Details')))
        + card('restart', tr('Reîncepe cariera', 'Restart your career'), tr('Aceeași identitate; progres nou.', 'Keep your identity; start again.'), button('restart', tr('Reîncepe', 'Restart')))
        + card('delete', tr('Eliberează slotul', 'Free this slot'), tr('Ștergere definitivă, după confirmare.', 'Delete this career after confirmation.'), button('delete', tr('Șterge', 'Delete')), 'r251032-manage-danger');
    const overview = page('overview', tr('Rezumat', 'Overview'), 'home',
      '<div class="r251032-manage-actions">' + overviewCards + '</div><p class="r251032-manage-footnote">' + t('Exportă o copie înainte de restart sau ștergere. Acțiunile afectează numai acest slot.', 'Export a backup before restarting or deleting. Actions affect only this slot.') + '</p>', false);
    const restore = page('restore', tr('Restaurare', 'Restore'), 'restore',
      '<div class="r251032-manage-guide"><span class="r251032-manage-guide-icon">' + icon('restore') + '</span><div><h3>' + t('Restaurează într-un slot liber', 'Restore into an empty slot') + '</h3><p>' + t('Revino în meniul principal, alege „Restaurează” într-un slot liber și selectează copia JSON exportată. Celelalte cariere rămân intacte.', 'Return to the main menu, choose “Restore” in an empty slot and select your exported JSON backup. Other careers remain intact.') + '</p>' + button('close', tr('Meniu principal', 'Main menu')) + '</div></div>'
      + '<div class="r251032-manage-guidance"><h3>' + t('Restart și ștergere', 'Restart and delete') + '</h3><p>' + t('Restartul păstrează managerul, clubul, identitatea vizuală, țara și lotul inițial. Progresul, trofeele, transferurile și meciurile se resetează. Ștergerea eliberează slotul și poate fi recuperată numai dintr-un export.', 'Restart retains your manager, club, visual identity, country and original squad. Progress, trophies, transfers and matches reset. Delete frees the slot; recovery requires an exported backup.') + '</p>' + link('overview', tr('Înapoi la acțiuni', 'Back to actions')) + '</div>');
    return '<section class="r23-card r241-career-controls r251032-manage" data-r251032-damaged="' + damaged + '" tabindex="-1" aria-label="' + t('Administrarea carierei', 'Manage career') + '">'
      + '<header class="r251032-manage-head">'
      + (summary.crestHtml ? '<span class="r251032-manage-crest">' + summary.crestHtml + '</span>' : '')
      + '<div class="r251032-manage-name"><small>' + t('ADMINISTRARE', 'MANAGE CAREER') + (summary.slotId ? ' · ' + t('SLOT ', 'SLOT ') + esc(summary.slotId) : '') + '</small><h2 title="' + esc(name) + '">' + esc(name) + '</h2>' + (manager ? '<p title="' + esc(manager) + '">' + esc(manager) + '</p>' : '') + '</div><div class="r251032-manage-pills">' + pills + '</div></header>'
      + '<div class="r251032-manage-pages" data-r251032-pages="manage">'
      + overview
      + (!damaged && storageHtml ? page('storage', tr('Stocare', 'Storage'), 'storage', storageHtml) : '')
      + (!damaged && advancedHtml ? page('advanced', 'Advanced', 'club', advancedHtml) : '')
      + restore + '</div></section>';
  }

  root.MFWManageWorkspace = Object.freeze({ render });
})(globalThis);
