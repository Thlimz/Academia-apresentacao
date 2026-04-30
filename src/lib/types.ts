export type Modalidade = 'Jiu-Jitsu' | 'Muay Thai' | 'Infantil';

export type LeadOrigem = 'Instagram' | 'Google' | 'Indicação' | 'Site' | 'WhatsApp';

export type LeadStatus =
  | 'Novo lead'
  | 'Contatado'
  | 'Aula marcada'
  | 'Compareceu'
  | 'Não compareceu'
  | 'Virou aluno'
  | 'Perdido';

export interface Lead {
  id: string;
  nome: string;
  whatsapp: string;
  modalidade: Modalidade[];
  melhorHorario?: string;
  dataCadastro: string; // ISO
  origem: LeadOrigem;
  status: LeadStatus;
  observacoes?: string;
}

export type Faixa =
  | 'Branca'
  | 'Cinza' // infantil
  | 'Amarela' // infantil
  | 'Laranja' // infantil
  | 'Verde' // infantil
  | 'Azul'
  | 'Roxa'
  | 'Marrom'
  | 'Preta';

export type CategoriaPeso =
  | 'Galo'
  | 'Pluma'
  | 'Pena'
  | 'Leve'
  | 'Médio'
  | 'Meio-Pesado'
  | 'Pesado'
  | 'Super-Pesado'
  | 'Pesadíssimo';

export type StatusAluno = 'Ativo' | 'Pausado' | 'Cancelado';

export interface Aluno {
  id: string;
  nomeCompleto: string;
  whatsapp: string;
  dataNascimento: string; // ISO
  peso: number; // kg
  categoriaPeso: CategoriaPeso;
  faixa: Faixa;
  grau: number; // 0-4
  modalidades: Modalidade[]; // uma ou mais modalidades praticadas
  aulasPorSemana?: number;   // quantas aulas semanais o aluno se matriculou
  responsavel?: string;
  whatsappResponsavel?: string;
  dataInicio: string; // ISO
  status: StatusAluno;
  ultimaGraduacao?: string; // ISO
  proximaGraduacaoPrevista?: string; // ISO
  observacoesGraduacao?: string;
  historicoPesagem?: { data: string; peso: number }[];
  mensalidadeValor: number;
  diaVencimento: number;
}

export interface Presenca {
  id: string;
  alunoId: string;
  data: string;        // ISO YYYY-MM-DD
  presente: boolean;
  modalidade: Modalidade;
  aulasDoDia?: number; // 1 por padrão — permite registrar aulas extras no mesmo dia
  observacao?: string; // observação livre para o dia
}

export type StatusCompeticao =
  | 'Previsto'
  | 'Em andamento'
  | 'Encerrado';

export type StatusInscricao =
  | 'Inscrito'
  | 'Pago'
  | 'Pendente'
  | 'Competiu'
  | 'Medalhou';

export interface InscricaoCompeticao {
  alunoId: string;
  valor: number;
  status: StatusInscricao;
  inscrito?: boolean;
  resultado?: string;
}

export interface Competicao {
  id: string;
  nome: string;
  data: string;        // legado (ISO) — usar dataInicio quando disponível
  dataInicio: string;  // ISO YYYY-MM-DD
  dataFim: string;     // ISO YYYY-MM-DD
  local: string;
  status: StatusCompeticao; // calculado em runtime; salvo apenas como fallback
  modalidade: Modalidade;
  inscricoes: InscricaoCompeticao[];
}

export type TipoFinanceiro = 'Mensalidade' | 'Competição' | 'Loja' | 'Outro';
export type StatusPagamento = 'Pago' | 'Pendente' | 'Atrasado';

export interface Financeiro {
  id: string;
  alunoId?: string;
  alunoNome?: string;
  tipo: TipoFinanceiro;
  descricao: string;
  valor: number;
  vencimento: string; // ISO
  pagamento?: string; // ISO
  status: StatusPagamento;
}

export type UserRole = 'admin' | 'professor';

export interface Usuario {
  id: string;
  login: string;
  senha: string; // plaintext — apenas demo localStorage
  nome: string;
  role: UserRole;
  dataCadastro: string;
  ativo: boolean;
}

export interface AppData {
  leads: Lead[];
  alunos: Aluno[];
  presencas: Presenca[];
  competicoes: Competicao[];
  financeiro: Financeiro[];
  usuarios: Usuario[];
}
