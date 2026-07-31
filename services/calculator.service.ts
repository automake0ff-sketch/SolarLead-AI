import type { CalculationResult, CalculatorInput } from "@/types";
/** Capa pura y desacoplada: sustituye los factores por datos reales sin tocar la interfaz. */
export function calculateSolarEstimate(input: CalculatorInput): CalculationResult {
  const annualConsumption = input.annualKwh ?? Math.round((input.monthlyBill ?? 120) * 12 / .24);
  const yieldByZone = input.postalCode.startsWith("3") || input.postalCode.startsWith("4") ? 1650 : 1450;
  const coverage = ["Nave", "Negocio"].includes(input.propertyType) ? .72 : .66;
  const recommendedKw = Math.max(2, Math.round(annualConsumption * coverage / yieldByZone * 10) / 10);
  const estimatedProduction = Math.round(recommendedKw * yieldByZone);
  const panels = Math.ceil(recommendedKw / .45);
  const selfConsumption = input.battery ? .78 : .62;
  const annualSavings = Math.round(Math.min(annualConsumption, estimatedProduction) * selfConsumption * .24 + estimatedProduction * (1 - selfConsumption) * .06);
  const investment = recommendedKw * 1150 + (input.battery ? 5000 : 0);
  return { annualConsumption, estimatedProduction, recommendedKw, panels, annualSavings, savings25Years:annualSavings * 25, paybackYears:Math.max(4, Math.round(investment / annualSavings * 10) / 10), co2Reduction:Math.round(estimatedProduction * .23) };
}
