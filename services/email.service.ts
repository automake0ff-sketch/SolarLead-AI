/** Punto de integración con Resend; ejecutar únicamente del lado servidor. */
export async function sendStudyEmail(_to:string, _reportUrl:string) { return { queued:true }; }
