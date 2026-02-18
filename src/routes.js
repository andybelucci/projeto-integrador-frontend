import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProductPage from "./pages/ProductPage";
import SupplierPage from "./pages/SupplierPage";
import AssociationPage from "./pages/AssociationPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/produtos" element={<ProductPage />} />
        <Route path="/fornecedores" element={<SupplierPage />} />
        <Route path="/associacoes" element={<AssociationPage />} />
        <Route path="/" element={<ProductPage />} />
      </Routes>
    </BrowserRouter>
  );
}
