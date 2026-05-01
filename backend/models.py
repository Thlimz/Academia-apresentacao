from sqlalchemy import (
    Boolean,
    Column,
    Float,
    Integer,
    JSON,
    String,
    ForeignKey,
    DateTime,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import uuid

from .database import Base


def generate_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    must_change_password = Column(Boolean, default=False)


class Aluno(Base):
    __tablename__ = "alunos"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    nome = Column(String, index=True)
    comparecimento_aulas = Column(Integer, default=0)

    graduacao_faixa_cor = Column(String)
    graduacao_faixa_graus = Column(Integer, default=0)

    categoria_peso = Column(String)
    peso_kg = Column(Float, nullable=True)

    mensalidade_em_dia = Column(Boolean, default=True)
    competicao_paga = Column(Boolean, default=False)
    whatsapp = Column(String, nullable=True)
    dia_vencimento = Column(Integer, nullable=True)  # dia do mês (1–31)
    ultimo_aviso_mensalidade = Column(
        String, nullable=True
    )  # "YYYY-MM" do último aviso de 3 dias
    ultimo_aviso_vencimento = Column(
        String, nullable=True
    )  # "YYYY-MM" do último aviso de vencimento

    criado_em = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    atualizado_em = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    competicoes = relationship(
        "Competicao", back_populates="aluno", cascade="all, delete-orphan"
    )
    participacoes = relationship(
        "Participacao", back_populates="aluno", cascade="all, delete-orphan"
    )


class Competicao(Base):
    """Tabela legacy: mantida apenas para histórico/migração.
    Novos registros vão para Campeonato + Participacao."""

    __tablename__ = "competicoes"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    aluno_id = Column(String, ForeignKey("alunos.id"))
    nome = Column(String)
    data = Column(String)
    local = Column(String)
    inscrito = Column(Boolean, default=False)

    aluno = relationship("Aluno", back_populates="competicoes")


class Campeonato(Base):
    """Campeonato global — cadastrado pelo mestre, alunos se vinculam via Participacao."""

    __tablename__ = "campeonatos"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    nome = Column(String, nullable=False, index=True)
    data = Column(String, nullable=False)  # YYYY-MM-DD
    local = Column(String, default="")
    federacao = Column(String, default="")
    descricao = Column(String, default="")
    ativo = Column(Boolean, default=True)  # mestre pode ocultar manualmente
    criado_em = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    atualizado_em = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    participacoes = relationship(
        "Participacao", back_populates="campeonato", cascade="all, delete-orphan"
    )


class Participacao(Base):
    """Vínculo M:N Aluno↔Campeonato. `inscrito` indica que a inscrição foi paga/efetivada."""

    __tablename__ = "participacoes"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    aluno_id = Column(String, ForeignKey("alunos.id"), index=True, nullable=False)
    campeonato_id = Column(
        String, ForeignKey("campeonatos.id"), index=True, nullable=False
    )
    inscrito = Column(Boolean, default=False)
    criado_em = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    aluno = relationship("Aluno", back_populates="participacoes")
    campeonato = relationship("Campeonato", back_populates="participacoes")

    __table_args__ = (
        UniqueConstraint(
            "aluno_id", "campeonato_id", name="uq_participacao_aluno_camp"
        ),
    )


class LeadExperimental(Base):
    __tablename__ = "leads_experimentais"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    nome = Column(String)
    telefone = Column(String)
    turma_desejada = Column(String)
    status = Column(String, default="pendente")  # legado: derivado de presenca
    aula_marcada = Column(Boolean, default=False)
    presenca = Column(Boolean, default=False)
    criado_em = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Turma(Base):
    __tablename__ = "turmas"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    nome = Column(String, unique=True, nullable=False, index=True)
    descricao = Column(String, default="")
    limite_alunos = Column(Integer, default=20)
    # horarios = lista de objetos {dia_semana, inicio, fim}
    horarios = Column(JSON, default=list)
    ativa = Column(Boolean, default=True)
    criado_em = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    atualizado_em = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


class Produto(Base):
    __tablename__ = "produtos"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    nome = Column(String, nullable=False)
    categoria = Column(
        String, nullable=False
    )  # kimono | rash_guard | patch | caneleira | luva
    descricao = Column(String, default="")
    preco = Column(Float, nullable=False)
    imagem = Column(String, default="")
    tamanhos_disponiveis = Column(JSON, default=list)
    disponivel = Column(Boolean, default=True)
    criado_em = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    atualizado_em = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
