function formatCurrency(number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(number);
}

function formatNumber(number) {
  return Number(number).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  });
}

function getUpliftPercent(improvementPercent, scenario) {
  const upliftTable = {
    conservative: {
      slight: 2.5,
      moderate: 5,
      major: 8
    },
    balanced: {
      slight: 5,
      moderate: 9,
      major: 15
    },
    aggressive: {
      slight: 8,
      moderate: 15,
      major: 25
    }
  };

  let level = "slight";

  if (improvementPercent >= 50) {
    level = "major";
  } else if (improvementPercent >= 30) {
    level = "moderate";
  } else if (improvementPercent >= 10) {
    level = "slight";
  } else {
    return 0;
  }

  return upliftTable[scenario][level];
}

function calculateROI() {
  const leads = Number(document.getElementById("leads").value) || 0;
  const closeRate = Number(document.getElementById("closeRate").value) || 0;
  const dealValue = Number(document.getElementById("dealValue").value) || 0;
  const currentResponse = Number(document.getElementById("currentResponse").value) || 1;
  const targetResponse = Number(document.getElementById("targetResponse").value) || 1;
  const scenario = document.getElementById("scenario").value;

  let improvementPercent = 0;

  if (currentResponse > 0 && targetResponse > 0 && targetResponse < currentResponse) {
    improvementPercent = ((currentResponse - targetResponse) / currentResponse) * 100;
  }

  const upliftPercent = getUpliftPercent(improvementPercent, scenario);

  const currentCloseRateDecimal = closeRate / 100;
  const improvedCloseRateDecimal = currentCloseRateDecimal * (1 + upliftPercent / 100);

  const currentDeals = leads * currentCloseRateDecimal;
  const projectedDeals = leads * improvedCloseRateDecimal;
  const extraDeals = projectedDeals - currentDeals;
  const monthlyUpside = extraDeals * dealValue;
  const annualUpside = monthlyUpside * 12;

  const scenarioLabelMap = {
    conservative: "Conservative",
    balanced: "Balanced",
    aggressive: "Aggressive"
  };

  document.getElementById("currentDeals").textContent = formatNumber(currentDeals);
  document.getElementById("projectedDeals").textContent = formatNumber(projectedDeals);
  document.getElementById("extraDeals").textContent = formatNumber(extraDeals);
  document.getElementById("monthlyUpside").textContent = formatCurrency(monthlyUpside);
  document.getElementById("annualUpside").textContent = formatCurrency(annualUpside);
  document.getElementById("upliftLabel").textContent =
    `${scenarioLabelMap[scenario]} scenario applied · ${formatNumber(upliftPercent)}% modeled close-rate uplift`;
}

document.addEventListener("DOMContentLoaded", () => {
  const inputs = document.querySelectorAll("input, select");

  inputs.forEach((input) => {
    input.addEventListener("input", calculateROI);
    input.addEventListener("change", calculateROI);
  });

  calculateROI();
});