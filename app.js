/* ============================================
   FuelIQ — App Logic
   ============================================ */

// ---- UTILS ----
const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const fmtNum = (n) => Math.round(n).toLocaleString('en-IN');
const get = (id) => document.getElementById(id);

// ---- NAVIGATION ----
function scrollToCalc() {
  get('calculator').scrollIntoView({ behavior: 'smooth' });
}

function nextStep(stepNum) {
  // Validate current step before advancing
  if (stepNum > 1 && !validateStep(stepNum - 1)) return;

  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.step-btn').forEach(b => b.classList.remove('active'));
  get(`step-${stepNum}`).classList.add('active');
  document.querySelector(`[data-step="${stepNum}"]`).classList.add('active');
  get('calculator').scrollIntoView({ behavior: 'smooth' });
}

function validateStep(step) {
  if (step === 1) {
    const km = parseFloat(get('daily_km').value);
    if (!km || km <= 0) { alert('Please enter your daily distance.'); return false; }
  }
  if (step === 2) {
    const fields = ['diesel_price', 'diesel_mileage', 'petrol_price', 'petrol_mileage', 'ev_tariff', 'ev_efficiency'];
    for (let f of fields) {
      if (!parseFloat(get(f).value)) {
        alert('Please fill in all fuel & energy fields.');
        return false;
      }
    }
  }
  return true;
}

// ---- STEP BUTTONS ----
document.querySelectorAll('.step-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const step = parseInt(btn.dataset.step);
    nextStep(step);
  });
});

// ---- TOGGLE GROUP ----
document.querySelectorAll('.toggle-group').forEach(group => {
  group.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
});

// ---- SLIDERS ----
function bindSlider(id, displayId, suffix) {
  const el = get(id);
  const disp = get(displayId);
  el.addEventListener('input', () => { disp.textContent = el.value + ' ' + suffix; });
}
bindSlider('drive_days', 'drive_days_val', 'days');
bindSlider('ownership_years', 'ownership_years_val', 'years');
bindSlider('depreciation', 'depreciation_val', '%');

// ---- GATHER INPUTS ----
function gatherInputs() {
  return {
    dailyKm: parseFloat(get('daily_km').value) || 40,
    driveDays: parseInt(get('drive_days').value) || 5,
    driveType: document.querySelector('#drive_type .toggle-btn.active')?.dataset.val || 'mixed',

    dieselFuelPrice: parseFloat(get('diesel_price').value) || 90,
    dieselMileage: parseFloat(get('diesel_mileage').value) || 18,
    petrolFuelPrice: parseFloat(get('petrol_price').value) || 100,
    petrolMileage: parseFloat(get('petrol_mileage').value) || 14,
    evTariff: parseFloat(get('ev_tariff').value) || 8,
    evEfficiency: parseFloat(get('ev_efficiency').value) || 6,

    dieselVehiclePrice: parseFloat(get('diesel_price_v').value) || 1200000,
    dieselInsurance: parseFloat(get('diesel_insurance').value) || 25000,
    dieselMaintenance: parseFloat(get('diesel_maintenance').value) || 18000,

    petrolVehiclePrice: parseFloat(get('petrol_price_v').value) || 1100000,
    petrolInsurance: parseFloat(get('petrol_insurance').value) || 22000,
    petrolMaintenance: parseFloat(get('petrol_maintenance').value) || 14000,

    evVehiclePrice: parseFloat(get('ev_price_v').value) || 1800000,
    evInsurance: parseFloat(get('ev_insurance').value) || 30000,
    evMaintenance: parseFloat(get('ev_maintenance').value) || 8000,

    ownershipYears: parseInt(get('ownership_years').value) || 5,
    depreciationRate: parseInt(get('depreciation').value) / 100 || 0.15,
  };
}

// ---- CALCULATE ----
function calculate() {
  if (!validateStep(3)) return;

  const inp = gatherInputs();

  // Annual distance
  const annualKm = inp.dailyKm * inp.driveDays * 52;

  // Driving type efficiency factor
  const effFactor = { city: 0.85, highway: 1.1, mixed: 1.0 }[inp.driveType];

  // Fuel costs per year
  const dieselFuelAnnual = (annualKm / (inp.dieselMileage * effFactor)) * inp.dieselFuelPrice;
  const petrolFuelAnnual = (annualKm / (inp.petrolMileage * effFactor)) * inp.petrolFuelPrice;
  const evFuelAnnual = (annualKm / (inp.evEfficiency * effFactor)) * inp.evTariff;

  // Depreciation (annual, straight-line approximation using reducing balance average)
  const dieselDeprAnnual = inp.dieselVehiclePrice * inp.depreciationRate;
  const petrolDeprAnnual = inp.petrolVehiclePrice * inp.depreciationRate;
  const evDeprAnnual = inp.evVehiclePrice * (inp.depreciationRate * 0.9); // EVs slightly less

  // Total annual cost (excl. depreciation in "annual running" but show separately)
  const dieselAnnual = dieselFuelAnnual + inp.dieselInsurance + inp.dieselMaintenance;
  const petrolAnnual = petrolFuelAnnual + inp.petrolInsurance + inp.petrolMaintenance;
  const evAnnual = evFuelAnnual + inp.evInsurance + inp.evMaintenance;

  // Total annual with depreciation
  const dieselTotal = dieselAnnual + dieselDeprAnnual;
  const petrolTotal = petrolAnnual + petrolDeprAnnual;
  const evTotal = evAnnual + evDeprAnnual;

  // CO2 (kg/year) - approximate emission factors
  const dieselCO2 = annualKm * 0.171;  // 171g/km
  const petrolCO2 = annualKm * 0.192;  // 192g/km
  const evCO2 = annualKm * 0.05;       // ~50g/km (India grid average)

  const results = {
    inp,
    annualKm,
    diesel: {
      label: 'Diesel',
      fuel: dieselFuelAnnual,
      insurance: inp.dieselInsurance,
      maintenance: inp.dieselMaintenance,
      depreciation: dieselDeprAnnual,
      annual: dieselAnnual,
      total: dieselTotal,
      co2: dieselCO2,
    },
    petrol: {
      label: 'Petrol',
      fuel: petrolFuelAnnual,
      insurance: inp.petrolInsurance,
      maintenance: inp.petrolMaintenance,
      depreciation: petrolDeprAnnual,
      annual: petrolAnnual,
      total: petrolTotal,
      co2: petrolCO2,
    },
    ev: {
      label: 'Electric',
      fuel: evFuelAnnual,
      insurance: inp.evInsurance,
      maintenance: inp.evMaintenance,
      depreciation: evDeprAnnual,
      annual: evAnnual,
      total: evTotal,
      co2: evCO2,
    }
  };

  renderResults(results);
}

// ---- RENDER RESULTS ----
function renderResults(r) {
  const { diesel, petrol, ev, inp } = r;
  const years = inp.ownershipYears;

  // Show results section
  get('results').classList.remove('hidden');
  get('results').scrollIntoView({ behavior: 'smooth' });

  // Determine winner (lowest total annual cost including depreciation)
  const winner = [diesel, petrol, ev].reduce((a, b) => a.total < b.total ? a : b);

  // WINNER BANNER
  const winnerEmoji = { Diesel: '⛽', Petrol: '🔴', Electric: '⚡' }[winner.label];
  get('winner-banner').innerHTML = `
    <span>${winnerEmoji}</span>
    <span>${winner.label} is your most cost-effective option — saving you ${fmt(Math.abs(r[winner === diesel ? 'petrol' : winner === petrol ? 'diesel' : 'diesel'].total - winner.total))} vs the nearest alternative annually.</span>
  `;

  // RESULT CARDS
  const cards = get('result-cards');
  cards.innerHTML = '';
  const vehicles = [
    { key: 'diesel', cls: 'diesel', emoji: '⛽', data: diesel },
    { key: 'petrol', cls: 'petrol', emoji: '🔴', data: petrol },
    { key: 'ev', cls: 'ev', emoji: '⚡', data: ev },
  ];

  vehicles.forEach(({ cls, emoji, data }) => {
    const isWinner = data === winner;
    cards.innerHTML += `
      <div class="result-card ${cls} ${isWinner ? 'winner' : ''}">
        ${isWinner ? '<div class="winner-badge">BEST VALUE</div>' : ''}
        <div class="result-label">ANNUAL COST</div>
        <div class="result-type">${emoji} ${data.label}</div>
        <div class="result-annual">${fmt(data.total)}</div>
        <div class="result-annual-label">per year (incl. depreciation)</div>
        <div class="result-breakdown">
          <div class="breakdown-row"><span>⛽ Energy</span><span>${fmt(data.fuel)}</span></div>
          <div class="breakdown-row"><span>🛡 Insurance</span><span>${fmt(data.insurance)}</span></div>
          <div class="breakdown-row"><span>🔧 Maintenance</span><span>${fmt(data.maintenance)}</span></div>
          <div class="breakdown-row"><span>📉 Depreciation</span><span>${fmt(data.depreciation)}</span></div>
        </div>
      </div>
    `;
  });

  // BAR CHART
  renderBarChart(r);

  // PROJECTION CHART
  renderProjectionChart(r);

  // CO2
  renderCO2(r);
}

// ---- BAR CHART ----
function renderBarChart(r) {
  const { diesel, petrol, ev } = r;
  const categories = [
    { label: 'Energy Cost', d: diesel.fuel, p: petrol.fuel, e: ev.fuel },
    { label: 'Insurance', d: diesel.insurance, p: petrol.insurance, e: ev.insurance },
    { label: 'Maintenance', d: diesel.maintenance, p: petrol.maintenance, e: ev.maintenance },
    { label: 'Depreciation', d: diesel.depreciation, p: petrol.depreciation, e: ev.depreciation },
  ];

  const maxVal = Math.max(...categories.flatMap(c => [c.d, c.p, c.e]));
  const chart = get('bar-chart');
  chart.innerHTML = '';

  categories.forEach((cat, i) => {
    const rows = [
      { cls: 'diesel', label: 'Diesel', val: cat.d },
      { cls: 'petrol', label: 'Petrol', val: cat.p },
      { cls: 'ev', label: 'Electric', val: cat.e },
    ];
    const group = document.createElement('div');
    group.style.marginBottom = '24px';
    group.innerHTML = `<div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);letter-spacing:2px;margin-bottom:8px;text-transform:uppercase;">${cat.label}</div>`;

    rows.forEach((row, ri) => {
      const pct = (row.val / maxVal) * 100;
      const isLight = pct > 55;
      group.innerHTML += `
        <div class="bar-row" style="animation-delay:${(i * 3 + ri) * 0.06}s">
          <div class="bar-label">${row.label}</div>
          <div class="bar-track">
            <div class="bar-fill ${row.cls}" data-width="${pct}" style="width:0%">
              <span class="bar-amount ${isLight ? '' : 'light'}">${fmt(row.val)}</span>
            </div>
          </div>
        </div>
      `;
    });

    chart.appendChild(group);
  });

  // Animate bars after a tick
  setTimeout(() => {
    document.querySelectorAll('.bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.width + '%';
    });
  }, 100);
}

// ---- PROJECTION CHART (SVG) ----
function renderProjectionChart(r) {
  const { diesel, petrol, ev, inp } = r;
  const years = inp.ownershipYears;
  const container = get('projection-chart');

  // Build year-by-year cumulative cost
  const buildData = (vehicle, vehiclePrice) => {
    const pts = [];
    let cumulative = vehiclePrice; // purchase price upfront
    for (let y = 0; y <= years; y++) {
      if (y === 0) { pts.push(vehiclePrice); continue; }
      cumulative += vehicle.annual + vehicle.depreciation;
      pts.push(cumulative);
    }
    return pts;
  };

  const dieselData = buildData(diesel, inp.dieselVehiclePrice);
  const petrolData = buildData(petrol, inp.petrolVehiclePrice);
  const evData = buildData(ev, inp.evVehiclePrice);

  const allVals = [...dieselData, ...petrolData, ...evData];
  const maxV = Math.max(...allVals);
  const minV = 0;

  const W = 600, H = 220, PAD_L = 80, PAD_R = 24, PAD_T = 20, PAD_B = 40;
  const chartW = W - PAD_L - PAD_R;
  const chartH = H - PAD_T - PAD_B;

  const xScale = (i) => PAD_L + (i / years) * chartW;
  const yScale = (v) => PAD_T + chartH - ((v - minV) / (maxV - minV)) * chartH;

  const pathFor = (data) =>
    data.map((v, i) => `${i === 0 ? 'M' : 'L'}${xScale(i).toFixed(1)},${yScale(v).toFixed(1)}`).join(' ');

  const dotsFor = (data, cls) =>
    data.map((v, i) => `<circle class="proj-dot ${cls}" cx="${xScale(i).toFixed(1)}" cy="${yScale(v).toFixed(1)}"/>`).join('');

  // Y-axis labels
  const yLabels = [0, 0.25, 0.5, 0.75, 1].map(f => {
    const v = minV + f * (maxV - minV);
    const y = yScale(v);
    return `
      <line class="proj-grid-line" x1="${PAD_L}" y1="${y.toFixed(1)}" x2="${W - PAD_R}" y2="${y.toFixed(1)}"/>
      <text class="proj-label" x="${PAD_L - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">₹${(v / 100000).toFixed(0)}L</text>
    `;
  }).join('');

  const xLabels = Array.from({ length: years + 1 }, (_, i) =>
    `<text class="proj-label" x="${xScale(i).toFixed(1)}" y="${H - 8}" text-anchor="middle">Yr ${i}</text>`
  ).join('');

  container.innerHTML = `
    <div class="proj-inner">
      <svg class="proj-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
        ${yLabels}
        ${xLabels}
        <path class="proj-line diesel" d="${pathFor(dieselData)}"/>
        <path class="proj-line petrol" d="${pathFor(petrolData)}"/>
        <path class="proj-line ev" d="${pathFor(evData)}"/>
        ${dotsFor(dieselData, 'diesel')}
        ${dotsFor(petrolData, 'petrol')}
        ${dotsFor(evData, 'ev')}
      </svg>
    </div>
  `;
}

// ---- CO2 SECTION ----
function renderCO2(r) {
  const { diesel, petrol, ev } = r;
  const co2Cards = get('co2-cards');
  const minCO2 = Math.min(diesel.co2, petrol.co2, ev.co2);
  const vehicles = [
    { cls: 'diesel', emoji: '⛽', label: 'Diesel', co2: diesel.co2 },
    { cls: 'petrol', emoji: '🔴', label: 'Petrol', co2: petrol.co2 },
    { cls: 'ev', emoji: '⚡', label: 'Electric', co2: ev.co2 },
  ];

  co2Cards.innerHTML = vehicles.map(v => `
    <div class="co2-card ${v.cls}">
      <div class="co2-icon">${v.emoji}</div>
      <div class="co2-type">${v.label}</div>
      <div class="co2-val">${fmtNum(v.co2 / 1000)} kg</div>
      <div class="co2-unit">CO₂ per year</div>
      ${v.co2 === minCO2 ? '<div style="margin-top:12px;font-family:var(--font-mono);font-size:0.65rem;letter-spacing:2px;color:var(--accent-ev);border:1px solid var(--accent-ev);padding:4px 10px;display:inline-block;">CLEANEST</div>' : ''}
    </div>
  `).join('');
}

// ---- RECALCULATE ----
function recalculate() {
  get('results').classList.add('hidden');
  nextStep(1);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
