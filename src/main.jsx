import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import Login from "./components/Login.jsx";
import DeveloperLogin from "./components/DeveloperLogin.jsx";
import NewPage from "./components/NewPage.jsx";
import TaxiUnion from "./components/TaxiUnion";
import Register from "./components/Register.jsx";
import AdminUnions from "./components/AdminUnions.jsx";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/contactpage" element={<Login />} />
        <Route path="/dev/login" element={<DeveloperLogin />} />
        <Route path="/dashboard" element={<NewPage />} />
        <Route path="/taxi-union" element={<TaxiUnion />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dev/union-registrations" element={<AdminUnions />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
