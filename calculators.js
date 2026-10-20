function formatINR(value) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return '\u20b9' + Math.round(safeValue).toLocaleString('en-IN');
}

function numberFrom(id) {
  return parseFloat(document.getElementById(id)?.value) || 0;
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = formatINR(value);
}

function calculateSip() {
  const monthly = numberFrom('sipMonthly');
  const annualRate = numberFrom('sipRate') / 100;
  const years = numberFrom('sipYears');
  const months = Math.max(0, Math.round(years * 12));
  const monthlyRate = annualRate / 12;
  const invested = monthly * months;
  const futureValue = monthlyRate === 0
    ? invested
    : monthly * ((((1 + monthlyRate) ** months) - 1) / monthlyRate) * (1 + monthlyRate);

  setText('sipFuture', futureValue);
  setText('sipInvested', invested);
  setText('sipReturns', futureValue - invested);
}

function calculateLumpsum() {
  const amount = numberFrom('lumpAmount');
  const annualRate = numberFrom('lumpRate') / 100;
  const years = numberFrom('lumpYears');
  const futureValue = amount * ((1 + annualRate) ** years);

  setText('lumpFuture', futureValue);
  setText('lumpInvested', amount);
  setText('lumpGain', futureValue - amount);
}

function calculateMutualFund() {
  const amount = numberFrom('mfAmount');
  const annualRate = numberFrom('mfRate') / 100;
  const years = Math.max(0, numberFrom('mfYears'));
  const futureValue = amount * ((1 + annualRate) ** years);

  setText('mfFuture', futureValue);
  setText('mfInvested', amount);
  setText('mfReturns', futureValue - amount);
}

function resetMutualFund() {
  document.getElementById('mfAmount').value = 100000;
  document.getElementById('mfRate').value = 12;
  document.getElementById('mfYears').value = 10;
  calculateMutualFund();
}

function calculateCapitalGain() {
  const sale = numberFrom('gainSale');
  const cost = numberFrom('gainCost');
  const expenses = numberFrom('gainExpenses');
  const exemption = numberFrom('gainExemption');
  const taxRate = numberFrom('gainTaxRate') / 100;
  const grossGain = Math.max(0, sale - cost - expenses);
  const taxableGain = Math.max(0, grossGain - exemption);
  const estimatedTax = taxableGain * taxRate;

  setText('gainGross', grossGain);
  setText('gainTaxable', taxableGain);
  setText('gainTax', estimatedTax);
}

function calculateRetirement() {
  const currAge = numberFrom('retCurrAge');
  const retAge = numberFrom('retRetAge');
  const currSavings = numberFrom('retCurrSavings');
  const targetCorpus = numberFrom('retTargetCorpus');
  const annualSavings = numberFrom('retAnnualSavings');
  const annualRate = numberFrom('retRate') / 100;
  const inflationRate = numberFrom('retInflation') / 100;

  const yearsToRet = Math.max(0, retAge - currAge);

  const adjustedTargetCorpus = targetCorpus * ((1 + inflationRate) ** yearsToRet);
  const futureCurrentSavings = currSavings * ((1 + annualRate) ** yearsToRet);

  let futureAnnualSavings = 0;
  if (annualRate === 0) {
    futureAnnualSavings = annualSavings * yearsToRet;
  } else {
    futureAnnualSavings = annualSavings * ((((1 + annualRate) ** yearsToRet) - 1) / annualRate) * (1 + annualRate);
  }

  const totalCorpus = futureCurrentSavings + futureAnnualSavings;
  const totalInvested = currSavings + (annualSavings * yearsToRet);
  const growth = totalCorpus - totalInvested;
  const shortfall = Math.max(0, adjustedTargetCorpus - totalCorpus);

  let requiredMonthlySip = 0;
  if (shortfall > 0) {
    const months = yearsToRet * 12;
    const monthlyRate = annualRate / 12;
    if (monthlyRate === 0) {
      requiredMonthlySip = shortfall / months;
    } else {
      requiredMonthlySip = shortfall / ((((1 + monthlyRate) ** months) - 1) / monthlyRate * (1 + monthlyRate));
    }
  }

  const statusElement = document.getElementById('retStatus');
  if (statusElement) {
    if (shortfall > 0) {
      statusElement.textContent = 'Shortfall ⚠️';
      statusElement.className = 'text-red-600';
    } else {
      statusElement.textContent = 'On Track ✓';
      statusElement.className = 'text-green-600';
    }
  }

  setText('retCorpus', totalCorpus);
  setText('retAdjustedTarget', adjustedTargetCorpus);
  setText('retShortfall', shortfall);
  setText('retInvested', totalInvested);
  setText('retGrowth', growth);
  setText('retReqSip', requiredMonthlySip);
}

window.addEventListener('DOMContentLoaded', () => {
  calculateSip();
  calculateLumpsum();
  if (document.getElementById('mfAmount')) calculateMutualFund();
  calculateCapitalGain();
  calculateRetirement();
  
});





function checkNriStatus() {
  const citizenship = document.getElementById('nriCitizenship').value;
  const country = document.getElementById('nriCountry').value.trim();
  const yearsOutsideIndia = numberFrom('nriYears');
  const incomeSource = document.getElementById('nriIncomeSource').value;

  const daysStayed = numberFrom('nriDaysInIndia');
  const incomeInIndia = numberFrom('nriIncomeIndia');

  const statusEl = document.getElementById('nriStatus');
  const detailEl = document.getElementById('nriStatusDetail');
  const accountEl = document.getElementById('nriAccountType');
  const taxEl = document.getElementById('nriTaxInfo');

  statusEl.textContent = '--';
  detailEl.innerHTML = '';
  accountEl.innerHTML = '';
  taxEl.innerHTML = '';

  if (!citizenship || !country || !incomeSource) {
    detailEl.innerHTML =
      '<span class="text-red-600">Please complete all fields.</span>';
    return;
  }

  let status = '';
  let detail = '';
  let account = '';
  let tax = '';

  if (citizenship === 'indian') {

    const residentThreshold = 182;
    const minimumDaysForPreviousYearsRule = 60;
    const hasFourYearsOutside = yearsOutsideIndia >= 4;
    const residentByStay = daysStayed >= residentThreshold;
    const residentByRule = daysStayed >= minimumDaysForPreviousYearsRule && !hasFourYearsOutside;

    if (residentByStay || residentByRule) {

      status = 'Resident Indian';

      detail = `
        <strong>Resident Status</strong><br>
        You stayed in India for <strong>${daysStayed}</strong> days during the financial year.
        This generally means you qualify as a resident for the current financial year.
      `;

      account = `
        <strong>Recommended Account:</strong><br>
        Resident Savings / Current Account
      `;

      tax = `
        <strong>Tax Treatment:</strong><br>
        Global income may become taxable in India subject to residential status provisions.
      `;

      statusEl.className = 'text-red-600 text-2xl';

    } else {

      status = 'NRI';

      detail = `
        <strong>Non-Resident Indian (Indicative)</strong><br>
        Stayed in India for <strong>${daysStayed}</strong> days during the year
        and has had at least <strong>${yearsOutsideIndia}</strong> years abroad.
        Currently residing in <strong>${country}</strong>.
      `;

      if (incomeSource === 'foreign') {

        account = `
          <strong>Recommended Account:</strong><br>
          NRE Account
          <br><small>Ideal for overseas salary and foreign earnings.</small>
        `;

        tax = `
          <strong>Tax Treatment:</strong><br>
          Indian-source income taxable in India.
          Overseas income generally not taxable in India while qualifying as NRI.
        `;

      } else if (incomeSource === 'india') {

        account = `
          <strong>Recommended Account:</strong><br>
          NRO Account
          <br><small>Suitable for rent, dividends and other Indian income.</small>
        `;

        tax = `
          <strong>Tax Treatment:</strong><br>
          Indian income taxable in India and may attract TDS.
        `;

      } else {

        account = `
          <strong>Recommended Account Structure:</strong><br>
          NRE + NRO Accounts
          <br><small>Best for managing both foreign and Indian income streams.</small>
        `;

        tax = `
          <strong>Tax Treatment:</strong><br>
          Indian income taxable in India.
          Foreign income generally outside Indian tax scope while NRI status continues.
        `;
      }

      statusEl.className = 'text-green-600 text-2xl';
    }

  } else if (citizenship === 'foreign') {

    status = 'Foreign Citizen';

    detail = `
      Foreign national residing in <strong>${country}</strong>
      with Indian connections or investments.
    `;

    account = `
      <strong>Possible Accounts:</strong><br>
      NRO / permitted non-resident banking arrangements.
    `;

    tax = `
      Taxability depends on Indian-source income and DTAA eligibility.
    `;

    statusEl.className = 'text-blue-600 text-2xl';

  } else if (citizenship === 'pio') {

    status = 'PIO / OCI';

    detail = `
      Person of Indian Origin / OCI residing in
      <strong>${country}</strong>.
    `;

    account = `
      <strong>Recommended Account:</strong><br>
      NRE and/or NRO Account.
    `;

    tax = `
      Tax treatment broadly similar to NRI rules subject to residency status.
    `;

    statusEl.className = 'text-purple-600 text-2xl';
  }

  statusEl.textContent = status;
  detailEl.innerHTML = detail;
  accountEl.innerHTML = account;
  taxEl.innerHTML = tax;
}
