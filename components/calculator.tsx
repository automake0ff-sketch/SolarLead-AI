"use client";
import { useState } from "react";
import { ArrowRight, Battery, CheckCircle2, ChevronLeft, Download, Leaf, Mail, MapPin, PanelTop, Phone, Sparkles, Sun } from "lucide-react";
import { calculateSolarEstimate } from "@/services/calculator.service";
import type { CalculatorInput, CalculationResult, PropertyType } from "@/types";

const steps = ["Tus datos", "Ubicación", "Inmueble", "Consumo", "Batería"];
const money = new Intl.NumberFormat("es-ES", {style:"currency",currency:"EUR",maximumFractionDigits:0});

export function Calculator() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CalculatorInput>({
    name: "",
    email: "",
    phone: "",
    postalCode: "",
    propertyType: "Casa",
    monthlyBill: 120,
    battery: false
  });
  const [result, setResult] = useState<CalculationResult>();
  const [reportUrl, setReportUrl] = useState<string>();

  const set = (key: keyof CalculatorInput, value: string | boolean) =>
    setData(d => ({ ...d, [key]: value }));

  const next = async () => {
    if (step === 4) {
      setLoading(true);
      try {
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const resData = await res.json();
        if (resData.success) {
          setResult(resData.result);
          setReportUrl(resData.reportUrl);
        } else {
          alert("Error: " + (resData.error || "No se pudo procesar tu estudio."));
        }
      } catch (err) {
        console.error(err);
        alert("Error al conectar con el servidor.");
      } finally {
        setLoading(false);
      }
    } else {
      setStep(s => s + 1);
    }
  };

  if (result) {
    return (
      <section className="card overflow-hidden">
        <div className="bg-emerald-950 p-7 text-white">
          <span className="inline-flex items-center gap-2 text-sm text-emerald-100">
            <CheckCircle2 size={17} /> Estimación personalizada lista
          </span>
          <h2 className="mt-3 text-3xl font-bold">Ahorrarías hasta {money.format(result.annualSavings)} al año</h2>
          <p className="mt-2 text-emerald-100">Una instalación de {result.recommendedKw} kWp podría cubrir gran parte de tu consumo.</p>
        </div>
        <div className="grid grid-cols-2 gap-px bg-emerald-950/10 sm:grid-cols-4">
          {[
            ["Potencia", `${result.recommendedKw} kWp`],
            ["Paneles", `${result.panels} unidades`],
            ["Retorno", `${result.paybackYears} años`],
            ["CO2 evitado", `${result.co2Reduction} kg/año`]
          ].map(([a, b]) => (
            <div key={a} className="bg-white p-5">
              <p className="text-xs text-emerald-950/55">{a}</p>
              <p className="mt-1 font-bold">{b}</p>
            </div>
          ))}
        </div>
        <div className="p-6">
          <div className="h-3 overflow-hidden rounded-full bg-emerald-50">
            <div className="h-full w-[68%] rounded-full bg-solar" />
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white">
              <Mail size={18} /> Solicitar presupuesto
            </button>
            {reportUrl && (
              <a
                href={reportUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-950/15 px-5 py-3 font-semibold hover:bg-emerald-50 transition-colors"
              >
                <Download size={18} /> Descargar informe
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  const content = [
    <>
      <label className="label">Nombre completo
        <input required className="field" value={data.name} onChange={e => set("name", e.target.value)} placeholder="Tu nombre" />
      </label>
      <label className="label block mt-4">Email
        <input className="field" value={data.email} onChange={e => set("email", e.target.value)} placeholder="tu@email.com" type="email" required />
      </label>
      <label className="label block mt-4">Teléfono
        <input className="field" value={data.phone} onChange={e => set("phone", e.target.value)} placeholder="600 000 000" />
      </label>
    </>,
    <>
      <label className="label">Código postal
        <input className="field" value={data.postalCode} onChange={e => set("postalCode", e.target.value)} placeholder="Ej. 28001" inputMode="numeric" required />
      </label>
      <p className="mt-4 flex items-center gap-2 text-sm text-emerald-900/60"><MapPin size={16} /> Usamos la zona para estimar la radiación solar.</p>
    </>,
    <>
      <p className="label">¿Qué tipo de inmueble tienes?</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {(["Casa", "Chalet", "Nave", "Negocio"] as PropertyType[]).map(type => (
          <button
            key={type}
            onClick={() => set("propertyType", type)}
            className={`rounded-xl border p-4 text-left font-semibold ${data.propertyType === type ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-emerald-950/15"}`}
          >
            <PanelTop size={19} className="mb-2" />{type}
          </button>
        ))}
      </div>
    </>,
    <>
      <label className="label">Factura eléctrica mensual aproximada (?)
        <input className="field text-xl font-bold" value={data.monthlyBill} onChange={e => set("monthlyBill", e.target.value)} type="number" min="30" />
      </label>
      <p className="mt-4 text-sm text-emerald-900/60">También podrás ajustar el estudio con tu consumo anual exacto.</p>
    </>,
    <>
      <p className="label">¿Quieres incluir batería?</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button onClick={() => set("battery", true)} className={`rounded-xl border p-4 font-semibold ${data.battery ? "border-emerald-700 bg-emerald-50" : "border-emerald-950/15"}`}>
          <Battery className="mx-auto mb-2" />Sí, maximizar ahorro
        </button>
        <button onClick={() => set("battery", false)} className={`rounded-xl border p-4 font-semibold ${!data.battery ? "border-emerald-700 bg-emerald-50" : "border-emerald-950/15"}`}>
          <Battery className="mx-auto mb-2" />No, solo placas
        </button>
      </div>
    </>
  ][step];

  return (
    <section className="card p-6 sm:p-8">
      <div className="mb-7 flex gap-2">
        {steps.map((_, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-solar" : "bg-emerald-950/10"}`} />
        ))}
      </div>
      <p className="text-sm font-semibold text-emerald-700">Paso {step + 1} de 5</p>
      <h2 className="mt-1 text-2xl font-bold">{steps[step]}</h2>
      <div className="mt-6">{content}</div>
      <div className="mt-8 flex justify-between gap-3">
        {step > 0 ? (
          <button onClick={() => setStep(s => s - 1)} className="flex items-center gap-1 rounded-xl px-3 font-semibold" disabled={loading}>
            <ChevronLeft size={18} /> Atrás
          </button>
        ) : (
          <span />
        )}
        <button onClick={next} className="flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white disabled:opacity-50" disabled={loading}>
          {loading ? (
            <span>Calculando...</span>
          ) : step === 4 ? (
            <>Ver mi ahorro <Sparkles size={17} /></>
          ) : (
            <>Continuar <ArrowRight size={17} /></>
          )}
        </button>
      </div>
    </section>
  );
}