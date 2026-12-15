const filters = document.querySelector('.filters');
const groups = [...document.querySelectorAll('.publication-year')];
const papers = [...document.querySelectorAll('.paper')];
const status = document.querySelector('#filter-status');

filters.addEventListener('click', (event) => {
  const control = event.target.closest('button[data-filter]');
  if (!control) return;

  const filter = control.dataset.filter;
  filters.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button === control));
  });

  for (const paper of papers) {
    const matches = filter === 'first' ? paper.dataset.first === 'true' : paper.dataset.type === filter;
    paper.hidden = filter !== 'all' && !matches;
  }

  for (const group of groups) {
    group.hidden = !group.querySelector('.paper:not([hidden])');
  }

  const shown = papers.filter((paper) => !paper.hidden).length;
  status.textContent = `${shown} ${shown === 1 ? 'publication' : 'publications'} shown.`;
});

filters.hidden = false;
