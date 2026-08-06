import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { calculateSolarEstimate } from "@/services/calculator.service";
import { generateReport } from "@/services/pdf.service";
import { sendStudyEmail } from "@/services/email.service";
import type { Lead, CalculatorInput } from "@/types";

// Crear cliente con service role key para poder insertar leads saltándose el RLS público
function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Faltan las variables de entorno de Supabase (Service Role Key)");
  }
  return createSupabaseClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    }
  });
}

export async function POST(request: Request) {
  try {
    const input: CalculatorInput = await request.json();

    if (!input.name || !input.email || !input.postalCode) {
      return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
    }

    const supabase = getServiceClient();

    // 1. Obtener la primera compañía para asignarle el lead (o crear una por defecto)
    let company: { id: string; email: string | null } | null = null;
    const { data: existingCompany } = await supabase.from("companies").select("id, email").limit(1).maybeSingle();
    if (existingCompany) {
      company = existingCompany;
    } else {
      const { data: newCompany, error: createCompanyErr } = await supabase
        .from("companies")
        .insert({ name: "Instaladora Solar Principal", email: "leads@solarlead.ai" })
        .select("id, email")
        .single();
      
      if (createCompanyErr) {
        throw createCompanyErr;
      }
      company = newCompany;
    }

    if (!company) {
      throw new Error("No se pudo obtener ni crear una empresa para el lead");
    }

    // 2. Realizar estimación solar
    const result = calculateSolarEstimate(input);

    // 3. Guardar el lead en Supabase
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        company_id: company.id,
        name: input.name,
        email: input.email,
        phone: input.phone,
        postal_code: input.postalCode,
        property_type: input.propertyType,
        monthly_bill: input.monthlyBill ? Number(input.monthlyBill) : undefined,
        battery: input.battery,
        result_json: result,
        status: "Nuevo"
      })
      .select()
      .single();

    if (leadError) {
      console.error("Error guardando el lead:", leadError);
      throw leadError;
    }

    // 4. Mapear al tipo Lead de la aplicación
    const fullLead: Lead = {
      id: lead.id,
      name: lead.name,
      email: lead.email,
      phone: lead.phone || "",
      postalCode: lead.postal_code,
      propertyType: lead.property_type,
      monthlyBill: lead.monthly_bill ? Number(lead.monthly_bill) : undefined,
      battery: lead.battery,
      status: lead.status,
      createdAt: lead.created_at,
      result: result
    };

    // 5. Generar y subir el reporte PDF
    const pdfResult = await generateReport(fullLead);

    // 6. Registrar el informe en la tabla public.reports
    const { error: reportError } = await supabase
      .from("reports")
      .insert({
        lead_id: lead.id,
        pdf_url: pdfResult.url
      });

    if (reportError) {
      console.error("Error guardando registro del reporte:", reportError);
    }

    // 7. Enviar notificaciones por correo electrónico
    try {
      await sendStudyEmail(lead.email, pdfResult.url, lead.name, company.email || undefined);
    } catch (emailErr) {
      console.error("Error enviando email:", emailErr);
    }

    return NextResponse.json({
      success: true,
      leadId: lead.id,
      reportUrl: pdfResult.url,
      code: pdfResult.code,
      result
    });

  } catch (error: any) {
    console.error("Error en API Route /api/leads:", error);
    return NextResponse.json({ error: error.message || "Error interno del servidor" }, { status: 500 });
  }
}