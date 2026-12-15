const numberFormat = new Intl.NumberFormat('en');
const scholarDataUrl = 'https://raw.githubusercontent.com/Wankim99/wankim99.github.io/main/scholar-citations.json';

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function drawChart(container, series) {
  const peak = Math.max(1, ...series.map(({ count }) => count));
  const step = peak <= 12 ? 2 : 10 ** Math.floor(Math.log10(peak)) / 2;
  const limit = Math.ceil(peak / step) * step;

  const plot = element('div', 'chart-plot');
  const axis = element('div', 'chart-axis');
  axis.setAttribute('aria-hidden', 'true');
  axis.append(...[limit, limit / 2, 0].map((tick) => element('span', 'chart-tick', numberFormat.format(tick))));

  const columns = element('ul', 'chart-columns');
  columns.setAttribute('role', 'list');
  columns.style.setProperty('--columns-min-width', `${series.length * 2.45}rem`);
  for (const { year, count } of series) {
    const value = numberFormat.format(count);
    const column = element('li', 'chart-column');
    column.setAttribute('aria-label', `${year}: ${value}`);

    const track = element('div', 'chart-track');
    track.setAttribute('aria-hidden', 'true');
    const bar = element('span', 'chart-bar');
    bar.style.setProperty('--bar-height', `${100 * count / limit}%`);
    track.append(element('span', 'chart-value', value), bar);

    const label = element('span', 'chart-year', year);
    label.setAttribute('aria-hidden', 'true');
    column.append(track, label);
    columns.append(column);
  }

  plot.append(axis, columns);
  container.replaceChildren(plot);
}

function isCitationSnapshot(data) {
  return data && typeof data.asOf === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.asOf)
    && Number.isSafeInteger(data.total) && data.total >= 0
    && Array.isArray(data.years) && data.years.length > 0
    && data.years.every((item, index, years) => item
      && Number.isInteger(item.year) && item.year >= 1900 && item.year <= 2200
      && Number.isSafeInteger(item.count) && item.count >= 0
      && (index === 0 || item.year > years[index - 1].year))
    && data.years.reduce((sum, item) => sum + item.count, 0) <= data.total;
}

for (const chart of document.querySelectorAll('.metric-chart')) {
  drawChart(chart, JSON.parse(chart.dataset.series));
}

async function loadScholarSnapshot() {
  const response = await fetch(scholarDataUrl, { signal: AbortSignal.timeout(7000) });
  if (!response.ok) return;
  const snapshot = await response.json();
  if (!isCitationSnapshot(snapshot)) return;

  const card = document.querySelector('#citation-metrics');
  const date = card.querySelector('time');
  if (snapshot.asOf < date.dateTime) return;

  card.querySelector('.metric-total strong').textContent = numberFormat.format(snapshot.total);
  date.dateTime = snapshot.asOf;
  date.textContent = snapshot.asOf;
  drawChart(card.querySelector('.metric-chart'), snapshot.years);
}

// Keep the snapshot shown in the page if the repository is unavailable.
loadScholarSnapshot().catch(() => {});
