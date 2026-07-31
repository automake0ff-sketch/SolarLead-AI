export type PropertyType = "Casa" | "Chalet" | "Nave" | "Negocio";
export type LeadStatus = "Nuevo" | "Contactado" | "Presupuesto enviado" | "Ganado" | "Perdido";
export interface CalculatorInput { name:string; email:string; phone:string; postalCode:string; propertyType:PropertyType; monthlyBill?:number; annualKwh?:number; battery:boolean }
export interface CalculationResult { annualConsumption:number; estimatedProduction:number; recommendedKw:number; panels:number; annualSavings:number; savings25Years:number; paybackYears:number; co2Reduction:number }
export interface Lead extends CalculatorInput { id:string; status:LeadStatus; createdAt:string; result:CalculationResult; notes?:string }
