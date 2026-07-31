import type { Lead } from "@/types";
/** Usar solo desde una route handler con OPENAI_API_KEY. */
export function commercialEmailPrompt(lead: Lead) { return `Redacta un email comercial breve y amable para ${lead.name}. Su ahorro estimado es ${lead.result.annualSavings} €/año. Invítale a agendar una visita técnica.`; }
export function whatsappMessage(lead: Lead) { return `Hola ${lead.name}, hemos preparado tu estudio solar: podrías ahorrar unos ${lead.result.annualSavings} € al año. ¿Te viene bien una llamada de 10 minutos para revisarlo?`; }
