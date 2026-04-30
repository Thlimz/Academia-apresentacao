<!-- Deployment trigger: 2026-04-30 -->
# AKXE BJJ — Landing Page + CRM

Landing page dinâmica e CRM completo para a Academia AKXE BJJ ([@akxebjj](https://www.instagram.com/akxebjj/)).

Construído sobre **Vite + React + TypeScript + Tailwind CSS**, com persistência **100% local** via `localStorage` — sem backend, sem banco externo, funciona offline.

---

## Como rodar

```bash
# 1. Instalar dependências
npm install

# 2. Subir o servidor de desenvolvimento (abre o navegador automaticamente)
npm run dev

# 3. Para gerar build de produção
npm run build
npm run preview
```

A aplicação abre em `http://localhost:5173`.

---

## Estrutura

### Landing page — `/`

Inclui todas as seções da estrutura proposta:

- **Topo / Hero** — logo do time, nome da academia, CTA "Agendar Aula Experimental"
- **Sobre o Mestre** — graduação, experiência, conquistas, filosofia
- **História do Time** — origem, valores, missão
- **Aulas e horários** — Jiu-Jitsu, Muay Thai, Defesa Pessoal e Infantil, com grade dinâmica por modalidade
- **Dicas e vídeos curtos** — técnicas básicas, defesa pessoal, posições
- **Calendário de campeonatos** — sincronizado com o CRM (status confirmado/previsto)
- **Loja do Time** — kimono, rash guard, patch, caneleira, luva, camisetas
- **Localização** — endereço, referência, mapa do Google Maps embutido + botão para abrir no app
- **Agendamento** — formulário Nome / WhatsApp / Modalidade / Melhor horário / Origem que envia automaticamente para o CRM
- **Rodapé** — endereço, horários, WhatsApp, Instagram

### CRM — `/admin`

Acesse via:
- Botão "CRM" no topo da landing page
- Link "Acesso CRM →" no rodapé
- Direto pela URL `/admin`

#### Módulos implementados

| Módulo | Rota | Descrição |
|---|---|---|
| **1. Dashboard** | `/admin/dashboard` | KPIs: alunos ativos, leads do mês, aulas marcadas, inadimplentes, próximas competições, receita prevista, presença da semana |
| **2. Leads** | `/admin/leads` | Pipeline completo (Novo lead → Contatado → Aula marcada → Compareceu → Virou aluno). Filtro por status, busca, integração WhatsApp |
| **3. Alunos** | `/admin/students` | Cadastro completo: nome, WhatsApp, nascimento, peso, categoria, faixa, grau, modalidade, responsável, data de início, status, mensalidade |
| **4. Presença** | `/admin/attendance` | Chamada por data e modalidade, ranking de mais frequentes (30d), alerta de alunos ausentes (14d) |
| **5. Graduação** | `/admin/graduation` | Faixa atual, grau, data da última graduação, próxima prevista, observações do professor |
| **6. Categoria de Peso** | `/admin/weight` | Peso atual, categoria, histórico de pesagem com variação |
| **7. Competições** | `/admin/competitions` | Cadastro de eventos, inscrições por aluno, status (Inscrito/Pago/Pendente/Competiu/Medalhou), valores e resultados |
| **8. Financeiro** | `/admin/financial` | Mensalidades, competições, loja, com status Pago/Pendente/Atrasado e totais consolidados |

---

## Fluxo ideal (já funcional)

1. Visitante acessa a landing page
2. Clica em **"Agendar Aula Experimental"** e preenche o formulário
3. Lead entra **automaticamente no CRM** com status `Novo lead`
4. Badge no menu lateral e sino de notificação acendem em tempo real
5. Professor entra em `/admin/leads`, conversa pelo WhatsApp e atualiza o status
6. Após aula → muda para `Compareceu`
7. Se fechar matrícula → cadastra em `Alunos` e o ciclo continua (presença, graduação, financeiro, competições)

---

## Dados de exemplo

Na primeira execução o sistema carrega uma base de exemplo (5 alunos, 3 leads, 3 competições, 5 lançamentos financeiros, presenças). Para resetar a qualquer momento, use o botão **"Resetar dados"** no canto inferior do menu lateral do CRM.

Toda a base é salva em `localStorage` na chave `akxe-crm:v1`. Isso significa:
- Os dados ficam no navegador do dispositivo
- Para usar em produção real, basta plugar em uma API (a camada `src/lib/storage.ts` é o ponto único de troca)

---

## Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- React Router 6
- Lucide React (ícones)

---

## Próximos passos sugeridos

- [ ] Substituir `localStorage` por API real (Node/Express + Postgres ou Supabase)
- [ ] Trocar imagens placeholder por fotos reais da academia
- [ ] Adicionar autenticação no `/admin`
- [ ] Integrar envio de WhatsApp automático ao receber novo lead (Twilio / Z-API)
- [ ] PWA para professor usar no celular durante a chamada

OSS! 🥋
