const rates = {wash: 15000, wash_dry: 20000, wash_iron: 30000};

export function calculateTotal(service, weight, express = false) {
  if (!(weight > 0)) return 0;
  const base = rates[service] * weight;
  const discounted = weight >= 5 ? base * 0.9 : base;
  return Math.round(express ? discounted * 1.3 : discounted);
}
