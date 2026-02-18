import React, { useState, useEffect } from "react";
import api from "../services/api";

export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    barcode: "",
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/products", form);
      setForm({ name: "", description: "", price: "", barcode: "" });
      loadProducts();
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
    }
  };

  return (
    <div className="container">
      <h1>📦 Gerenciamento de Produtos</h1>
      <p className="subtitle">Cadastre e visualize os produtos disponíveis.</p>

      <form onSubmit={handleSubmit} className="form-card">
        <h2>➕ Novo Produto</h2>

        <div className="form-grid">
          <div className="form-group">
            <label>Nome *</label>
            <input
              placeholder="Ex: Notebook"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Preço *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Ex: 1999.90"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Código de Barras *</label>
            <input
              placeholder="Ex: 7891234567890"
              value={form.barcode}
              onChange={(e) => setForm({ ...form, barcode: e.target.value })}
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Descrição</label>
            <input
              placeholder="Descrição do produto"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Salvar
          </button>
        </div>
      </form>

      <div className="list-card">
        <h2>📋 Produtos Cadastrados ({products.length})</h2>
        {products.length === 0 ? (
          <p className="empty-message">Nenhum produto cadastrado.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Descrição</th>
                  <th>Preço</th>
                  <th>Código de Barras</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.description || "-"}</td>
                    <td>
                      R${" "}
                      {Number(product.price || 0).toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td>{product.barcode || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
