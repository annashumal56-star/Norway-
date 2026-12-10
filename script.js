// ===== Меню для смартфонів =====
const burger = document.querySelector('.burger');
const menu = document.querySelector('.menu');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.year').forEach(e => e.textContent = new Date().getFullYear());

// ===== Плавна поява блоків під час прокручування =====
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold: .12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const fmt = v => v.toLocaleString('uk-UA', {maximumFractionDigits: 2});
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== Глобус із виділеною Норвегією =====
const globeSvg = document.getElementById('globe');
if (globeSvg && window.d3 && window.topojson) {
  const svg = d3.select(globeSvg), R = 190;
  const proj = d3.geoOrthographic().scale(R).translate([200, 200]).rotate([-12, -50]).clipAngle(90);
  const path = d3.geoPath(proj);
  svg.append('circle').attr('cx', 200).attr('cy', 200).attr('r', R).attr('fill', '#163A52').attr('stroke', '#8FC1E3').attr('stroke-opacity', .5);
  const grat = svg.append('path').datum(d3.geoGraticule10()).attr('fill', 'none').attr('stroke', '#8FC1E3').attr('stroke-opacity', .15);
  const land = svg.append('g');
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json')
    .then(r => r.json())
    .then(world => {
      const countries = topojson.feature(world, world.objects.countries).features;
      land.selectAll('path').data(countries).join('path')
        .attr('fill', d => d.id === '578' ? '#EAF4FB' : '#2F5E80')
        .attr('stroke', d => d.id === '578' ? '#8EE3C8' : '#163A52')
        .attr('stroke-width', d => d.id === '578' ? 1.5 : .5)
        .style('filter', d => d.id === '578' ? 'drop-shadow(0 0 6px #8EE3C8)' : null);
      land.selectAll('path').filter(d => d.id === '578').raise();
      const draw = () => { grat.attr('d', path); land.selectAll('path').attr('d', path); };
      draw();
      if (!reduceMotion) d3.timer(t => { proj.rotate([-12 + 30 * Math.sin(t / 4000), -50]); draw(); });
    })
    .catch(() => svg.append('text').attr('x', 200).attr('y', 205).attr('text-anchor', 'middle')
      .attr('fill', '#EAF4FB').text('Не вдалося завантажити карту'));
}

// ===== Макроекономічні показники (МВФ, Article IV 2024) =====
const macro = {years: ['2021', '2022', '2023'], rows: [
  {name: 'ВВП, млрд дол. США', v: [503.4, 593.7, 485.3]},
  {name: 'Реальне зростання ВВП, %', v: [3.9, 3.0, 0.5]},
  {name: 'Інфляція (ІСЦ), %', v: [3.5, 5.8, 5.5]},
  {name: 'Безробіття, %', v: [4.4, 3.3, 3.8]},
  {name: 'Державний борг, % ВВП', v: [41.6, 36.3, 44.0]}
]};
const mt = document.getElementById('macro');
if (mt) {
  mt.innerHTML = `<thead><tr><th>Показник</th>${macro.years.map(y => `<th>${y}</th>`).join('')}</tr></thead><tbody>` +
    macro.rows.map(r => `<tr><td>${r.name}</td>${r.v.map(x => `<td>${fmt(x)}</td>`).join('')}</tr>`).join('') + '</tbody>';
}

// ===== Показники економічної безпеки (власний аналіз) =====
const Y10 = (a) => Array.from({length: 10}, (_, i) => String(a + i));
const data = [
  {area: 'Продовольча', name: 'Урожайність зернових, ц/га', years: Y10(2015),
   v: [48.03, 46.52, 45.61, 26.56, 47.1, 46.84, 41.84, 47.28, 27.68, 42.2], avg: '41,96', lim: '[35; 45)', thr: 35,
   lvl: ['Задовільний', 'sat'], trend: 'Спадання, негативна'},
  {area: 'Демографічна', name: 'Тривалість життя жінок, років', years: Y10(2015),
   v: [84.2, 84.2, 84.3, 84.5, 84.7, 84.9, 84.7, 84.2, 84.6, 84.8], avg: '84,51', lim: '[78; ∞)', thr: 78,
   lvl: ['Оптимальний', 'opt'], trend: 'Зростання, позитивна'},
  {area: 'Демографічна', name: 'Тривалість життя чоловіків, років', years: Y10(2015),
   v: [80.5, 80.7, 81, 81.1, 81.3, 81.6, 81.7, 80.9, 81.5, 81.6], avg: '81,19', lim: '[78; ∞)', thr: 78,
   lvl: ['Оптимальний', 'opt'], trend: 'Зростання, позитивна'},
  {area: 'Демографічна', name: 'Смертність немовлят (дівчатка), на 1000', years: Y10(2015),
   v: [2, 1.9, 1.9, 1.8, 1.8, 1.7, 1.7, 1.8, 1.8, 1.8], avg: '1,82', lim: '[0; 4]', thr: 4,
   lvl: ['Оптимальний', 'opt'], trend: 'Спадання, позитивна'},
  {area: 'Демографічна', name: 'Смертність немовлят (хлопчики), на 1000', years: Y10(2015),
   v: [2.4, 2.3, 2.3, 2.2, 2.2, 2.1, 2.1, 2.2, 2.2, 2.3], avg: '2,23', lim: '[0; 4]', thr: 4,
   lvl: ['Оптимальний', 'opt'], trend: 'Спадання, позитивна'},
  {area: 'Зовнішньоекономічна', name: 'Коефіцієнт покриття імпорту експортом', years: Y10(2015),
   v: [1.217, 1.088, 1.139, 1.208, 1.076, 0.979, 1.529, 2.034, 1.497, 1.397], avg: '1,32', lim: '[1,3; 1,5]', thr: 1.3,
   lvl: ['Небезпечний', 'dang'], trend: 'Зростання, негативна'},
  {area: 'Інвестиційно-інноваційна', name: 'Витрати на дослідження і розробки, % ВВП', years: Y10(2014),
   v: [1.704, 1.924, 2.033, 2.082, 2.035, 2.136, 2.244, 1.888, 1.551, 1.851], avg: '1,94', lim: '[1,5; 2)', thr: 2,
   lvl: ['Незадовільний', 'uns'], trend: 'Спадання, негативна'},
  {area: 'Соціальна', name: 'Співвідношення доходів 10 % багатих і бідних', years: Y10(2014),
   v: [6.17, 6.34, 7.22, 6.55, 6.53, 6.59, 6.94, 7.12, 6.29, 6], avg: '6,57', lim: '(6; 7]', thr: 6,
   lvl: ['Критичний', 'crit'], trend: 'Незначне спадання, позитивна'},
  {area: 'Фінансова', name: 'Загальний борг центрального уряду, % ВВП', years: ['1990', '1991', '1992', '1993', '1994'],
   v: [19.92, 18.71, 22.49, 31.75, 30.95], avg: '24,76', lim: '(20; 30]', thr: 30,
   lvl: ['Задовільний', 'sat'], trend: 'Зростання, негативна'}
];

const sum = document.querySelector('#summary tbody');
if (sum) sum.innerHTML = data.map(d => `<tr><td>${d.area}</td><td>${d.name}</td>
  <td>${d.years[0]}–${d.years[d.years.length - 1]}</td><td>${d.avg}</td><td>${d.lim}</td>
  <td class="lvl ${d.lvl[1]}">${d.lvl[0]}</td><td>${d.trend}</td></tr>`).join('');

// ===== Графіки =====
if (window.Chart) {
  Chart.defaults.color = '#A9C2D6';
  Chart.defaults.font.family = 'Manrope, system-ui, sans-serif';
  const grid = {color: 'rgba(143,193,227,.15)'};

  const mc = document.getElementById('macroChart');
  if (mc) new Chart(mc, {type: 'bar', data: {labels: macro.years,
    datasets: macro.rows.slice(1).map((r, i) => ({label: r.name, data: r.v,
      backgroundColor: ['#8EE3C8', '#F2D28B', '#8FC1E3', '#5E8FB3'][i], borderRadius: 4}))},
    options: {responsive: true, maintainAspectRatio: false, scales: {x: {grid}, y: {grid}}}});

  const canvas = document.getElementById('chart');
  if (canvas) {
    const chips = document.getElementById('chips');
    const note = document.getElementById('chartNote');
    const yt = document.getElementById('yearly');
    let chart;
    const show = i => {
      const d = data[i];
      if (chart) chart.destroy();
      chart = new Chart(canvas, {type: 'line', data: {labels: d.years, datasets: [
        {label: d.name, data: d.v, borderColor: '#EAF4FB', backgroundColor: '#8FC1E3', borderWidth: 2.5, pointRadius: 4, tension: .3,
         fill: {target: 'origin', above: 'rgba(143,193,227,.12)'}},
        {label: 'Порогове значення', data: d.years.map(() => d.thr), borderColor: '#F29B8B', borderDash: [6, 5], borderWidth: 1.5, pointRadius: 0}]},
        options: {responsive: true, maintainAspectRatio: false, scales: {x: {grid}, y: {grid}},
          animation: {duration: reduceMotion ? 0 : 700}}});
      note.textContent = `Рівень: ${d.lvl[0]} (інтервал ${d.lim}). Тенденція: ${d.trend}.`;
      yt.innerHTML = `<tr><th>Рік</th>${d.years.map(y => `<th>${y}</th>`).join('')}</tr>
        <tr><td>Значення</td>${d.v.map(x => `<td>${fmt(x)}</td>`).join('')}</tr>`;
      chips.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i));
    };
    data.forEach((d, i) => {
      const b = document.createElement('button');
      b.textContent = d.name;
      b.onclick = () => show(i);
      chips.appendChild(b);
    });
    show(0);
  }
}
