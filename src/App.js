import React from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import ProductPage from "./pages/ProductPage";
import SupplierPage from "./pages/SupplierPage";
import AssociationPage from "./pages/AssociationPage";
import "./App.css";

function App() {
  return (
    <div className="App">
      <nav className="app-nav">
        <div className="app-nav-content">
          <h2 className="app-title">🎓 Projeto Integrador - Faculdade GRAN</h2>
          <div className="app-links">
            <NavLink
              to="/produtos"
              className={({ isActive }) =>
                `app-link${isActive ? " active" : ""}`
              }
            >
              📦 Produtos
            </NavLink>
            <NavLink
              to="/fornecedores"
              className={({ isActive }) =>
                `app-link${isActive ? " active" : ""}`
              }
            >
              🏢 Fornecedores
            </NavLink>
            <NavLink
              to="/associacoes"
              className={({ isActive }) =>
                `app-link${isActive ? " active" : ""}`
              }
            >
              🔗 Associações
            </NavLink>
          </div>
        </div>
      </nav>

      <main className="app-main">
        <Routes>
          <Route path="/produtos" element={<ProductPage />} />
          <Route path="/fornecedores" element={<SupplierPage />} />
          <Route path="/associacoes" element={<AssociationPage />} />
          <Route path="/" element={<ProductPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
