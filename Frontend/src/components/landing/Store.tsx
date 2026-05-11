import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { fadeUp, stagger, inViewOnce } from "./motionPresets";
import { useConfig, buildWhatsAppLink } from "../../hooks/useConfig";
import { formatCategoria, formatBRL } from "../../constants";
import { API_BASE } from "../../lib/api";

interface Produto {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  imagem: string;
  tamanhos_disponiveis: string[];
  disponivel: boolean;
}

const cardVariant = {
  hidden: { opacity: 0, y: 50, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

const Store = () => {
  const { whatsapp_professor } = useConfig();
  const whatsappTarget = whatsapp_professor || "5521995216834";
  const [products, setProducts] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/produtos?disponivel_only=true`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const handleBuy = (product: Produto) => {
    const link = buildWhatsAppLink(
      whatsappTarget,
      `Olá, mestre! Tenho interesse no produto: ${product.nome}.${
        product.tamanhos_disponiveis?.length
          ? ` Tamanhos disponíveis: ${product.tamanhos_disponiveis.join(", ")}.`
          : ""
      } Poderia me passar dados para PIX?`,
    );
    if (link === "#") return;
    window.open(link, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="section-padding" id="loja">
      <motion.h2
        className="section-title"
        style={{ textAlign: "center" }}
        initial="hidden"
        whileInView="show"
        viewport={inViewOnce}
        variants={fadeUp}
      >
        Loja <span style={{ color: "var(--accent-primary)" }}>Oficial</span>
      </motion.h2>

      <motion.p
        initial="hidden"
        whileInView="show"
        viewport={inViewOnce}
        variants={fadeUp}
        style={{
          textAlign: "center",
          color: "var(--text-secondary)",
          marginBottom: "3rem",
          maxWidth: "600px",
          margin: "0 auto 3rem",
        }}
      >
        Vista a nossa armadura. Adquira os produtos oficiais do time diretamente
        com o professor.
      </motion.p>

      {loading ? (
        <p style={{ textAlign: "center", color: "var(--text-muted)" }}>
          Carregando...
        </p>
      ) : products.length === 0 ? (
        <p style={{ textAlign: "center", color: "var(--text-muted)" }}>
          Catálogo em breve.
        </p>
      ) : (
        <motion.div
          className="store-grid"
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          variants={stagger(0.15, 0.15)}
          style={{ maxWidth: "1200px", margin: "0 auto" }}
        >
          {products.map((product) => (
            <motion.div
              className="product-card"
              key={product.id}
              variants={cardVariant}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
            >
              <div
                className="product-image"
                style={{
                  backgroundImage: product.imagem
                    ? `url(${product.imagem})`
                    : "none",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {!product.imagem && (
                  <ShoppingBag
                    size={48}
                    style={{ color: "var(--text-muted)" }}
                  />
                )}
              </div>
              <div className="product-info">
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  {formatCategoria(product.categoria)}
                </span>
                <h3 style={{ fontSize: "1.25rem", marginTop: "0.5rem" }}>
                  {product.nome}
                </h3>
                {product.tamanhos_disponiveis?.length > 0 && (
                  <p
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-muted)",
                      marginTop: "0.25rem",
                    }}
                  >
                    {product.tamanhos_disponiveis.join(" · ")}
                  </p>
                )}
                <p className="product-price">{formatBRL(product.preco)}</p>
                <motion.button
                  onClick={() => handleBuy(product)}
                  className="btn-primary"
                  style={{ width: "100%", marginTop: "1rem" }}
                  whileTap={{ scale: 0.96 }}
                  disabled={!whatsappTarget}
                  title={
                    !whatsappTarget
                      ? "Aguardando configuração do servidor"
                      : undefined
                  }
                >
                  <ShoppingBag size={18} /> Tenho Interesse
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
};

export default Store;
