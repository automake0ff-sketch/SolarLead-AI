import type { Lead } from "@/types";
/** Generar mediante @react-pdf/renderer y guardar en Supabase Storage. */
export async function generateReport(_lead:Lead) { return { url:"/reports/demo-study.pdf", code:"SL-2026-DEMO" }; }
