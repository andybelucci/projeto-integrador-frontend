import React, { useState, useEffect } from "react";
import api from "../services/api";

export default function AssociationPage() {
  // Estados para dados
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [associations, setAssociations] = useState([]);

  // Estados para formulário
  const [form, setForm] = useState({ productId: "", supplierId: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Estados para filtros de consulta
  const [filterType, setFilterType] = useState("bySupplier"); // 'bySupplier' | 'byProduct'
  const [filterId, setFilterId] = useState("");
  const [filteredResults, setFilteredResults] = useState([]);

  // Carregar dados iniciais
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsRes, suppliersRes, associationsRes] = await Promise.all([
        api.get("/products"),
        api.get("/suppliers"),
        api.get("/associations"),
      ]);

      setProducts(productsRes.data);
      setSuppliers(suppliersRes.data);
      setAssociations(associationsRes.data);
    } catch (error) {
      showMessage("error", "Erro ao carregar dados: " + error.message);
      console.error("Erro ao carregar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  // Associar produto a fornecedor
  const handleAssociate = async (e) => {
    e.preventDefault();

    if (!form.productId || !form.supplierId) {
      showMessage("warning", "Selecione um produto e um fornecedor.");
      return;
    }

    // Verificar se já existe associação
    const exists = associations.find(
      (a) => a.productId === form.productId && a.supplierId === form.supplierId,
    );

    if (exists) {
      showMessage("warning", "Esta associação já existe!");
      return;
    }

    try {
      setLoading(true);
      await api.post("/associations", {
        productId: form.productId,
        supplierId: form.supplierId,
      });

      showMessage("success", "Associação realizada com sucesso!");
      setForm({ productId: "", supplierId: "" });
      loadData();
    } catch (error) {
      showMessage("error", "Erro ao associar: " + error.message);
      console.error("Erro ao criar associação:", error);
    } finally {
      setLoading(false);
    }
  };

  // Remover associação
  const handleDisassociate = async (associationId) => {
    if (!window.confirm("Deseja remover esta associação?")) return;

    try {
      await api.delete(`/associations/${associationId}`);
      showMessage("success", "Associação removida com sucesso!");
      loadData();
    } catch (error) {
      showMessage("error", "Erro ao remover: " + error.message);
      console.error("Erro ao remover associação:", error);
    }
  };

  // Consultar relações: produtos de um fornecedor OU fornecedores de um produto
  const handleSearch = async () => {
    if (!filterId) {
      showMessage("warning", "Selecione um item para consultar.");
      return;
    }

    try {
      setLoading(true);
      let response;

      if (filterType === "bySupplier") {
        // Buscar produtos fornecidos por este fornecedor
        response = await api.get(`/suppliers/${filterId}/products`);
      } else {
        // Buscar fornecedores deste produto
        response = await api.get(`/products/${filterId}/suppliers`);
      }

      setFilteredResults(response.data);
    } catch (error) {
      showMessage("error", "Erro na consulta: " + error.message);
      setFilteredResults([]);
      console.error("Erro ao consultar relações:", error);
    } finally {
      setLoading(false);
    }
  };

  // Helpers para exibir nomes
  const getProductName = (id) =>
    products.find((p) => p.id === id)?.name || "Produto desconhecido";
  const getSupplierName = (id) =>
    suppliers.find((s) => s.id === id)?.name || "Fornecedor desconhecido";

  return (
    <div className="container">
      <h1>🔗 Associação Produto/Fornecedor</h1>
      <p className="subtitle">
        Gerencie a relação muitos-para-muitos entre produtos e fornecedores
      </p>

      {/* Mensagens */}
      {message.text && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {/* Seção 1: Nova Associação */}
      <div className="card">
        <h2>➕ Nova Associação</h2>
        <form onSubmit={handleAssociate} className="form-inline">
          <div className="form-group">
            <label>Produto *</label>
            <select
              value={form.productId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, productId: e.target.value }))
              }
              required
              disabled={loading}
            >
              <option value="">Selecione um produto</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Fornecedor *</label>
            <select
              value={form.supplierId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, supplierId: e.target.value }))
              }
              required
              disabled={loading}
            >
              <option value="">Selecione um fornecedor</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Associando..." : "Associar"}
          </button>
        </form>
      </div>

      {/* Seção 2: Consultar Relações */}
      <div className="card">
        <h2>🔍 Consultar Relações</h2>

        <div className="form-inline">
          <div className="form-group">
            <label>Tipo de consulta:</label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  value="bySupplier"
                  checked={filterType === "bySupplier"}
                  onChange={(e) => setFilterType(e.target.value)}
                />
                Produtos por Fornecedor
              </label>
              <label>
                <input
                  type="radio"
                  value="byProduct"
                  checked={filterType === "byProduct"}
                  onChange={(e) => setFilterType(e.target.value)}
                />
                Fornecedores por Produto
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>
              {filterType === "bySupplier" ? "Fornecedor" : "Produto"} *
            </label>
            <select
              value={filterId}
              onChange={(e) => setFilterId(e.target.value)}
              disabled={loading}
            >
              <option value="">Selecione...</option>
              {(filterType === "bySupplier" ? suppliers : products).map(
                (item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ),
              )}
            </select>
          </div>

          <button
            onClick={handleSearch}
            className="btn-secondary"
            disabled={loading}
          >
            {loading ? "Consultando..." : "Consultar"}
          </button>
        </div>

        {/* Resultados da consulta */}
        {filteredResults.length > 0 && (
          <div className="results-box">
            <h3>
              {filterType === "bySupplier"
                ? `📦 Produtos fornecidos por ${getSupplierName(filterId)}`
                : `🏢 Fornecedores de ${getProductName(filterId)}`}
            </h3>
            <ul className="results-list">
              {filteredResults.map((item) => (
                <li key={item.id}>
                  {filterType === "bySupplier" ? item.name : item.name}
                  {filterType === "bySupplier" && item.price && (
                    <span className="price">
                      {" "}
                      - R$ {parseFloat(item.price).toFixed(2)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Seção 3: Todas as Associações */}
      <div className="card">
        <h2>📋 Todas as Associações ({associations.length})</h2>

        {associations.length === 0 ? (
          <p className="empty-message">Nenhuma associação registrada.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Fornecedor</th>
                  <th>Data Associação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {associations.map((assoc) => (
                  <tr key={assoc.id}>
                    <td>{getProductName(assoc.productId)}</td>
                    <td>{getSupplierName(assoc.supplierId)}</td>
                    <td>
                      {new Date(assoc.createdAt).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="actions">
                      <button
                        onClick={() => handleDisassociate(assoc.id)}
                        className="btn-delete"
                        title="Remover associação"
                      >
                        🔗❌
                      </button>
                    </td>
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
