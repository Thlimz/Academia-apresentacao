import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { LeadOrigem, Modalidade } from "../../lib/types";
import { updateData, uid } from "../../lib/storage";

const MODALIDADES: Modalidade[] = ["Jiu-Jitsu", "Muay Thai", "Infantil"];
const ORIGENS: LeadOrigem[] = [
  "Instagram",
  "Google",
  "Indicação",
  "Site",
  "WhatsApp",
];
const DIAS = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

export default function BookingForm() {
  const [form, setForm] = useState({
    nome: "",
    whatsapp: "",
    modalidade: [] as Modalidade[],
    diaSemana: "",
    horario: "",
    origem: "Site" as LeadOrigem,
  });
  const [sent, setSent] = useState(false);

  const toggleModalidade = (m: Modalidade) => {
    setForm((prev) => ({
      ...prev,
      modalidade: prev.modalidade.includes(m)
        ? prev.modalidade.filter((x) => x !== m)
        : [...prev.modalidade, m],
    }));
  };

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.nome.trim() ||
      !form.whatsapp.trim() ||
      form.modalidade.length === 0
    )
      return;

    const partes = [form.diaSemana, form.horario].filter(Boolean);
    const melhorHorario = partes.length > 0 ? partes.join(" às ") : undefined;

    updateData((d) => {
      d.leads.unshift({
        id: uid("lead"),
        nome: form.nome.trim(),
        whatsapp: form.whatsapp.trim(),
        modalidade: form.modalidade,
        melhorHorario,
        dataCadastro: new Date().toISOString(),
        origem: form.origem,
        status: "Novo lead",
      });
    });

    setSent(true);
    setTimeout(() => {
      setSent(false);
      setForm({
        nome: "",
        whatsapp: "",
        modalidade: [],
        diaSemana: "",
        horario: "",
        origem: "Site",
      });
    }, 4000);
  };

  return (
    <section
      id="agendar"
      className="relative overflow-hidden bg-akxe-black py-24"
    >
      <div className="absolute inset-0 bg-mat-pattern" />
      <div className="absolute -left-40 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-akxe-blood/20 blur-3xl" />
      <div className="absolute -right-40 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-akxe-silver/10 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 md:px-8">
        <div className="mb-10 text-center">
          <span className="section-eyebrow">Aula Experimental Gratuita</span>
          <h2 className="section-title">
            Pisa no <span className="text-akxe-blood">tatame</span>
          </h2>
          <p className="mx-auto max-w-2xl text-white/70">
            Preencha o formulário e nosso time entra em contato para marcar sua
            aula experimental. Sem custo, sem compromisso.
          </p>
        </div>

        <div className="card relative overflow-hidden border-akxe-blood/30 p-8 md:p-10">
          {sent ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="mb-4 text-akxe-silver" size={64} />
              <h3 className="mb-2 font-display text-3xl text-white">
                Recebemos!
              </h3>
              <p className="max-w-md text-white/70">
                Seu cadastro foi enviado para o time Sua Academia. Você receberá uma
                mensagem no WhatsApp em breve para confirmar sua aula
                experimental. <strong>OSS!</strong>
              </p>
            </div>
          ) : (
            <form onSubmit={handle} className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="label" htmlFor="nome">
                  Nome completo *
                </label>
                <input
                  id="nome"
                  className="input"
                  required
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="Como você quer ser chamado"
                />
              </div>

              <div>
                <label className="label" htmlFor="whats">
                  WhatsApp *
                </label>
                <input
                  id="whats"
                  className="input"
                  required
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm({ ...form, whatsapp: e.target.value })
                  }
                  placeholder="(11) 99999-9999"
                />
              </div>

              <div className="md:col-span-2">
                <label className="label">Modalidade de interesse *</label>
                <div className="flex flex-wrap gap-3 mt-1">
                  {MODALIDADES.map((m) => (
                    <label
                      key={m}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
                        form.modalidade.includes(m)
                          ? "border-akxe-blood bg-akxe-blood/20 text-white"
                          : "border-white/10 bg-white/5 text-white/60 hover:border-white/30"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={form.modalidade.includes(m)}
                        onChange={() => toggleModalidade(m)}
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="label" htmlFor="dia">
                  Dia da semana
                </label>
                <select
                  id="dia"
                  className="select"
                  value={form.diaSemana}
                  onChange={(e) =>
                    setForm({ ...form, diaSemana: e.target.value })
                  }
                >
                  <option value="">Selecione...</option>
                  {DIAS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="hr">
                  Horário
                </label>
                <input
                  id="hr"
                  type="time"
                  className="input"
                  value={form.horario}
                  onChange={(e) =>
                    setForm({ ...form, horario: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="label" htmlFor="org">
                  Como nos conheceu
                </label>
                <select
                  id="org"
                  className="select"
                  value={form.origem}
                  onChange={(e) =>
                    setForm({ ...form, origem: e.target.value as LeadOrigem })
                  }
                >
                  {ORIGENS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 mt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-white/40">
                  Ao enviar, você concorda em ser contatado via WhatsApp para
                  confirmação.
                </p>
                <button type="submit" className="btn-primary">
                  Enviar e agendar <Send size={16} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
