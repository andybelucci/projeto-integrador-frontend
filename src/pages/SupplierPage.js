import React, { useState, useEffect } from "react";
import api from "../services/api";

export default function SupplierPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    cnpj: "",
    address: "",
    contact: "",
    email: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Carregar fornecedores ao montar o componente
  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/suppliers");
      setSuppliers(response.data);
    } catch (error) {
      showMessage("error", "Erro ao carregar fornecedores: " + error.message);
      console.error("Erro ao carregar fornecedores:", error);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validação básica do CNPJ (apenas formato)
    if (
      !/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(form.cnpj) &&
      form.cnpj.length === 14
    ) {
      // Formatar CNPJ se estiver sem máscara
      form.cnpj = form.cnpj.replace(
        /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
        "$1.$2.$3/$4-$5",
      );
    }

    try {
      if (editingId) {
        // Atualizar fornecedor existente
        await api.put(`/suppliers/${editingId}`, form);
        showMessage("success", "Fornecedor atualizado com sucesso!");
      } else {
        // Criar novo fornecedor
        await api.post("/suppliers", form);
        showMessage("success", "Fornecedor cadastrado com sucesso!");
      }

      // Limpar formulário e recarregar lista
      setForm({ name: "", cnpj: "", address: "", contact: "", email: "" });
      setEditingId(null);
      loadSuppliers();
    } catch (error) {
      showMessage(
        "error",
        "Erro ao salvar: " + (error.response?.data?.message || error.message),
      );
      console.error("Erro ao salvar fornecedor:", error);
    }
  };

  const handleEdit = (supplier) => {
    setForm({
      name: supplier.name,
      cnpj: supplier.cnpj,
      address: supplier.address,
      contact: supplier.contact,
      email: supplier.email,
    });
    setEditingId(supplier.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este fornecedor?"))
      return;

    try {
      await api.delete(`/suppliers/${id}`);
      showMessage("success", "Fornecedor excluído com sucesso!");
      loadSuppliers();
    } catch (error) {
      showMessage("error", "Erro ao excluir: " + error.message);
      console.error("Erro ao excluir fornecedor:", error);
    }
  };

  const handleCancel = () => {
    setForm({ name: "", cnpj: "", address: "", contact: "", email: "" });
    setEditingId(null);
  };

  // Formatar CNPJ enquanto digita
  const formatCNPJ = (value) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1/$2")
      .replace(/(\d{4})(\d{1,2})/, "$1-$2")
      .slice(0, 18);
  };

  return (
    <div className="container">
      <h1>🏢 Gerenciamento de Fornecedores</h1>

      {/* Mensagens de feedback */}
      {message.text && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="form-card">
        <h2>{editingId ? "✏️ Editar Fornecedor" : "➕ Novo Fornecedor"}</h2>

        <div className="form-grid">
          <div className="form-group">
            <label>Nome/Razão Social *</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleInputChange}
              placeholder="Ex: Distribuidora ABC"
              required
            />
          </div>

          <div className="form-group">
            <label>CNPJ *</label>
            <input
              type="text"
              name="cnpj"
              value={form.cnpj}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  cnpj: formatCNPJ(e.target.value),
                }))
              }
              placeholder="00.000.000/0000-00"
              maxLength="18"
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Endereço *</label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleInputChange}
              placeholder="Rua, número, bairro, cidade - UF"
              required
            />
          </div>

          <div className="form-group">
            <label>Contato *</label>
            <input
              type="text"
              name="contact"
              value={form.contact}
              onChange={handleInputChange}
              placeholder="(00) 00000-0000"
            />
          </div>

          <div className="form-group">
            <label>E-mail</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleInputChange}
              placeholder="contato@empresa.com"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Salvando..." : editingId ? "Atualizar" : "Cadastrar"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="btn-secondary"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Lista de Fornecedores */}
      <div className="list-card">
        <h2>📋 Fornecedores Cadastrados ({suppliers.length})</h2>

        {loading && !suppliers.length ? (
          <p>Carregando...</p>
        ) : suppliers.length === 0 ? (
          <p className="empty-message">Nenhum fornecedor cadastrado.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CNPJ</th>
                  <th>Contato</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>{supplier.name}</td>
                    <td>{supplier.cnpj}</td>
                    <td>{supplier.contact || supplier.email || "-"}</td>
                    <td className="actions">
                      <button
                        onClick={() => handleEdit(supplier)}
                        className="btn-edit"
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(supplier.id)}
                        className="btn-delete"
                        title="Excluir"
                      >
                        🗑️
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
