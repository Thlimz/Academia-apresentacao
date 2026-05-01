import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Trash2,
  Tag,
  ImageIcon,
  ToggleRight,
  ShoppingBag,
  Upload,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { CATEGORIAS_PRODUTO, formatCategoria } from "../../constants";
import type { Produto, ProdutoRascunho } from "../../lib/produto";
import { API_BASE } from "../../lib/api";

const API = `${API_BASE}/api/produtos`;
const UPLOAD_API = `${API_BASE}/api/uploads`;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

interface Props {
  produto: Produto | null;
  onClose: () => void;
  onSaved: (saved: Produto, meta?: { created?: boolean }) => void;
  onDeleted: (id: string) => void;
}

const ProdutoDetalhe = ({ produto, onClose, onSaved, onDeleted }: Props) => {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const setToken = useAuthStore((s) => s.setToken);
  const isCreating = !produto || !produto.id;

  const handleUnauthorized = () => {
    setToken(null);
    navigate("/login", { state: { from: "/admin/loja" }, replace: true });
  };
  const [form, setForm] = useState<ProdutoRascunho>({
    nome: "",
    categoria: "kimono",
    descricao: "",
    preco: 0,
    imagem: "",
    tamanhos_disponiveis: [],
    disponivel: true,
  });
  const [tamanhosText, setTamanhosText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCreating) {
      setForm({
        nome: "",
        categoria: "kimono",
        descricao: "",
        preco: 0,
        imagem: "",
        tamanhos_disponiveis: [],
        disponivel: true,
      });
      setTamanhosText("");
    } else {
      setForm({
        nome: produto.nome ?? "",
        categoria: produto.categoria ?? "kimono",
        descricao: produto.descricao ?? "",
        preco: produto.preco ?? 0,
        imagem: produto.imagem ?? "",
        tamanhos_disponiveis: produto.tamanhos_disponiveis ?? [],
        disponivel: produto.disponivel ?? true,
      });
      setTamanhosText((produto.tamanhos_disponiveis ?? []).join(", "));
    }
    setConfirmDelete(false);
    setError(null);
  }, [produto, isCreating]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const setField = <K extends keyof ProdutoRascunho>(
    k: K,
    v: ProdutoRascunho[K],
  ) => setForm((f) => ({ ...f, [k]: v }));

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!file.type.startsWith("image/")) {
      setUploadError("Selecione um arquivo de imagem.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(
        `Arquivo muito grande. Máximo: ${MAX_UPLOAD_BYTES / (1024 * 1024)}MB.`,
      );
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch(UPLOAD_API, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!r.ok) {
        let msg = `Falha no upload (HTTP ${r.status})`;
        try {
          const body = await r.json();
          if (body?.detail) msg = body.detail;
        } catch {
          /* ignore */
        }
        throw new Error(msg);
      }
      const data = await r.json();
      setField("imagem", data.url);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Falha no upload.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setError(null);
    const tamanhos = tamanhosText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      ...form,
      tamanhos_disponiveis: tamanhos,
      preco: Number(form.preco),
    };
    try {
      const url = isCreating ? API : `${API}/${produto!.id}`;
      const method = isCreating ? "POST" : "PUT";
      const r = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (r.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!r.ok) throw new Error(`Servidor respondeu ${r.status}`);
      const saved = await r.json();
      onSaved(saved, { created: isCreating });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setError(null);
    try {
      const r = await fetch(`${API}/${produto!.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!r.ok) throw new Error(`Servidor respondeu ${r.status}`);
      onDeleted(produto!.id!);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Falha ao excluir.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        backdropFilter: "blur(6px)",
        zIndex: 200,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "4rem 1rem",
        overflowY: "auto",
      }}
    >
      <motion.div
        initial={{ y: 30, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="card"
        style={{
          width: "100%",
          maxWidth: "640px",
          padding: 0,
          overflow: "hidden",
          marginBottom: "4rem",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "1.5rem 2rem",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            background:
              "linear-gradient(180deg, rgba(232, 185, 35, 0.08) 0%, transparent 100%)",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "8px",
              backgroundColor: "var(--bg-primary)",
              border: "1px solid var(--border-color)",
              backgroundImage: form.imagem ? `url(${form.imagem})` : "none",
              backgroundSize: "cover",
              backgroundPosition: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {!form.imagem && (
              <ShoppingBag size={22} style={{ color: "var(--text-muted)" }} />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2
              style={{
                fontSize: "1.25rem",
                marginBottom: "0.25rem",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {isCreating ? "Novo Produto" : form.nome || "Sem nome"}
            </h2>
            <span
              style={{
                fontSize: "0.7rem",
                color: "var(--accent-gold)",
                textTransform: "uppercase",
                letterSpacing: "2px",
              }}
            >
              {isCreating
                ? "Cadastrando produto"
                : formatCategoria(form.categoria)}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
              padding: "0.5rem",
            }}
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ padding: "2rem" }}>
          <Section title="Identificação" icon={Tag}>
            <Field label="Nome">
              <input
                className="form-input"
                type="text"
                required
                minLength={2}
                value={form.nome}
                onChange={(e) => setField("nome", e.target.value)}
                placeholder="Ex.: Kimono Trançado A2"
              />
            </Field>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <Field label="Categoria">
                <select
                  className="form-input"
                  value={form.categoria}
                  onChange={(e) => setField("categoria", e.target.value)}
                >
                  {CATEGORIAS_PRODUTO.map((c) => (
                    <option key={c} value={c}>
                      {formatCategoria(c)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Preço (R$)">
                <input
                  className="form-input"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={form.preco}
                  onChange={(e) => setField("preco", Number(e.target.value))}
                />
              </Field>
            </div>
            <Field label="Descrição">
              <textarea
                className="form-input"
                rows={3}
                value={form.descricao}
                onChange={(e) => setField("descricao", e.target.value)}
                placeholder="Detalhes do produto, material, observações..."
                style={{ resize: "vertical", fontFamily: "inherit" }}
              />
            </Field>
          </Section>

          <Section title="Imagem" icon={ImageIcon}>
            {form.imagem && (
              <div
                style={{
                  marginBottom: "0.75rem",
                  height: "180px",
                  borderRadius: "8px",
                  border: "1px solid var(--border-color)",
                  backgroundImage: `url(${form.imagem})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundColor: "var(--bg-primary)",
                  position: "relative",
                }}
              >
                <button
                  type="button"
                  onClick={() => setField("imagem", "")}
                  className="btn btn-secondary"
                  style={{
                    position: "absolute",
                    top: "0.5rem",
                    right: "0.5rem",
                    padding: "0.4rem 0.7rem",
                    fontSize: "0.75rem",
                    backgroundColor: "rgba(0,0,0,0.7)",
                  }}
                  title="Remover imagem"
                >
                  <X size={14} /> Remover
                </button>
              </div>
            )}

            <div
              style={{
                display: "flex",
                gap: "0.75rem",
                flexWrap: "wrap",
                marginBottom: "0.75rem",
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                style={{ flex: "1 1 200px" }}
              >
                {uploading ? (
                  <>
                    <Loader2
                      size={16}
                      style={{ animation: "spin 1s linear infinite" }}
                    />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Upload size={16} /> Escolher do computador
                  </>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileSelected}
                style={{ display: "none" }}
              />
            </div>

            <Field label="ou colar URL externa">
              <input
                className="form-input"
                type="url"
                value={form.imagem}
                onChange={(e) => setField("imagem", e.target.value)}
                placeholder="https://..."
              />
            </Field>

            {uploadError && (
              <div
                style={{
                  padding: "0.6rem 0.875rem",
                  borderRadius: "6px",
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                  color: "var(--danger)",
                  fontSize: "0.8rem",
                  marginTop: "0.5rem",
                }}
              >
                {uploadError}
              </div>
            )}

            <small
              style={{
                display: "block",
                marginTop: "0.5rem",
                color: "var(--text-muted)",
                fontSize: "0.75rem",
              }}
            >
              Formatos: JPEG, PNG, WebP, GIF. Máximo 5MB.
            </small>
          </Section>

          <Section title="Variações & Disponibilidade" icon={ToggleRight}>
            <Field label="Tamanhos disponíveis (separados por vírgula)">
              <input
                className="form-input"
                type="text"
                value={tamanhosText}
                onChange={(e) => setTamanhosText(e.target.value)}
                placeholder="Ex.: A1, A2, A3 — ou: P, M, G, GG"
              />
              <small
                style={{
                  display: "block",
                  marginTop: "0.5rem",
                  color: "var(--text-muted)",
                  fontSize: "0.75rem",
                }}
              >
                Para tamanho único, escreva &quot;único&quot;.
              </small>
            </Field>

            <button
              type="button"
              onClick={() => setField("disponivel", !form.disponivel)}
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                backgroundColor: "var(--bg-primary)",
                border: `1px solid ${form.disponivel ? "var(--success)" : "var(--text-muted)"}`,
                borderRadius: "8px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                textAlign: "left",
                color: "var(--text-primary)",
              }}
            >
              <ToggleRight
                size={20}
                style={{
                  color: form.disponivel
                    ? "var(--success)"
                    : "var(--text-muted)",
                  transform: form.disponivel ? "none" : "rotate(180deg)",
                  transition: "transform 0.2s ease",
                }}
              />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 500, fontSize: "0.875rem" }}>
                  Disponível na loja
                </p>
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: form.disponivel
                      ? "var(--success)"
                      : "var(--text-muted)",
                    marginTop: "2px",
                  }}
                >
                  {form.disponivel
                    ? "Aparece na Landing pública"
                    : "Esgotado / oculto da Landing"}
                </p>
              </div>
            </button>
          </Section>

          {error && (
            <div
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                borderRadius: "8px",
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                color: "var(--danger)",
                fontSize: "0.875rem",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          {/* Footer */}
          <div
            style={{
              marginTop: "2rem",
              paddingTop: "1.5rem",
              borderTop: "1px solid var(--border-color)",
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              justifyContent: isCreating ? "flex-end" : "space-between",
            }}
          >
            <AnimatePresence mode="wait">
              {isCreating ? null : confirmDelete ? (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{ color: "var(--danger)", fontSize: "0.875rem" }}
                  >
                    Excluir produto?
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setConfirmDelete(false)}
                    disabled={saving}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="btn"
                    style={{ backgroundColor: "var(--danger)", color: "#fff" }}
                  >
                    <Trash2 size={16} /> Confirmar
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  key="trash"
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setConfirmDelete(true)}
                  className="btn btn-secondary"
                  style={{
                    color: "var(--danger)",
                    borderColor: "rgba(239,68,68,0.3)",
                  }}
                  disabled={saving}
                >
                  <Trash2 size={16} /> Excluir
                </motion.button>
              )}
            </AnimatePresence>

            <div
              style={{ display: "flex", gap: "0.75rem", marginLeft: "auto" }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                <Save size={16} />{" "}
                {saving
                  ? isCreating
                    ? "Cadastrando..."
                    : "Salvando..."
                  : isCreating
                    ? "Cadastrar"
                    : "Salvar"}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

const Section = ({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) => (
  <div style={{ marginBottom: "1.75rem" }}>
    <h3
      style={{
        fontSize: "0.75rem",
        textTransform: "uppercase",
        letterSpacing: "2px",
        color: "var(--accent-gold)",
        marginBottom: "0.75rem",
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
      }}
    >
      {Icon && <Icon size={14} />} {title}
    </h3>
    {children}
  </div>
);

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="form-group" style={{ marginBottom: "1rem" }}>
    <label className="form-label">{label}</label>
    {children}
  </div>
);

export default ProdutoDetalhe;
