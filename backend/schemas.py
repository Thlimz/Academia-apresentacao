from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


# =======================
# USER SCHEMAS
# =======================
class UserBase(BaseModel):
    username: str


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: str
    is_active: bool
    must_change_password: bool = False

    class Config:
        from_attributes = True


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class ResetPasswordResponse(BaseModel):
    """Devolvida quando o admin reseta a senha de outro usuário."""

    username: str
    senha_provisoria: str


# =======================
# AUTH SCHEMAS
# =======================
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


# =======================
# ALUNO SCHEMAS
# =======================
class CompeticaoBase(BaseModel):
    nome: str
    data: str
    local: str
    inscrito: bool = False


class CompeticaoCreate(CompeticaoBase):
    pass


class CompeticaoUpdate(BaseModel):
    nome: Optional[str] = None
    data: Optional[str] = None
    local: Optional[str] = None
    inscrito: Optional[bool] = None


class Competicao(CompeticaoBase):
    id: str
    aluno_id: str

    class Config:
        from_attributes = True


class AlunoBase(BaseModel):
    nome: str
    comparecimento_aulas: int = 0
    graduacao_faixa_cor: str
    graduacao_faixa_graus: int = 0
    categoria_peso: str
    peso_kg: Optional[float] = None
    mensalidade_em_dia: bool = True
    competicao_paga: bool = False
    whatsapp: Optional[str] = None
    dia_vencimento: Optional[int] = Field(None, ge=1, le=31)


class AlunoCreate(AlunoBase):
    pass


class AlunoUpdate(BaseModel):
    nome: Optional[str] = None
    comparecimento_aulas: Optional[int] = None
    graduacao_faixa_cor: Optional[str] = None
    graduacao_faixa_graus: Optional[int] = None
    categoria_peso: Optional[str] = None
    peso_kg: Optional[float] = None
    mensalidade_em_dia: Optional[bool] = None
    competicao_paga: Optional[bool] = None
    whatsapp: Optional[str] = None
    dia_vencimento: Optional[int] = Field(None, ge=1, le=31)


class ParticipacaoFlat(BaseModel):
    """Achatado: junta Participacao + Campeonato para o frontend renderizar
    direto sem precisar joinar duas listas."""

    id: str  # participacao.id
    aluno_id: str
    campeonato_id: str
    inscrito: bool
    nome: str  # campeonato.nome
    data: str  # campeonato.data
    local: str = ""
    federacao: str = ""


class Aluno(AlunoBase):
    id: str
    criado_em: datetime
    atualizado_em: datetime
    participacoes: List[ParticipacaoFlat] = []

    class Config:
        from_attributes = True


# =======================
# LEAD EXPERIMENTAL SCHEMAS
# =======================
class LeadExperimentalBase(BaseModel):
    nome: str
    telefone: str
    turma_desejada: str


class LeadExperimentalCreate(LeadExperimentalBase):
    pass


class LeadExperimentalUpdate(BaseModel):
    status: Optional[str] = None
    aula_marcada: Optional[bool] = None
    presenca: Optional[bool] = None


class LeadExperimental(LeadExperimentalBase):
    id: str
    status: str
    aula_marcada: bool = False
    presenca: bool = False
    criado_em: datetime

    class Config:
        from_attributes = True


# =======================
# TURMA SCHEMAS
# =======================
class HorarioAula(BaseModel):
    dia_semana: str  # segunda | terca | quarta | quinta | sexta | sabado | domingo
    inicio: str  # HH:MM
    fim: str  # HH:MM


class TurmaBase(BaseModel):
    nome: str
    descricao: str = ""
    limite_alunos: int = 20
    horarios: List[HorarioAula] = []
    ativa: bool = True


class TurmaCreate(TurmaBase):
    pass


class TurmaUpdate(BaseModel):
    nome: Optional[str] = None
    descricao: Optional[str] = None
    limite_alunos: Optional[int] = None
    horarios: Optional[List[HorarioAula]] = None
    ativa: Optional[bool] = None


class Turma(TurmaBase):
    id: str
    pendentes: int = 0
    vagas_restantes: int = 0
    cheia: bool = False
    criado_em: datetime
    atualizado_em: datetime

    class Config:
        from_attributes = True


# =======================
# CAMPEONATO SCHEMAS
# =======================
class CampeonatoBase(BaseModel):
    nome: str
    data: str  # YYYY-MM-DD
    local: str = ""
    federacao: str = ""
    descricao: str = ""
    ativo: bool = True


class CampeonatoCreate(CampeonatoBase):
    pass


class CampeonatoUpdate(BaseModel):
    nome: Optional[str] = None
    data: Optional[str] = None
    local: Optional[str] = None
    federacao: Optional[str] = None
    descricao: Optional[str] = None
    ativo: Optional[bool] = None


class Campeonato(CampeonatoBase):
    id: str
    criado_em: datetime
    atualizado_em: datetime
    participantes_count: int = 0
    inscritos_count: int = 0
    passado: bool = False  # data < hoje

    class Config:
        from_attributes = True


class AlunoParticipante(BaseModel):
    """Lado de Campeonato → lista de alunos vinculados."""

    participacao_id: str
    aluno_id: str
    aluno_nome: str
    inscrito: bool


class ParticipacaoCreate(BaseModel):
    """Body para vincular um aluno a um campeonato (vindo do CampeonatoDetalhe)."""

    aluno_id: str
    inscrito: bool = False


class ParticipacaoCreateByAluno(BaseModel):
    """Body para o aluno marcar um campeonato (vindo do AlunoDetalhe)."""

    campeonato_id: str
    inscrito: bool = False


class ParticipacaoUpdate(BaseModel):
    inscrito: Optional[bool] = None


# =======================
# PRODUTO SCHEMAS (Loja)
# =======================
class ProdutoBase(BaseModel):
    nome: str
    categoria: str  # kimono | rash_guard | patch | caneleira | luva
    descricao: str = ""
    preco: float
    imagem: str = ""
    tamanhos_disponiveis: List[str] = []
    disponivel: bool = True


class ProdutoCreate(ProdutoBase):
    pass


class ProdutoUpdate(BaseModel):
    nome: Optional[str] = None
    categoria: Optional[str] = None
    descricao: Optional[str] = None
    preco: Optional[float] = None
    imagem: Optional[str] = None
    tamanhos_disponiveis: Optional[List[str]] = None
    disponivel: Optional[bool] = None


class Produto(ProdutoBase):
    id: str
    criado_em: datetime
    atualizado_em: datetime

    class Config:
        from_attributes = True
