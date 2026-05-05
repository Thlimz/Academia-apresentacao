import { loadData, saveData, uid, updateData } from "./storage";
import type { AppData } from "./types";

export function seedIfEmpty() {
  const current = loadData();
  if (
    current.leads.length === 0 &&
    current.alunos.length === 0 &&
    current.competicoes.length === 0
  ) {
    saveData(buildSeed());
  }
  // Garante que o admin inicial existe
  ensureAdminUser();
}

function ensureAdminUser() {
  const current = loadData();

  // Migração: renomeia logins antigos que tinham espaço ('Admin 123' → 'Admin123')
  const old = current.usuarios.find((u) => u.login === "Admin 123");
  if (old) {
    updateData((d) => {
      const found = d.usuarios.find((u) => u.login === "Admin 123");
      if (found) found.login = "Admin123";
    });
    return;
  }

  const exists = current.usuarios.some((u) => u.login === "Admin123");
  if (!exists) {
    updateData((d) => {
      d.usuarios.push({
        id: uid("usr"),
        login: "Admin123",
        senha: "Admin123",
        nome: "Mestre Sua Academia",
        role: "admin",
        dataCadastro: new Date().toISOString(),
        ativo: true,
      });
    });
  }
}

function buildSeed(): AppData {
  const today = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const daysAgo = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return iso(d);
  };
  const daysAhead = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  /** Retorna o dia útil (Seg–Sex) mais próximo, n dias atrás */
  const weekdayAgo = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1);
    return iso(d);
  };

  const aluno1 = uid("alu");
  const aluno2 = uid("alu");
  const aluno3 = uid("alu");
  const aluno4 = uid("alu");
  const aluno5 = uid("alu");

  return {
    leads: [
      {
        id: uid("lead"),
        nome: "Carlos Eduardo",
        whatsapp: "(11) 98712-3344",
        modalidade: ["Jiu-Jitsu"],
        melhorHorario: "19h",
        dataCadastro: daysAgo(2),
        origem: "Instagram",
        status: "Novo lead",
      },
      {
        id: uid("lead"),
        nome: "Mariana Souza",
        whatsapp: "(11) 99887-2211",
        modalidade: ["Muay Thai"],
        melhorHorario: "Sábado manhã",
        dataCadastro: daysAgo(5),
        origem: "Google",
        status: "Aula marcada",
      },
      {
        id: uid("lead"),
        nome: "Pedro Henrique",
        whatsapp: "(11) 97123-4422",
        modalidade: ["Muay Thai"],
        melhorHorario: "20h",
        dataCadastro: daysAgo(9),
        origem: "Indicação",
        status: "Compareceu",
      },
    ],
    alunos: [
      {
        id: aluno1,
        nomeCompleto: "Lucas Almeida",
        whatsapp: "(11) 98000-1100",
        dataNascimento: "1995-04-12",
        peso: 78,
        categoriaPeso: "Médio",
        faixa: "Roxa",
        grau: 2,
        modalidades: ["Jiu-Jitsu"],
        dataInicio: "2021-03-15",
        status: "Ativo",
        ultimaGraduacao: daysAgo(120),
        proximaGraduacaoPrevista: daysAhead(180),
        mensalidadeValor: 220,
        diaVencimento: 5,
        historicoPesagem: [
          { data: daysAgo(60), peso: 79 },
          { data: daysAgo(30), peso: 78.5 },
          { data: daysAgo(7), peso: 78 },
        ],
      },
      {
        id: aluno2,
        nomeCompleto: "Beatriz Oliveira",
        whatsapp: "(11) 98111-2233",
        dataNascimento: "1998-09-23",
        peso: 62,
        categoriaPeso: "Pena",
        faixa: "Azul",
        grau: 3,
        modalidades: ["Jiu-Jitsu"],
        dataInicio: "2022-08-01",
        status: "Ativo",
        ultimaGraduacao: daysAgo(60),
        proximaGraduacaoPrevista: daysAhead(220),
        mensalidadeValor: 220,
        diaVencimento: 10,
      },
      {
        id: aluno3,
        nomeCompleto: "Rafael Santos",
        whatsapp: "(11) 98222-3344",
        dataNascimento: "1990-01-10",
        peso: 95,
        categoriaPeso: "Pesado",
        faixa: "Marrom",
        grau: 1,
        modalidades: ["Jiu-Jitsu"],
        dataInicio: "2018-02-20",
        status: "Ativo",
        ultimaGraduacao: daysAgo(200),
        proximaGraduacaoPrevista: daysAhead(120),
        mensalidadeValor: 240,
        diaVencimento: 15,
      },
      {
        id: aluno4,
        nomeCompleto: "Gustavo Lima (Infantil)",
        whatsapp: "(11) 99777-5544",
        dataNascimento: "2014-06-18",
        peso: 38,
        categoriaPeso: "Galo",
        faixa: "Amarela",
        grau: 1,
        modalidades: ["Jiu-Jitsu"],
        responsavel: "Aline Lima",
        dataInicio: "2023-04-05",
        status: "Ativo",
        mensalidadeValor: 180,
        diaVencimento: 8,
      },
      {
        id: aluno5,
        nomeCompleto: "Juliana Castro",
        whatsapp: "(11) 99654-7788",
        dataNascimento: "1992-11-30",
        peso: 58,
        categoriaPeso: "Pluma",
        faixa: "Branca",
        grau: 4,
        modalidades: ["Muay Thai"],
        dataInicio: "2024-09-10",
        status: "Ativo",
        mensalidadeValor: 200,
        diaVencimento: 20,
      },
    ],
    presencas: [
      {
        id: uid("p"),
        alunoId: aluno1,
        data: weekdayAgo(1),
        presente: true,
        modalidade: "Jiu-Jitsu",
      },
      {
        id: uid("p"),
        alunoId: aluno2,
        data: weekdayAgo(1),
        presente: true,
        modalidade: "Jiu-Jitsu",
      },
      {
        id: uid("p"),
        alunoId: aluno3,
        data: weekdayAgo(1),
        presente: false,
        modalidade: "Jiu-Jitsu",
      },
      {
        id: uid("p"),
        alunoId: aluno1,
        data: weekdayAgo(3),
        presente: true,
        modalidade: "Jiu-Jitsu",
      },
      {
        id: uid("p"),
        alunoId: aluno2,
        data: weekdayAgo(3),
        presente: true,
        modalidade: "Jiu-Jitsu",
      },
      {
        id: uid("p"),
        alunoId: aluno4,
        data: weekdayAgo(2),
        presente: true,
        modalidade: "Jiu-Jitsu",
      },
      {
        id: uid("p"),
        alunoId: aluno5,
        data: weekdayAgo(2),
        presente: true,
        modalidade: "Muay Thai",
      },
    ],
    competicoes: [
      {
        id: uid("cmp"),
        nome: "Copa Sua Academia Open",
        data: daysAhead(25),
        dataInicio: daysAhead(25),
        dataFim: daysAhead(26),
        local: "Ginásio Municipal — São Paulo/SP",
        status: "Previsto",
        modalidade: "Jiu-Jitsu",
        inscricoes: [
          { alunoId: aluno1, valor: 180, status: "Pago" },
          { alunoId: aluno2, valor: 180, status: "Pendente" },
          { alunoId: aluno3, valor: 200, status: "Inscrito" },
        ],
      },
      {
        id: uid("cmp"),
        nome: "Sul-Americano de Jiu-Jitsu",
        data: daysAhead(60),
        dataInicio: daysAhead(60),
        dataFim: daysAhead(62),
        local: "Curitiba/PR",
        status: "Previsto",
        modalidade: "Jiu-Jitsu",
        inscricoes: [{ alunoId: aluno3, valor: 350, status: "Inscrito" }],
      },
      {
        id: uid("cmp"),
        nome: "Campeonato Estadual",
        data: daysAgo(40),
        dataInicio: daysAgo(41),
        dataFim: daysAgo(40),
        local: "Santos/SP",
        status: "Encerrado",
        modalidade: "Jiu-Jitsu",
        inscricoes: [
          {
            alunoId: aluno1,
            valor: 150,
            status: "Medalhou",
            resultado: "Ouro",
          },
          {
            alunoId: aluno2,
            valor: 150,
            status: "Competiu",
            resultado: "5º lugar",
          },
        ],
      },
    ],
    financeiro: [
      {
        id: uid("fin"),
        alunoId: aluno1,
        alunoNome: "Lucas Almeida",
        tipo: "Mensalidade",
        descricao: "Mensalidade do mês",
        valor: 220,
        vencimento: daysAhead(2),
        status: "Pendente",
      },
      {
        id: uid("fin"),
        alunoId: aluno2,
        alunoNome: "Beatriz Oliveira",
        tipo: "Mensalidade",
        descricao: "Mensalidade do mês",
        valor: 220,
        vencimento: daysAgo(5),
        status: "Atrasado",
      },
      {
        id: uid("fin"),
        alunoId: aluno3,
        alunoNome: "Rafael Santos",
        tipo: "Mensalidade",
        descricao: "Mensalidade do mês",
        valor: 240,
        vencimento: daysAgo(15),
        pagamento: daysAgo(15),
        status: "Pago",
      },
      {
        id: uid("fin"),
        alunoId: aluno1,
        alunoNome: "Lucas Almeida",
        tipo: "Competição",
        descricao: "Inscrição Copa Sua Academia Open",
        valor: 180,
        vencimento: daysAhead(10),
        pagamento: daysAgo(2),
        status: "Pago",
      },
      {
        id: uid("fin"),
        tipo: "Loja",
        descricao: "Venda de Kimono",
        valor: 480,
        vencimento: daysAgo(3),
        pagamento: daysAgo(3),
        status: "Pago",
      },
    ],
    usuarios: [
      {
        id: uid("usr"),
        login: "Admin123",
        senha: "Admin123",
        nome: "Mestre Sua Academia",
        role: "admin",
        dataCadastro: new Date().toISOString(),
        ativo: true,
      },
    ],
  };
}
