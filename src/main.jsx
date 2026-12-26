import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./App.css";
import Root from "./Root.jsx";
import { loadTheme, applyTheme } from "./themeStore";
import Splash from "./Splash";

applyTheme(loadTheme()); // set the theme before anything draws, so there's no flash

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);