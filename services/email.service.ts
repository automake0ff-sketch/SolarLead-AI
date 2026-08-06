import { Resend } from 'resend';

// Inicializar con fallback para evitar que falle el constructor de Resend durante Next.js build
const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder_for_build');

export async function sendStudyEmail(leadEmail: string, reportUrl: string, leadName: string, installerEmail?: string) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY no está configurada. El envío de correo se ha omitido.");
    return { skipped: true };
  }

  const sender = 'onboarding@resend.dev'; // Resend default for testing, or verified domain in production
  const companyEmail = installerEmail || 'leads@solarlead.ai';

  try {
    // 1. Correo de confirmación al lead
    const leadResult = await resend.emails.send({
      from: `SolarLead AI <${sender}>`,
      to: leadEmail,
      subject: 'Tu estudio de energía solar está listo ☀️',
      html: `
        <div style="font-family: sans-serif; color: #10221D; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h1 style="color: #047857;">¡Hola ${leadName}!</h1>
          <p>Gracias por usar nuestra calculadora de ahorro solar.</p>
          <p>Ya hemos calculado tu estimación personalizada. Puedes descargar tu informe completo en formato PDF en el siguiente enlace:</p>
          <p style="margin: 25px 0;">
            <a href="${reportUrl}" style="background-color: #047857; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Descargar Informe PDF</a>
          </p>
          <p>Un instalador especializado de tu zona revisará los detalles y se pondrá en contacto contigo muy pronto para guiarte en el proceso de ahorro.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 12px; color: #64748b;">Este es un correo automático enviado por SolarLead AI.</p>
        </div>
      `
    });

    // 2. Correo de notificación a la empresa instaladora
    const installerResult = await resend.emails.send({
      from: `SolarLead AI <${sender}>`,
      to: companyEmail,
      subject: `Nuevo Lead Recibido: ${leadName} 🚀`,
      html: `
        <div style="font-family: sans-serif; color: #10221D; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h1 style="color: #047857;">¡Nuevo Lead Cualificado!</h1>
          <p>Se ha registrado un nuevo lead a través de la calculadora de ahorro solar.</p>
          <p><strong>Detalles del cliente:</strong></p>
          <ul>
            <li><strong>Nombre:</strong> ${leadName}</li>
            <li><strong>Email:</strong> ${leadEmail}</li>
          </ul>
          <p>El informe técnico completo ha sido generado y subido correctamente.</p>
          <p style="margin: 25px 0;">
            <a href="${reportUrl}" style="background-color: #047857; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Ver Informe del Lead</a>
          </p>
          <p>Accede al panel de control para gestionar este lead y actualizar su estado.</p>
        </div>
      `
    });

    return { leadResult, installerResult };
  } catch (error) {
    console.error("Error al enviar correos con Resend:", error);
    throw error;
  }
}