import logging
import os
import re
import uuid
from calendar import monthrange
from logging.handlers import RotatingFileHandler
from pathlib import Path

import secrets

try:
    import requests as _requests

    _REQUESTS_OK = True
except ImportError:
    _REQUESTS_OK = False

try:
    import boto3
    _BOTO3_OK = True
except ImportError:
    _BOTO3_OK = False

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI, Depends, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session
from datetime import timedelta, date
from typing import List

if __package__:
    # Imported as part of the 'backend' package (local dev / uvicorn backend.main:app)
    from . import models, schemas, auth
    from .database import engine, get_db, SessionLocal
else:
    # Imported directly by Vercel (experimentalServices entrypoint)
    import sys as _sys

    _sys.path.insert(
        0,
        __import__("os").path.dirname(
            __import__("os").path.dirname(__import__("os").path.abspath(__file__))
        ),
    )
    from backend import models, schemas, auth
    from backend.database import engine, get_db, SessionLocal


def _migrate_columns():
    """Adiciona colunas em tabelas existentes (SQLAlchemy `create_all` não migra).
    Idempotente — checa via PRAGMA (SQLite) ou information_schema (Postgres)."""
    migrations = [
        ("alunos", "peso_kg", "REAL"),
        ("alunos", "whatsapp", "TEXT"),
        ("alunos", "dia_vencimento", "INTEGER"),
        ("alunos", "ultimo_aviso_mensalidade", "TEXT"),
        ("alunos", "ultimo_aviso_vencimento", "TEXT"),
        ("users", "must_change_password", "BOOLEAN DEFAULT 0"),
        ("leads_experimentais", "aula_marcada", "BOOLEAN DEFAULT 0"),
        ("leads_experimentais", "presenca", "BOOLEAN DEFAULT 0"),
    ]
    with engine.begin() as conn:
        is_sqlite = engine.name == "sqlite"
        for table, column, ddl in migrations:
            if is_sqlite:
                cols = {row[1] for row in conn.execute(text(f"PRAGMA table_info({table})"))}
            else:
                res = conn.execute(text(f"SELECT column_name FROM information_schema.columns WHERE table_name = '{table}'"))
                cols = {row[0] for row in res}
                
            if column not in cols:
                if not is_sqlite and "BOOLEAN DEFAULT 0" in ddl:
                    ddl = ddl.replace("DEFAULT 0", "DEFAULT false")
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}"))
        
        # Backfill: leads concluídos legacy → presenca/aula_marcada=true
        conn.execute(
            text(
                "UPDATE leads_experimentais SET aula_marcada = TRUE, presenca = TRUE "
                "WHERE status = 'concluida' AND (aula_marcada = FALSE OR presenca = FALSE)"
            )
        )


def _mkdir_safe(path: Path) -> Path:
    """Cria diretório; se o path for somente leitura (ex.: Vercel), usa /tmp."""
    try:
        path.mkdir(parents=True, exist_ok=True)
        return path
    except (PermissionError, OSError):
        fallback = Path("/tmp") / path.name
        fallback.mkdir(parents=True, exist_ok=True)
        return fallback


UPLOADS_DIR = _mkdir_safe(Path(__file__).parent / "uploads")
LOGS_DIR = _mkdir_safe(Path(__file__).parent.parent / "logs")

logger = logging.getLogger("fight_page")
if not logger.handlers:
    logger.setLevel(logging.INFO)
    try:
        _handler = RotatingFileHandler(
            LOGS_DIR / "app.log",
            maxBytes=2 * 1024 * 1024,
            backupCount=5,
            encoding="utf-8",
        )
        _handler.setFormatter(
            logging.Formatter("%(asctime)s | %(levelname)s | %(name)s | %(message)s")
        )
        logger.addHandler(_handler)
    except (PermissionError, OSError):
        pass
    _console = logging.StreamHandler()
    _console.setFormatter(logging.Formatter("[%(levelname)s] %(message)s"))
    logger.addHandler(_console)

models.Base.metadata.create_all(bind=engine)
_migrate_columns()


def _seed_produtos_se_vazio():
    """Popula a loja com 3 itens iniciais na primeira execução.
    Permite que a Landing exiba algo logo após `create_all`. Idempotente."""
    db = SessionLocal()
    try:
        if db.query(models.Produto).count() > 0:
            return
        db.add_all(
            [
                models.Produto(
                    nome="Kimono Competidor Black",
                    categoria="kimono",
                    descricao="Trançadinho 450gsm, com patches do time.",
                    preco=450.00,
                    imagem="https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=600",
                    tamanhos_disponiveis=["A1", "A2", "A3"],
                    disponivel=True,
                ),
                models.Produto(
                    nome="Rash Guard Classic",
                    categoria="rash_guard",
                    descricao="Tecido compressivo, estampa oficial.",
                    preco=120.00,
                    imagem="https://images.unsplash.com/photo-1599058917212-97d150128cb3?q=80&w=600",
                    tamanhos_disponiveis=["P", "M", "G", "GG"],
                    disponivel=True,
                ),
                models.Produto(
                    nome="Patch Oficial da Equipe",
                    categoria="patch",
                    descricao="Bordado, costura reforçada.",
                    preco=35.00,
                    imagem="https://images.unsplash.com/photo-1526506450172-88220bc0a1a0?q=80&w=600",
                    tamanhos_disponiveis=["único"],
                    disponivel=True,
                ),
            ]
        )
        db.commit()
    finally:
        db.close()


_seed_produtos_se_vazio()


def _seed_turmas_se_vazio():
    """Popula a tabela `turmas` com as 4 turmas default na primeira execução. Idempotente."""
    db = SessionLocal()
    try:
        if db.query(models.Turma).count() > 0:
            return
        db.add_all(
            [
                models.Turma(
                    nome="iniciantes",
                    descricao="Para quem está começando: defesa pessoal e fundamentos.",
                    limite_alunos=20,
                    horarios=[
                        {"dia_semana": "segunda", "inicio": "06:30", "fim": "08:00"},
                        {"dia_semana": "terca", "inicio": "19:00", "fim": "20:30"},
                    ],
                    ativa=True,
                ),
                models.Turma(
                    nome="avancado",
                    descricao="Para graduados a partir da faixa azul.",
                    limite_alunos=24,
                    horarios=[
                        {"dia_semana": "segunda", "inicio": "19:00", "fim": "20:30"},
                        {"dia_semana": "quinta", "inicio": "19:00", "fim": "20:30"},
                    ],
                    ativa=True,
                ),
                models.Turma(
                    nome="feminino",
                    descricao="Ambiente seguro e empoderamento feminino.",
                    limite_alunos=18,
                    horarios=[
                        {"dia_semana": "quarta", "inicio": "19:00", "fim": "20:30"},
                    ],
                    ativa=True,
                ),
                models.Turma(
                    nome="kids",
                    descricao="Crianças de 4 a 14 anos.",
                    limite_alunos=15,
                    horarios=[
                        {"dia_semana": "terca", "inicio": "18:00", "fim": "19:00"},
                    ],
                    ativa=True,
                ),
            ]
        )
        db.commit()
    finally:
        db.close()


_seed_turmas_se_vazio()


def _migrar_competicoes_para_campeonatos():
    """Migração one-shot: pega registros legacy de `competicoes` (1:1 com aluno)
    e cria/encontra `campeonatos` (master) + cria `participacoes` (vínculo).
    Idempotente — verifica se já existe Participacao antes de criar."""
    db = SessionLocal()
    try:
        legacy = db.query(models.Competicao).all()
        if not legacy:
            return
        criados_camp = 0
        criadas_part = 0
        for comp in legacy:
            chave_nome = (comp.nome or "").strip()
            chave_data = (comp.data or "").strip()
            if not chave_nome or not chave_data:
                continue
            camp = (
                db.query(models.Campeonato)
                .filter(models.Campeonato.nome == chave_nome)
                .filter(models.Campeonato.data == chave_data)
                .first()
            )
            if not camp:
                camp = models.Campeonato(
                    nome=chave_nome,
                    data=chave_data,
                    local=comp.local or "",
                    ativo=True,
                )
                db.add(camp)
                db.flush()
                criados_camp += 1
            ja = (
                db.query(models.Participacao)
                .filter(models.Participacao.aluno_id == comp.aluno_id)
                .filter(models.Participacao.campeonato_id == camp.id)
                .first()
            )
            if not ja:
                db.add(
                    models.Participacao(
                        aluno_id=comp.aluno_id,
                        campeonato_id=camp.id,
                        inscrito=bool(comp.inscrito),
                    )
                )
                criadas_part += 1
        db.commit()
        if criados_camp or criadas_part:
            logger.info(
                f"migração legacy: {criados_camp} campeonatos + {criadas_part} participações criadas"
            )
    except Exception as e:
        db.rollback()
        logger.exception(f"_migrar_competicoes_para_campeonatos falhou: {e}")
    finally:
        db.close()


_migrar_competicoes_para_campeonatos()


# =======================
# WHATSAPP
# =======================
def _limpar_telefone(phone: str) -> str:
    """Remove formatação e garante código de país 55 (Brasil)."""
    cleaned = re.sub(r"\D", "", phone)
    if not cleaned.startswith("55"):
        cleaned = "55" + cleaned
    return cleaned


def _enviar_whatsapp(phone: str, mensagem: str) -> bool:
    """Envia mensagem via Evolution API (configurada por variáveis de ambiente).
    Variáveis necessárias:
      WHATSAPP_API_URL      — ex.: http://localhost:8080
      WHATSAPP_INSTANCE     — nome da instância no Evolution
      WHATSAPP_API_KEY      — chave da API
    Retorna True se enviado com sucesso."""
    if not _REQUESTS_OK:
        logger.warning("'requests' não instalado — WhatsApp desabilitado.")
        return False

    api_url = os.getenv("WHATSAPP_API_URL", "").rstrip("/")
    instance = os.getenv("WHATSAPP_INSTANCE", "")
    api_key = os.getenv("WHATSAPP_API_KEY", "")

    if not api_url or not instance or not api_key:
        logger.warning(
            "WhatsApp não configurado (WHATSAPP_API_URL / WHATSAPP_INSTANCE / WHATSAPP_API_KEY). "
            f"Mensagem pendente para {phone}: {mensagem[:60]}…"
        )
        return False

    numero = _limpar_telefone(phone)
    try:
        resp = _requests.post(
            f"{api_url}/message/sendText/{instance}",
            json={"number": numero, "text": mensagem, "delay": 1200},
            headers={"apikey": api_key},
            timeout=10,
        )
        resp.raise_for_status()
        logger.info(f"WhatsApp enviado → {numero}: {mensagem[:50]}…")
        return True
    except Exception as exc:
        logger.error(f"Falha ao enviar WhatsApp para {numero}: {exc}")
        return False


# =======================
# CRON JOBS — Fase 6 (Gatilhos)
# =======================
def cron_inadimplencia_mensal():
    """Dia 1 de cada mês: marca todos os alunos como mensalidade pendente.
    O professor reconfirma manualmente conforme recebe pagamentos (Regra 8)."""
    db = SessionLocal()
    try:
        afetados = db.query(models.Aluno).update(
            {models.Aluno.mensalidade_em_dia: False}
        )
        db.commit()
        logger.info(
            f"cron_inadimplencia_mensal: {afetados} alunos marcados como atrasados"
        )
        return {"alunos_marcados": afetados}
    except Exception as e:
        db.rollback()
        logger.exception(f"cron_inadimplencia_mensal falhou: {e}")
        raise
    finally:
        db.close()


def cron_avisos_mensalidade():
    """Roda diariamente às 09:00.
    • 3 dias antes do vencimento → aviso de cobrança.
    • No dia do vencimento       → aviso de mensalidade vencida.
    Cada tipo é enviado no máximo uma vez por mês (controle via 'ultimo_aviso_*')."""
    hoje = date.today()
    mes_atual = hoje.strftime("%Y-%m")

    db = SessionLocal()
    try:
        alunos = (
            db.query(models.Aluno)
            .filter(models.Aluno.whatsapp.isnot(None))
            .filter(models.Aluno.dia_vencimento.isnot(None))
            .all()
        )

        avisos = 0
        vencidos = 0

        for aluno in alunos:
            if not aluno.whatsapp or not aluno.dia_vencimento:
                continue

            # Calcula a data de vencimento real do mês atual (clampada ao último dia)
            _, ultimo_dia = monthrange(hoje.year, hoje.month)
            dia = min(int(aluno.dia_vencimento), ultimo_dia)
            data_venc = date(hoje.year, hoje.month, dia)
            data_aviso = data_venc - timedelta(days=3)

            if hoje == data_aviso and aluno.ultimo_aviso_mensalidade != mes_atual:
                msg = (
                    f"Olá, {aluno.nome}! 👋\n\n"
                    f"Sua mensalidade vence em 3 dias "
                    f"({data_venc.strftime('%d/%m/%Y')}). "
                    f"Regularize para continuar treinando sem interrupções. 🥋"
                )
                if _enviar_whatsapp(aluno.whatsapp, msg):
                    aluno.ultimo_aviso_mensalidade = mes_atual
                    avisos += 1

            elif hoje == data_venc and aluno.ultimo_aviso_vencimento != mes_atual:
                msg = (
                    f"Olá, {aluno.nome}! ⚠️\n\n"
                    f"Sua mensalidade venceu hoje "
                    f"({data_venc.strftime('%d/%m/%Y')}). "
                    f"Regularize o pagamento para continuar treinando. 🥋"
                )
                if _enviar_whatsapp(aluno.whatsapp, msg):
                    aluno.ultimo_aviso_vencimento = mes_atual
                    vencidos += 1

        if avisos or vencidos:
            db.commit()
        logger.info(
            f"cron_avisos_mensalidade: {avisos} aviso(s) + {vencidos} vencimento(s) enviado(s)"
        )
    except Exception as exc:
        db.rollback()
        logger.exception(f"cron_avisos_mensalidade falhou: {exc}")
    finally:
        db.close()


try:
    scheduler = BackgroundScheduler(timezone="America/Sao_Paulo")
    scheduler.add_job(
        cron_inadimplencia_mensal,
        trigger="cron",
        day=1,
        hour=6,
        minute=0,
        id="inadimplencia_mensal",
        replace_existing=True,
    )
    scheduler.add_job(
        cron_avisos_mensalidade,
        trigger="cron",
        hour=9,
        minute=0,
        id="avisos_mensalidade",
        replace_existing=True,
    )
except Exception:
    scheduler = None


app = FastAPI(title="Fight Page API", description="API para gestão de alunos e leads")


@app.on_event("startup")
def _startup():
    if scheduler and not scheduler.running:
        try:
            scheduler.start()
        except Exception:
            logger.warning("Scheduler não pôde ser iniciado — continuando sem ele.")
    logger.info("API iniciada.")


@app.on_event("shutdown")
def _shutdown():
    if scheduler and scheduler.running:
        scheduler.shutdown(wait=False)
    logger.info("API encerrada.")


# `LIMITES_TURMA` foi migrado para a tabela `turmas` no DB.
# Helper para obter pendentes + limite de uma turma específica.
def _ocupacao_turma(db: Session, turma_nome: str):
    """Devolve (limite, pendentes, cheia) para a turma. None se turma não existe."""
    t = (
        db.query(models.Turma)
        .filter(models.Turma.nome == turma_nome, models.Turma.ativa == True)
        .first()
    )  # noqa: E712
    if not t:
        return None
    pendentes = (
        db.query(models.LeadExperimental)
        .filter(models.LeadExperimental.turma_desejada == turma_nome)
        .filter(models.LeadExperimental.presenca == False)  # noqa: E712
        .count()
    )
    return {
        "limite": t.limite_alunos,
        "pendentes": pendentes,
        "vagas_restantes": max(0, t.limite_alunos - pendentes),
        "cheia": pendentes >= t.limite_alunos,
    }


# CORS: localhost para dev + *.vercel.app para produção.
# Para domínio customizado, defina APP_CORS_ORIGIN=https://seu-dominio.com
_extra_origin = os.getenv("APP_CORS_ORIGIN", "")

if os.getenv("ENV", "").lower() in ["production", "prod"]:
    if _extra_origin:
        # Em produção com domínio específico, trava o CORS apenas para ele
        _cors_regex = f"^{re.escape(_extra_origin)}$"
    else:
        # Fallback padrão Vercel se não informou o domínio final
        _cors_regex = r"^https://[\w-]+\.vercel\.app$"
else:
    # Desenvolvimento
    _cors_regex = r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$|^https://[\w-]+\.vercel\.app$"
    if _extra_origin:
        _escaped = re.escape(_extra_origin)
        _cors_regex = _cors_regex + f"|^{_escaped}$"

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=_cors_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploads como arquivos estáticos em /uploads/<filename>
try:
    app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")
except Exception:
    pass  # diretório vazio/inexistente — não impede o startup


# =======================
# UPLOAD DE IMAGEM
# =======================
ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB


def _upload_to_s3(contents: bytes, filename: str, content_type: str) -> str:
    if not _BOTO3_OK:
        raise Exception("boto3 não instalado")
    s3_bucket = os.getenv("S3_BUCKET_NAME")
    s3_endpoint = os.getenv("S3_ENDPOINT_URL")
    s3_region = os.getenv("AWS_REGION", "us-east-1")
    
    s3_client = boto3.client(
        "s3",
        endpoint_url=s3_endpoint,
        region_name=s3_region,
        aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
        aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    )
    
    s3_client.put_object(
        Bucket=s3_bucket,
        Key=filename,
        Body=contents,
        ContentType=content_type,
    )
    
    base = os.getenv("APP_BASE_URL")
    if base:
        return f"{base}/{filename}"
    if s3_endpoint:
        return f"{s3_endpoint}/{s3_bucket}/{filename}"
    return f"https://{s3_bucket}.s3.{s3_region}.amazonaws.com/{filename}"


@app.post("/api/uploads")
async def upload_image(
    file: UploadFile = File(...),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Recebe uma imagem do explorador de arquivos e devolve URL pública.
    Limite: 5MB. Tipos aceitos: JPEG, PNG, WebP, GIF.
    Se S3_BUCKET_NAME estiver definido, envia para a nuvem."""
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail=(
                "Tipo de arquivo não suportado. Use: "
                + ", ".join(ALLOWED_IMAGE_TYPES.keys())
            ),
        )

    contents = await file.read()
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Arquivo muito grande. Máximo: {MAX_UPLOAD_BYTES // (1024 * 1024)}MB.",
        )
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Arquivo vazio.")

    ext = ALLOWED_IMAGE_TYPES[file.content_type]
    filename = f"{uuid.uuid4().hex}{ext}"
    
    if os.getenv("S3_BUCKET_NAME"):
        try:
            url = _upload_to_s3(contents, filename, file.content_type)
        except Exception as e:
            logger.error(f"Erro S3 upload: {e}")
            raise HTTPException(status_code=500, detail="Falha ao fazer upload para a nuvem.")
    else:
        filepath = UPLOADS_DIR / filename
        filepath.write_bytes(contents)
        base = os.getenv("APP_BASE_URL", "")
        url = f"{base}/uploads/{filename}" if base else f"/uploads/{filename}"

    return {
        "url": url,
        "filename": filename,
        "size": len(contents),
        "content_type": file.content_type,
    }


# =======================
# CONFIG PÚBLICO (whatsapp do professor para a Landing/Loja)
# =======================
@app.get("/api/config")
def get_public_config():
    """Devolve dados de configuração que a Landing precisa exibir.
    Sem autenticação — só campos seguros para serem públicos."""
    return {
        "whatsapp_professor": os.getenv("WHATSAPP_PROFESSOR", ""),
    }


# =======================
# AUTH ROUTES
# =======================
@app.post("/api/auth/token", response_model=schemas.Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)
):
    user = auth.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuário ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/api/auth/me", response_model=schemas.User)
def me(current_user: models.User = Depends(auth.get_current_active_user)):
    return current_user


@app.post("/api/auth/change-password")
def change_password(
    body: schemas.ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    """Usuário troca a própria senha. Não requer is_active (permite login forçado de quem está com must_change_password=true)."""
    if not auth.verify_password(body.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Senha atual incorreta")
    if len(body.new_password) < 6:
        raise HTTPException(
            status_code=400, detail="Nova senha precisa ter ao menos 6 caracteres"
        )
    current_user.hashed_password = auth.get_password_hash(body.new_password)
    current_user.must_change_password = False
    db.commit()
    logger.info(f"senha alterada por {current_user.username}")
    return {"ok": True}


# =======================
# USERS — gestão de usuários do Dashboard (mestre/admin)
# =======================
@app.get("/api/users", response_model=List[schemas.User])
def list_users(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    return db.query(models.User).order_by(models.User.username).all()


@app.post("/api/users", response_model=schemas.ResetPasswordResponse)
def create_user(
    body: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Cria novo usuário. A senha em `body.password` (se não vazia) é usada como
    provisória. Caso contrário, gera uma. Em ambos os casos, marca
    `must_change_password=True` para forçar troca no primeiro login."""
    existing = auth.get_user(db, username=body.username)
    if existing:
        raise HTTPException(status_code=400, detail="Username já existe")
    senha = body.password if body.password else secrets.token_urlsafe(8)
    if len(senha) < 6:
        raise HTTPException(
            status_code=400, detail="Senha provisória precisa ter ao menos 6 caracteres"
        )
    db_user = models.User(
        username=body.username,
        hashed_password=auth.get_password_hash(senha),
        is_active=True,
        must_change_password=True,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    logger.info(f"usuário {body.username} criado por {current_user.username}")
    return {"username": db_user.username, "senha_provisoria": senha}


@app.post(
    "/api/users/{user_id}/reset-password", response_model=schemas.ResetPasswordResponse
)
def reset_user_password(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Admin reseta a senha de outro usuário (gera senha provisória, must_change_password=true)."""
    target = db.query(models.User).filter(models.User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    senha = secrets.token_urlsafe(8)
    target.hashed_password = auth.get_password_hash(senha)
    target.must_change_password = True
    db.commit()
    logger.info(f"senha de {target.username} resetada por {current_user.username}")
    return {"username": target.username, "senha_provisoria": senha}


@app.delete("/api/users/{user_id}")
def deactivate_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    target = db.query(models.User).filter(models.User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    if target.id == current_user.id:
        raise HTTPException(
            status_code=400, detail="Não é possível desativar o próprio usuário"
        )
    target.is_active = False
    db.commit()
    logger.info(f"usuário {target.username} desativado por {current_user.username}")
    return {"ok": True}


# =======================
# ALUNOS ROUTES
# =======================
@app.post("/api/alunos")
def create_aluno(
    aluno: schemas.AlunoCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_aluno = models.Aluno(
        nome=aluno.nome,
        comparecimento_aulas=aluno.comparecimento_aulas,
        graduacao_faixa_cor=aluno.graduacao_faixa_cor,
        graduacao_faixa_graus=aluno.graduacao_faixa_graus,
        categoria_peso=aluno.categoria_peso,
        peso_kg=aluno.peso_kg,
        mensalidade_em_dia=aluno.mensalidade_em_dia,
        competicao_paga=aluno.competicao_paga,
        whatsapp=aluno.whatsapp,
        dia_vencimento=aluno.dia_vencimento,
    )
    db.add(db_aluno)
    db.commit()
    db.refresh(db_aluno)
    return _serialize_aluno(db_aluno)


@app.get("/api/alunos")
def read_alunos(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    alunos = db.query(models.Aluno).offset(skip).limit(limit).all()
    return [_serialize_aluno(a) for a in alunos]


@app.put("/api/alunos/{aluno_id}")
def update_aluno(
    aluno_id: str,
    aluno_update: schemas.AlunoUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_aluno = db.query(models.Aluno).filter(models.Aluno.id == aluno_id).first()
    if not db_aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")

    update_data = aluno_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_aluno, key, value)

    db.commit()
    db.refresh(db_aluno)
    return _serialize_aluno(db_aluno)


@app.delete("/api/alunos/{aluno_id}")
def delete_aluno(
    aluno_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_aluno = db.query(models.Aluno).filter(models.Aluno.id == aluno_id).first()
    if not db_aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    db.delete(db_aluno)
    db.commit()
    return {"ok": True}


# Endpoints de Participacao por aluno (substituem os antigos de competicoes)
@app.get("/api/alunos/{aluno_id}/participacoes")
def list_participacoes_aluno(
    aluno_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    aluno = db.query(models.Aluno).filter(models.Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    return [_serialize_participacao_flat(p) for p in (aluno.participacoes or [])]


@app.post("/api/alunos/{aluno_id}/participacoes")
def add_participacao_aluno(
    aluno_id: str,
    body: schemas.ParticipacaoCreateByAluno,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    aluno = db.query(models.Aluno).filter(models.Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    camp = (
        db.query(models.Campeonato)
        .filter(models.Campeonato.id == body.campeonato_id)
        .first()
    )
    if not camp:
        raise HTTPException(status_code=404, detail="Campeonato não encontrado")
    existing = (
        db.query(models.Participacao)
        .filter(models.Participacao.aluno_id == aluno_id)
        .filter(models.Participacao.campeonato_id == body.campeonato_id)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=409, detail="Aluno já vinculado a este campeonato"
        )
    p = models.Participacao(
        aluno_id=aluno_id,
        campeonato_id=body.campeonato_id,
        inscrito=body.inscrito,
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return _serialize_participacao_flat(p)


@app.put("/api/participacoes/{participacao_id}")
def update_participacao(
    participacao_id: str,
    body: schemas.ParticipacaoUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    p = (
        db.query(models.Participacao)
        .filter(models.Participacao.id == participacao_id)
        .first()
    )
    if not p:
        raise HTTPException(status_code=404, detail="Participação não encontrada")
    for k, v in body.dict(exclude_unset=True).items():
        setattr(p, k, v)
    db.commit()
    db.refresh(p)
    return _serialize_participacao_flat(p)


@app.delete("/api/participacoes/{participacao_id}")
def delete_participacao(
    participacao_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    p = (
        db.query(models.Participacao)
        .filter(models.Participacao.id == participacao_id)
        .first()
    )
    if not p:
        raise HTTPException(status_code=404, detail="Participação não encontrada")
    db.delete(p)
    db.commit()
    return {"ok": True}


@app.post("/api/alunos/{aluno_id}/checkin")
def checkin_aluno(
    aluno_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_aluno = db.query(models.Aluno).filter(models.Aluno.id == aluno_id).first()
    if not db_aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    db_aluno.comparecimento_aulas += 1
    db.commit()
    db.refresh(db_aluno)
    return {"ok": True, "novo_comparecimento": db_aluno.comparecimento_aulas}


# =======================
# LEADS ROUTES
# =======================
@app.post("/api/experimentais", response_model=schemas.LeadExperimental)
def create_lead(lead: schemas.LeadExperimentalCreate, db: Session = Depends(get_db)):
    # Public route - used by the Landing Page
    # Regra 2: respeitar limite de turma (ler da tabela `turmas`). 409 quando cheia.
    turma_nome = (lead.turma_desejada or "").lower()
    ocup = _ocupacao_turma(db, turma_nome)
    if ocup is not None and ocup["cheia"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Turma '{turma_nome}' está com as vagas de aula experimental esgotadas no momento. "
                "Tente outra turma ou nos chame no WhatsApp."
            ),
        )

    db_lead = models.LeadExperimental(**lead.dict())
    db.add(db_lead)
    db.commit()
    db.refresh(db_lead)
    return db_lead


# =======================
# PRODUTOS / LOJA
# =======================
@app.get("/api/produtos", response_model=List[schemas.Produto])
def list_produtos(disponivel_only: bool = False, db: Session = Depends(get_db)):
    """Listagem pública do catálogo. `?disponivel_only=true` filtra esgotados."""
    q = db.query(models.Produto)
    if disponivel_only:
        q = q.filter(models.Produto.disponivel == True)  # noqa: E712
    return q.order_by(models.Produto.criado_em.desc()).all()


@app.post("/api/produtos", response_model=schemas.Produto)
def create_produto(
    produto: schemas.ProdutoCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_p = models.Produto(**produto.dict())
    db.add(db_p)
    db.commit()
    db.refresh(db_p)
    return db_p


@app.put("/api/produtos/{produto_id}", response_model=schemas.Produto)
def update_produto(
    produto_id: str,
    update: schemas.ProdutoUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_p = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if not db_p:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    for k, v in update.dict(exclude_unset=True).items():
        setattr(db_p, k, v)
    db.commit()
    db.refresh(db_p)
    return db_p


@app.delete("/api/produtos/{produto_id}")
def delete_produto(
    produto_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_p = db.query(models.Produto).filter(models.Produto.id == produto_id).first()
    if not db_p:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    db.delete(db_p)
    db.commit()
    return {"ok": True}


# =======================
# ADMIN — gatilhos manuais e diagnóstico
# =======================
@app.post("/api/admin/cron/inadimplencia")
def trigger_cron_inadimplencia(
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Roda o cron de inadimplência manualmente. Útil pra teste."""
    logger.info(f"cron inadimplência disparado manualmente por {current_user.username}")
    return cron_inadimplencia_mensal()


@app.post("/api/admin/cron/avisos-mensalidade")
def trigger_cron_avisos(
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Roda o cron de avisos de mensalidade manualmente. Útil pra teste."""
    logger.info(
        f"cron avisos mensalidade disparado manualmente por {current_user.username}"
    )
    cron_avisos_mensalidade()
    return {"ok": True}


@app.get("/api/admin/scheduler")
def scheduler_status(
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Lista jobs agendados com próxima execução."""
    return {
        "running": scheduler.running,
        "jobs": [
            {
                "id": j.id,
                "next_run_time": (
                    j.next_run_time.isoformat() if j.next_run_time else None
                ),
                "trigger": str(j.trigger),
            }
            for j in scheduler.get_jobs()
        ],
    }


def _serialize_participacao_flat(p: models.Participacao) -> dict:
    """Achata Participacao + Campeonato para o frontend renderizar direto."""
    c = p.campeonato
    return {
        "id": p.id,
        "aluno_id": p.aluno_id,
        "campeonato_id": p.campeonato_id,
        "inscrito": bool(p.inscrito),
        "nome": c.nome if c else "",
        "data": c.data if c else "",
        "local": (c.local if c else "") or "",
        "federacao": (c.federacao if c else "") or "",
    }


def _serialize_aluno(a: models.Aluno) -> dict:
    """Devolve dict do aluno com participacoes achatadas — frontend consome assim."""
    return {
        "id": a.id,
        "nome": a.nome,
        "comparecimento_aulas": a.comparecimento_aulas,
        "graduacao_faixa_cor": a.graduacao_faixa_cor,
        "graduacao_faixa_graus": a.graduacao_faixa_graus,
        "categoria_peso": a.categoria_peso,
        "peso_kg": a.peso_kg,
        "mensalidade_em_dia": bool(a.mensalidade_em_dia),
        "competicao_paga": bool(a.competicao_paga),
        "whatsapp": a.whatsapp or "",
        "dia_vencimento": a.dia_vencimento,
        "criado_em": a.criado_em.isoformat() if a.criado_em else None,
        "atualizado_em": a.atualizado_em.isoformat() if a.atualizado_em else None,
        "participacoes": [
            _serialize_participacao_flat(p) for p in (a.participacoes or [])
        ],
    }


def _serialize_campeonato(c: models.Campeonato) -> dict:
    parts = list(c.participacoes or [])
    inscritos = sum(1 for p in parts if p.inscrito)
    # passado: data < hoje (em string YYYY-MM-DD comparação lexicográfica funciona).
    hoje = date.today().isoformat()
    passado = bool(c.data and c.data < hoje)
    return {
        "id": c.id,
        "nome": c.nome,
        "data": c.data,
        "local": c.local or "",
        "federacao": c.federacao or "",
        "descricao": c.descricao or "",
        "ativo": bool(c.ativo),
        "criado_em": c.criado_em.isoformat() if c.criado_em else None,
        "atualizado_em": c.atualizado_em.isoformat() if c.atualizado_em else None,
        "participantes_count": len(parts),
        "inscritos_count": inscritos,
        "passado": passado,
    }


def _serialize_turma(t: models.Turma, db: Session) -> dict:
    """Hidrata uma Turma com pendentes/vagas_restantes/cheia."""
    pendentes = (
        db.query(models.LeadExperimental)
        .filter(models.LeadExperimental.turma_desejada == t.nome)
        .filter(models.LeadExperimental.presenca == False)  # noqa: E712
        .count()
    )
    return {
        "id": t.id,
        "nome": t.nome,
        "descricao": t.descricao or "",
        "limite_alunos": t.limite_alunos,
        "horarios": t.horarios or [],
        "ativa": t.ativa,
        "pendentes": pendentes,
        "vagas_restantes": max(0, t.limite_alunos - pendentes),
        "cheia": pendentes >= t.limite_alunos,
        "criado_em": t.criado_em.isoformat() if t.criado_em else None,
        "atualizado_em": t.atualizado_em.isoformat() if t.atualizado_em else None,
    }


# =======================
# CAMPEONATOS
# =======================
@app.get("/api/campeonatos")
def list_campeonatos(
    ativos_only: bool = False,
    futuros_only: bool = False,
    db: Session = Depends(get_db),
):
    """Lista campeonatos.
    - Sem flags: tudo (uso do painel admin).
    - `ativos_only=true`: somente `ativo=True` (oculta os manualmente arquivados).
    - `futuros_only=true`: somente `data >= hoje` (auto-hide passados).
    A Landing pública combina os dois flags."""
    q = db.query(models.Campeonato)
    if ativos_only:
        q = q.filter(models.Campeonato.ativo == True)  # noqa: E712
    if futuros_only:
        hoje = date.today().isoformat()
        q = q.filter(models.Campeonato.data >= hoje)
    camps = q.order_by(models.Campeonato.data.asc()).all()
    return [_serialize_campeonato(c) for c in camps]


@app.post("/api/campeonatos")
def create_campeonato(
    body: schemas.CampeonatoCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    if not body.nome.strip() or not body.data.strip():
        raise HTTPException(status_code=400, detail="Nome e data são obrigatórios")
    db_c = models.Campeonato(
        nome=body.nome.strip(),
        data=body.data.strip(),
        local=body.local or "",
        federacao=body.federacao or "",
        descricao=body.descricao or "",
        ativo=body.ativo,
    )
    db.add(db_c)
    db.commit()
    db.refresh(db_c)
    logger.info(f"campeonato '{db_c.nome}' criado por {current_user.username}")
    return _serialize_campeonato(db_c)


@app.put("/api/campeonatos/{campeonato_id}")
def update_campeonato(
    campeonato_id: str,
    body: schemas.CampeonatoUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_c = (
        db.query(models.Campeonato)
        .filter(models.Campeonato.id == campeonato_id)
        .first()
    )
    if not db_c:
        raise HTTPException(status_code=404, detail="Campeonato não encontrado")
    for k, v in body.dict(exclude_unset=True).items():
        setattr(db_c, k, v)
    db.commit()
    db.refresh(db_c)
    return _serialize_campeonato(db_c)


@app.delete("/api/campeonatos/{campeonato_id}")
def deactivate_campeonato(
    campeonato_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Soft delete: marca como inativo (some da Landing/calendar mas preserva
    histórico de participações)."""
    db_c = (
        db.query(models.Campeonato)
        .filter(models.Campeonato.id == campeonato_id)
        .first()
    )
    if not db_c:
        raise HTTPException(status_code=404, detail="Campeonato não encontrado")
    db_c.ativo = False
    db.commit()
    logger.info(f"campeonato '{db_c.nome}' arquivado por {current_user.username}")
    return {"ok": True}


@app.get("/api/campeonatos/{campeonato_id}/participantes")
def list_participantes_campeonato(
    campeonato_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_c = (
        db.query(models.Campeonato)
        .filter(models.Campeonato.id == campeonato_id)
        .first()
    )
    if not db_c:
        raise HTTPException(status_code=404, detail="Campeonato não encontrado")
    out = []
    for p in db_c.participacoes or []:
        out.append(
            {
                "participacao_id": p.id,
                "aluno_id": p.aluno_id,
                "aluno_nome": p.aluno.nome if p.aluno else "",
                "inscrito": bool(p.inscrito),
            }
        )
    out.sort(key=lambda x: (x["aluno_nome"] or "").lower())
    return out


@app.post("/api/campeonatos/{campeonato_id}/participantes")
def add_participante_campeonato(
    campeonato_id: str,
    body: schemas.ParticipacaoCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_c = (
        db.query(models.Campeonato)
        .filter(models.Campeonato.id == campeonato_id)
        .first()
    )
    if not db_c:
        raise HTTPException(status_code=404, detail="Campeonato não encontrado")
    aluno = db.query(models.Aluno).filter(models.Aluno.id == body.aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    existing = (
        db.query(models.Participacao)
        .filter(models.Participacao.aluno_id == body.aluno_id)
        .filter(models.Participacao.campeonato_id == campeonato_id)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=409, detail="Aluno já vinculado a este campeonato"
        )
    p = models.Participacao(
        aluno_id=body.aluno_id,
        campeonato_id=campeonato_id,
        inscrito=body.inscrito,
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return {
        "participacao_id": p.id,
        "aluno_id": p.aluno_id,
        "aluno_nome": aluno.nome,
        "inscrito": bool(p.inscrito),
    }


@app.get("/api/turmas")
def list_turmas(include_inactive: bool = False, db: Session = Depends(get_db)):
    """Lista pública de turmas (com horários e capacidade).
    Por padrão devolve apenas ativas. `?include_inactive=true` retorna todas."""
    q = db.query(models.Turma)
    if not include_inactive:
        q = q.filter(models.Turma.ativa == True)  # noqa: E712
    turmas = q.order_by(models.Turma.nome).all()
    return [_serialize_turma(t, db) for t in turmas]


@app.post("/api/turmas", response_model=schemas.Turma)
def create_turma(
    body: schemas.TurmaCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    nome_norm = body.nome.lower().strip().replace(" ", "_")
    if not nome_norm:
        raise HTTPException(status_code=400, detail="Nome da turma obrigatório")
    existing = db.query(models.Turma).filter(models.Turma.nome == nome_norm).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Já existe turma '{nome_norm}'")
    db_t = models.Turma(
        nome=nome_norm,
        descricao=body.descricao,
        limite_alunos=body.limite_alunos,
        horarios=[h.dict() for h in body.horarios],
        ativa=body.ativa,
    )
    db.add(db_t)
    db.commit()
    db.refresh(db_t)
    logger.info(f"turma '{nome_norm}' criada por {current_user.username}")
    return _serialize_turma(db_t, db)


@app.put("/api/turmas/{turma_id}", response_model=schemas.Turma)
def update_turma(
    turma_id: str,
    body: schemas.TurmaUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_t = db.query(models.Turma).filter(models.Turma.id == turma_id).first()
    if not db_t:
        raise HTTPException(status_code=404, detail="Turma não encontrada")
    update_data = body.dict(exclude_unset=True)
    if "nome" in update_data:
        update_data["nome"] = update_data["nome"].lower().strip().replace(" ", "_")
    if "horarios" in update_data and update_data["horarios"] is not None:
        # Pydantic models -> dict
        update_data["horarios"] = [
            h.dict() if hasattr(h, "dict") else h for h in update_data["horarios"]
        ]
    for k, v in update_data.items():
        setattr(db_t, k, v)
    db.commit()
    db.refresh(db_t)
    return _serialize_turma(db_t, db)


@app.delete("/api/turmas/{turma_id}")
def deactivate_turma(
    turma_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    """Soft delete: marca como inativa (some da Landing/TrialForm mas preserva histórico de leads)."""
    db_t = db.query(models.Turma).filter(models.Turma.id == turma_id).first()
    if not db_t:
        raise HTTPException(status_code=404, detail="Turma não encontrada")
    db_t.ativa = False
    db.commit()
    logger.info(f"turma '{db_t.nome}' desativada por {current_user.username}")
    return {"ok": True}


@app.get("/api/experimentais", response_model=List[schemas.LeadExperimental])
def read_leads(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    leads = db.query(models.LeadExperimental).offset(skip).limit(limit).all()
    return leads


@app.put("/api/experimentais/{lead_id}/status", response_model=schemas.LeadExperimental)
def update_lead_status(
    lead_id: str,
    update: schemas.LeadExperimentalUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user),
):
    db_lead = (
        db.query(models.LeadExperimental)
        .filter(models.LeadExperimental.id == lead_id)
        .first()
    )
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead não encontrado")
    if update.aula_marcada is not None:
        db_lead.aula_marcada = update.aula_marcada
    if update.presenca is not None:
        db_lead.presenca = update.presenca
    if update.status is not None:
        db_lead.status = update.status
    # Status derivado: presenca=true → concluida; senão pendente
    db_lead.status = "concluida" if db_lead.presenca else "pendente"
    db.commit()
    db.refresh(db_lead)
    return db_lead
