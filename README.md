# SolarLead AI — MVP

SaaS multiempresa para captar y gestionar leads de instalaciones solares. Incluye una calculadora pública de cinco pasos, un dashboard demostrable y una base tipada para integrar servicios externos.

## Inicio rápido

1. Copia `.env.example` a `.env.local` y completa las credenciales de Supabase, OpenAI, Resend y Stripe.
2. Ejecuta `supabase/migrations/001_initial_schema.sql` en el editor SQL de Supabase.
3. Ejecuta `npm install` y `npm run dev`.

## Módulos

- `services/calculator.service.ts`: cálculo puro de consumo, producción, potencia, paneles, ahorro, retorno y CO2.
- `services/ai.service.ts`: prompts para seguimiento comercial por email y WhatsApp.
- `services/email.service.ts` y `services/pdf.service.ts`: puntos de integración, seguros para servidor, con Resend, react-pdf y Supabase Storage.
- `supabase/migrations/001_initial_schema.sql`: empresas, perfiles, leads, informes y políticas RLS de aislamiento por empresa.

Para producción, conecta los formularios de acceso con Supabase Auth y crea route handlers que: guarden el lead, generen/suban el PDF, envíen los dos emails y creen la sesión de Stripe. Las claves privadas deben quedar siempre fuera del navegador.
