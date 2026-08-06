"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Bell, FileText, LayoutDashboard, Mail, MoreHorizontal, Search, Settings, Users, LogOut, Download, MapPin, Battery, CheckCircle2 } from "lucide-react";
import { createBrowserClient } from "@/supabase/client";
import type { Lead, LeadStatus } from "@/types";

const statuses: LeadStatus[] = ["Nuevo", "Contactado", "Presupuesto enviado", "Ganado", "Perdido"];

export default function Dashboard() {
  const router = useRouter();
  const [supabase] = useState(() => createBrowserClient());
  const [profile, setProfile] = useState<any>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // Cargar perfil y leads al iniciar
  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/login");
          return;
        }

        // Obtener el perfil y compañía
        const { data: profileData, error: profileErr } = await supabase
          .from("profiles")
          .select("*, company:companies(*)")
          .eq("id", user.id)
          .single();

        if (profileErr || !profileData) {
          console.error("Error cargando perfil:", profileErr);
          // Si no tiene perfil, creamos una compañía por defecto y asociamos el perfil para que no falle el MVP
          let { data: defaultCompany } = await supabase.from("companies").select("*").limit(1).maybeSingle();
          if (!defaultCompany) {
            const { data: newComp } = await supabase.from("companies").insert({ name: "Instaladora Solar Principal", email: user.email }).select().single();
            defaultCompany = newComp;
          }
          const { data: newProfile } = await supabase.from("profiles").insert({ id: user.id, company_id: defaultCompany.id, name: user.email?.split("@")[0] || "Instalador", email: user.email! }).select("*, company:companies(*)").single();
          setProfile(newProfile);
          await loadLeads(newProfile.company_id);
        } else {
          setProfile(profileData);
          await loadLeads(profileData.company_id);
        }
      } catch (err) {
        console.error("Error cargando datos del dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    async function loadLeads(companyId: string) {
      const { data: leadsData, error: leadsErr } = await supabase
        .from("leads")
        .select("*")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false });

      if (leadsErr) {
        console.error("Error cargando leads:", leadsErr);
      } else if (leadsData) {
        // Mapear de BD (snake_case) a nuestro Lead type
        const mappedLeads: Lead[] = leadsData.map((l: any) => ({
          id: l.id,
          name: l.name,
          email: l.email,
          phone: l.phone || "",
          postalCode: l.postal_code,
          propertyType: l.property_type,
          monthlyBill: l.monthly_bill ? Number(l.monthly_bill) : undefined,
          battery: l.battery,
          status: l.status,
          createdAt: l.created_at,
          result: l.result_json
        }));
        setLeads(mappedLeads);
      }
    }

    loadData();
  }, [supabase, router]);

  const updateLeadStatus = async (leadId: string, newStatus: LeadStatus) => {
    try {
      const { error } = await supabase
        .from("leads")
        .update({ status: newStatus })
        .eq("id", leadId);

      if (error) throw error;

      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      console.error("Error al actualizar estado del lead:", err);
      alert("No se pudo actualizar el estado.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#F6F9F7]">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-800 border-t-transparent mx-auto" />
          <p className="mt-4 text-sm text-emerald-950/60 font-semibold">Cargando panel de control...</p>
        </div>
      </div>
    );
  }

  const filteredRows = leads.filter(x =>
    `${x.name} ${x.email} ${x.postalCode}`.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F6F9F7] md:flex">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-emerald-950 p-6 text-white md:flex md:flex-col justify-between">
        <div>
          <Link href="/" className="text-xl font-bold">
            SolarLead <i className="text-emerald-300 not-italic">AI</i>
          </Link>
          <p className="mt-2 text-xs text-emerald-200/60">Panel del instalador</p>
          <nav className="mt-10 space-y-2">
            <button className="flex w-full items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-left text-sm font-semibold">
              <LayoutDashboard size={18} /> Inicio
            </button>
            <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-emerald-100/70 hover:bg-white/5 transition-colors">
              <Users size={18} /> Leads
            </button>
          </nav>
        </div>
        <div>
          <div className="mb-4 rounded-xl border border-white/10 p-4 text-sm text-emerald-100 bg-white/5">
            <p className="font-semibold">{profile?.company?.name || "Empresa Solar"}</p>
            <p className="mt-1 text-xs text-emerald-100/60">Plan Starter Activo</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-red-200 hover:bg-red-950/30 transition-colors"
          >
            <LogOut size={18} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-950/55">Bienvenido,</p>
            <h1 className="mt-1 text-2xl font-bold text-emerald-950">{profile?.name || "Instalador"}</h1>
          </div>
          <button onClick={handleLogout} className="md:hidden flex items-center gap-2 rounded-xl bg-white border border-emerald-950/15 px-3 py-2 text-sm font-semibold">
            <LogOut size={16} /> Salir
          </button>
        </header>

        {/* Métrica básica */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm text-emerald-950/55">Leads Totales</p>
            <p className="mt-2 text-3xl font-bold">{leads.length}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-emerald-950/55">Leads Nuevos</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {leads.filter(l => l.status === "Nuevo").length}
            </p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-emerald-950/55">Presupuestos Enviados</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {leads.filter(l => l.status === "Presupuesto enviado").length}
            </p>
          </div>
        </section>

        {/* Tabla de Leads y Detalle */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="card p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-lg">Leads de la calculadora</h2>
                <p className="mt-1 text-sm text-emerald-950/55">Gestión de oportunidades de instalación solar.</p>
              </div>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-3 text-emerald-950/40" />
                <input
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                  className="rounded-xl border border-emerald-950/10 py-2 pl-9 pr-3 text-sm outline-none w-full"
                  placeholder="Buscar lead..."
                />
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead className="border-b border-emerald-950/10 text-xs uppercase tracking-wider text-emerald-950/45">
                  <tr>
                    <th className="pb-3 font-medium">Cliente</th>
                    <th className="pb-3 font-medium">Ubicación</th>
                    <th className="pb-3 font-medium">Estado</th>
                    <th className="pb-3 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map(lead => (
                    <tr
                      className={`border-b border-emerald-950/5 hover:bg-emerald-50/30 cursor-pointer ${selectedLead?.id === lead.id ? "bg-emerald-50/50" : ""}`}
                      key={lead.id}
                      onClick={() => setSelectedLead(lead)}
                    >
                      <td className="py-4">
                        <p className="font-semibold">{lead.name}</p>
                        <p className="mt-0.5 text-xs text-emerald-950/45">{lead.email}</p>
                      </td>
                      <td className="py-4 text-emerald-950/65">
                        <p className="font-medium">CP {lead.postalCode}</p>
                        <p className="mt-0.5 text-xs">{lead.propertyType}</p>
                      </td>
                      <td className="py-4" onClick={e => e.stopPropagation()}>
                        <select
                          value={lead.status}
                          onChange={e => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="rounded-lg border-0 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800 focus:ring-2 focus:ring-emerald-700"
                        >
                          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>
                        <button className="rounded-lg p-2 hover:bg-emerald-100/50">
                          <MoreHorizontal size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredRows.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-emerald-950/40">
                        No se encontraron leads.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Panel Lateral de Detalle */}
          <section className="card p-5">
            {selectedLead ? (
              <div>
                <h3 className="font-bold text-lg border-b border-emerald-950/10 pb-3">Detalle del Lead</h3>
                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-emerald-950/40 uppercase">Nombre</p>
                    <p className="font-semibold text-emerald-950">{selectedLead.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-950/40 uppercase">Email</p>
                    <p className="font-semibold text-emerald-950">{selectedLead.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-950/40 uppercase">Teléfono</p>
                    <p className="font-semibold text-emerald-950">{selectedLead.phone || "No facilitado"}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div>
                      <p className="text-xs text-emerald-950/40 uppercase">Inmueble</p>
                      <p className="font-semibold text-emerald-950">{selectedLead.propertyType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-950/40 uppercase">Código Postal</p>
                      <p className="font-semibold text-emerald-950">{selectedLead.postalCode}</p>
                    </div>
                  </div>

                  <div className="border-t border-emerald-950/5 pt-3 mt-3">
                    <p className="font-bold text-emerald-900 mb-2">Cálculo de Ahorro</p>
                    <div className="bg-emerald-50/50 rounded-xl p-3 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-emerald-950/60">Ahorro anual:</span>
                        <strong className="text-emerald-800">{selectedLead.result.annualSavings.toLocaleString("es-ES")} €</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-950/60">Potencia rec.:</span>
                        <span>{selectedLead.result.recommendedKw} kWp</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-950/60">Paneles:</span>
                        <span>{selectedLead.result.panels} ud.</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-950/60">Retorno:</span>
                        <span>{selectedLead.result.paybackYears} años</span>
                      </div>
                    </div>
                  </div>

                  {/* Descarga / Acción */}
                  <div className="pt-4">
                    <a
                      href={`/api/leads`}
                      onClick={async (e) => {
                        e.preventDefault();
                        // Obtener el informe PDF registrado para este lead
                        const { data } = await supabase.from("reports").select("pdf_url").eq("lead_id", selectedLead.id).maybeSingle();
                        if (data?.pdf_url) {
                          window.open(data.pdf_url, "_blank");
                        } else {
                          alert("Informe PDF no disponible");
                        }
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-950 transition-colors cursor-pointer"
                    >
                      <Download size={16} /> Ver Informe PDF
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-center items-center py-12 text-center">
                <Users className="text-emerald-950/20" size={48} />
                <p className="mt-4 text-sm text-emerald-950/50">Selecciona un lead de la lista para ver su estimación fotovoltaica.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}