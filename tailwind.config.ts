import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"], theme: { extend: { colors: { ink: "#10221D", solar: "#F5B942" }, boxShadow: { soft: "0 16px 48px rgba(16,34,29,.10)" } } }, plugins: [] };
export default config;
