import React from 'react';
import { pdf, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { createClient } from '@/supabase/server';
import type { Lead } from "@/types";

// Diseño del reporte PDF con tema SolarLead (tonos emerald y solar)
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    color: '#10221D',
    backgroundColor: '#F6F9F7',
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: '#047857',
    paddingBottom: 15,
    marginBottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#047857',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#047857',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#475569',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#047857',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  col: {
    width: '50%',
    padding: 5,
  },
  card: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  label: {
    fontSize: 10,
    color: '#64748b',
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
    color: '#0f172a',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
    fontSize: 9,
    color: '#94a3b8',
    textAlign: 'center',
  }
});

interface PDFProps {
  lead: Lead;
}

const ReportDocument: React.FC<PDFProps> = ({ lead }) => {
  const money = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Cabecera */}
        <View style={styles.header}>
          <Text style={styles.logo}>SolarLead AI</Text>
          <Text style={{ fontSize: 10, color: '#64748b' }}>Estudio Fotovoltaico Personalizado</Text>
        </View>

        {/* Título Principal */}
        <Text style={styles.title}>Estudio de Ahorro Solar</Text>
        <Text style={styles.subtitle}>Preparado para: {lead.name} ({lead.email})</Text>

        {/* Datos de Entrada */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Detalles del Inmueble y Consumo</Text>
          <View style={styles.grid}>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Tipo de Inmueble</Text>
                <Text style={styles.value}>{lead.propertyType}</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Código Postal</Text>
                <Text style={styles.value}>{lead.postalCode}</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Factura Mensual Aprox.</Text>
                <Text style={styles.value}>{money.format(lead.monthlyBill || 0)}</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Batería Incluida</Text>
                <Text style={styles.value}>{lead.battery ? 'Sí' : 'No'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Resultados del Cálculo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Estimación de Producción y Ahorro</Text>
          <View style={styles.grid}>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Ahorro Anual Estimado</Text>
                <Text style={[styles.value, { color: '#047857' }]}>{money.format(lead.result.annualSavings)} / año</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Potencia Recomendada</Text>
                <Text style={styles.value}>{lead.result.recommendedKw} kWp</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Número de Paneles</Text>
                <Text style={styles.value}>{lead.result.panels} unidades</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Retorno de Inversión</Text>
                <Text style={styles.value}>{lead.result.paybackYears} años</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Reducción de CO2</Text>
                <Text style={[styles.value, { color: '#b45309' }]}>{lead.result.co2Reduction} kg / año</Text>
              </View>
            </View>
            <View style={styles.col}>
              <View style={styles.card}>
                <Text style={styles.label}>Ahorro Estimado a 25 Años</Text>
                <Text style={[styles.value, { color: '#047857' }]}>{money.format(lead.result.savings25Years)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Pie de página */}
        <Text style={styles.footer}>
          Estudio preliminar estimado de forma automática. Los valores reales pueden variar según la inclinación y sombras.
        </Text>
      </Page>
    </Document>
  );
};

export async function generateReport(lead: Lead) {
  const supabase = await createClient();
  const reportCode = `SL-${new Date().getFullYear()}-${lead.id.substring(0, 8).toUpperCase()}`;

  try {
    // Generar buffer del PDF
    const pdfStream = await pdf(<ReportDocument lead={lead} />).toBuffer();

    // Asegurarse de que el bucket de almacenamiento exista
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(b => b.name === 'leads-reports');

    if (!bucketExists) {
      await supabase.storage.createBucket('leads-reports', {
        public: true,
        allowedMimeTypes: ['application/pdf']
      });
    }

    const filePath = `report-${lead.id}.pdf`;

    // Subir el archivo PDF al almacenamiento
    const { error: uploadError } = await supabase.storage
      .from('leads-reports')
      .upload(filePath, pdfStream, {
        contentType: 'application/pdf',
        upsert: true
      });

    if (uploadError) {
      throw uploadError;
    }

    // Obtener la URL pública
    const { data: { publicUrl } } = supabase.storage
      .from('leads-reports')
      .getPublicUrl(filePath);

    return {
      url: publicUrl,
      code: reportCode
    };
  } catch (error) {
    console.error("Error al generar el informe PDF:", error);
    throw error;
  }
}
