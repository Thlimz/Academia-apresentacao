import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Search,
  RefreshCw,
  ServerCrash,
  ShoppingBag,
  MessageCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useConfig, buildWhatsAppLink } from "../../hooks/useConfig";
import ProdutoDetalhe from "../../components/admin/ProdutoDetalhe";
import {
  CATEGORIAS_PRODUTO,
  formatCategoria,
  formatBRL,
} from "../../constants";
import type { Produto } from "../../lib/produto";
import { API_BASE } from "../../lib/api";

const API = `${API_BASE}/api/produtos`;

const Loja = () => {
  const navigate = useNavigate();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [editing, setEditing] = useState<Produto | null>(null);
  const [creating, setCreating] = useState(false);
  const token = useAuthStore((s) => s.token);
  const setToken = useAuthStore((s) => s.setToken);
  const { whatsapp_professor } = useConfig();

  const handleUnauthorized = useCallback(() => {
    setToken(null);
    navigate("/login", { state: { from: "/admin/loja" }, replace: true });
  }, [setToken, navigate]);

  const fetchProdutos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(API, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!r.ok) throw new Error(`Servidor respondeu ${r.status}`);
      setProdutos(await r.json());
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível conectar ao servidor.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, handleUnauthorized]);

  useEffect(() => {
    fetchProdutos();
  }, [fetchProdutos]);

  const filtered = produtos.filter((p) => {
    const matchNome =
      !search ||
      p.nome?.toLowerCase().includes(search.toLowerCase()) ||
      p.descricao?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !categoriaFiltro || p.categoria === categoriaFiltro;
    return matchNome && matchCat;
  });

  const total = produtos.length;
  const disponiveis = produtos.filter((p) => p.disponivel).length;
  const esgotados = total - disponiveis;

  const compartilhar = (produto: Produto) => {
    const link = buildWhatsAppLink(
      whatsapp_professor,
      `Olá! Conheça o ${produto.nome} (${formatCategoria(produto.categoria)}) — ${formatBRL(produto.preco)}.${
        produto.tamanhos_disponiveis?.length
          ? ` Tamanhos: ${produto.tamanhos_disponiveis.join(", ")}.`
          : ""
      } Posso te passar mais detalhes?`,
    );
    if (link === "#") {
      alert("Configuração de WhatsApp ainda não disponível.");
      return;
    }
    window.open(link, "_blank", "noopener,noreferrer");
  };

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Loja Oficial</h1>
          <p className="page-subtitle">
            Catálogo de produtos do time. Compras pelo WhatsApp do professor
            (Regra 7)
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>
          <Plus size={18} /> Novo Produto
        </button>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.5rem",
          marginBottom: "2rem",
        }}
      >
        <div className="card flex-between">
          <div>
            <p className="form-label" style={{ marginBottom: "0.25rem" }}>
              Total no Catálogo
            </p>
            <h2 style={{ fontSize: "2rem" }}>{total}</h2>
          </div>
          <div
            style={{
              padding: "1rem",
              backgroundColor: "rgba(232, 185, 35, 0.1)",
              borderRadius: "50%",
              color: "var(--accent-gold)",
            }}
          >
            <ShoppingBag size={24} />
          </div>
        </div>
        <div className="card flex-between">
          <div>
            <p className="form-label" style={{ marginBottom: "0.25rem" }}>
              Disponíveis
            </p>
            <h2 style={{ fontSize: "2rem", color: "var(--success)" }}>
              {disponiveis}
            </h2>
          </div>
          <div
            style={{
              padding: "1rem",
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              borderRadius: "50%",
              color: "var(--success)",
            }}
          >
            <Eye size={24} />
          </div>
        </div>
        <div className="card flex-between">
          <div>
            <p className="form-label" style={{ marginBottom: "0.25rem" }}>
              Ocultos / Esgotados
            </p>
            <h2 style={{ fontSize: "2rem", color: "var(--text-muted)" }}>
              {esgotados}
            </h2>
          </div>
          <div
            style={{
              padding: "1rem",
              backgroundColor: "rgba(148, 163, 184, 0.1)",
              borderRadius: "50%",
              color: "var(--text-muted)",
            }}
          >
            <EyeOff size={24} />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div
        className="card"
        style={{ marginBottom: "1.5rem", padding: "1rem 1.5rem" }}
      >
        <div
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <div style={{ position: "relative", flex: "1 1 280px" }}>
            <Search
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
              }}
              size={20}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: "3rem" }}
              placeholder="Buscar por nome ou descrição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-input"
            style={{ flex: "0 1 200px" }}
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {CATEGORIAS_PRODUTO.map((c) => (
              <option key={c} value={c}>
                {formatCategoria(c)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid de produtos */}
      {loading ? (
        <div className="card">
          <p>Carregando...</p>
        </div>
      ) : error ? (
        <div
          className="card"
          style={{ textAlign: "center", padding: "3rem 1rem" }}
        >
          <ServerCrash
            size={48}
            style={{ color: "var(--danger)", marginBottom: "1rem" }}
          />
          <h3 style={{ marginBottom: "0.5rem" }}>
            Não foi possível carregar a loja
          </h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            {error}
          </p>
          <button className="btn btn-primary" onClick={fetchProdutos}>
            <RefreshCw size={16} /> Tentar novamente
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="card"
          style={{ textAlign: "center", padding: "3rem 1rem" }}
        >
          <ShoppingBag
            size={48}
            style={{ color: "var(--text-muted)", marginBottom: "1rem" }}
          />
          <h3 style={{ marginBottom: "0.5rem" }}>
            {produtos.length === 0
              ? "Nenhum produto cadastrado"
              : "Nenhum produto encontrado"}
          </h3>
          <p style={{ color: "var(--text-secondary)" }}>
            {produtos.length === 0
              ? 'Clique em "Novo Produto" para cadastrar o primeiro item do catálogo.'
              : "Ajuste os filtros para ver outros produtos."}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {filtered.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="card"
              onClick={() => setEditing(p)}
              style={{
                padding: 0,
                overflow: "hidden",
                cursor: "pointer",
                opacity: p.disponivel ? 1 : 0.55,
              }}
            >
              <div
                style={{
                  height: "180px",
                  backgroundImage: p.imagem ? `url(${p.imagem})` : "none",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundColor: "var(--bg-primary)",
                  borderBottom: "1px solid var(--border-color)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                {!p.imagem && (
                  <ShoppingBag
                    size={48}
                    style={{ color: "var(--text-muted)" }}
                  />
                )}
                {!p.disponivel && (
                  <span
                    className="badge"
                    style={{
                      position: "absolute",
                      top: "0.75rem",
                      right: "0.75rem",
                      backgroundColor: "rgba(0,0,0,0.7)",
                      color: "var(--text-secondary)",
                      border: "1px solid var(--border-color)",
                    }}
                  >
                    Oculto
                  </span>
                )}
              </div>
              <div style={{ padding: "1rem 1.25rem" }}>
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "var(--accent-gold)",
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                    fontWeight: 600,
                  }}
                >
                  {formatCategoria(p.categoria)}
                </span>
                <h3
                  style={{
                    fontSize: "1.05rem",
                    margin: "0.25rem 0 0.25rem",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {p.nome}
                </h3>
                {p.tamanhos_disponiveis?.length > 0 && (
                  <p
                    style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                  >
                    {p.tamanhos_disponiveis.join(" · ")}
                  </p>
                )}
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.5rem",
                    color: "var(--accent-primary)",
                    marginTop: "0.5rem",
                    letterSpacing: "1px",
                  }}
                >
                  {formatBRL(p.preco)}
                </p>
                <button
                  className="btn btn-secondary"
                  style={{
                    width: "100%",
                    marginTop: "0.75rem",
                    fontSize: "0.8rem",
                    padding: "0.5rem",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    compartilhar(p);
                  }}
                  disabled={!whatsapp_professor || !p.disponivel}
                  title={
                    !whatsapp_professor
                      ? "Aguardando configuração"
                      : !p.disponivel
                        ? "Produto oculto"
                        : "Compartilhar via WhatsApp"
                  }
                >
                  <MessageCircle size={14} /> Compartilhar
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {(editing || creating) && (
          <ProdutoDetalhe
            produto={editing}
            onClose={() => {
              setEditing(null);
              setCreating(false);
            }}
            onSaved={(
              saved: Produto,
              meta?: { created?: boolean | undefined },
            ) => {
              if (meta?.created) {
                setProdutos((prev) => [saved, ...prev]);
              } else {
                setProdutos((prev) =>
                  prev.map((p) => (p.id === saved.id ? { ...p, ...saved } : p)),
                );
              }
              setEditing(null);
              setCreating(false);
            }}
            onDeleted={(id: string) => {
              setProdutos((prev) => prev.filter((p) => p.id !== id));
              setEditing(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Loja;
