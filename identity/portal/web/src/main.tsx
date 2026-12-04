import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./main.css";

const rootElement = document.getElementById("root");

if (rootElement) {
  const appNode = (
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  const prerenderedRoute = rootElement.dataset.prerenderedRoute;

  if (rootElement.hasChildNodes() && prerenderedRoute === currentPath) {
    ReactDOM.hydrateRoot(rootElement, appNode);
  } else {
    rootElement.textContent = "";
    ReactDOM.createRoot(rootElement).render(appNode);
  }
}
