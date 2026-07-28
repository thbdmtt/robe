import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/spectral/300.css";
import "@fontsource/spectral/400.css";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/space-mono/400.css";
import "../app/globals.css";
import { RobeApp } from "../app/robe-app";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Le conteneur racine de Robe est introuvable.");
}

createRoot(root).render(
  <StrictMode>
    <RobeApp />
  </StrictMode>,
);
