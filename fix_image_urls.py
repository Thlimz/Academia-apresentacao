"""Corrige URLs de imagem que ficaram com http://localhost:8000/uploads/
para o caminho relativo /uploads/ (compatível com o proxy do Vite em dev
e com produção no mesmo domínio).
"""
from backend.database import SessionLocal, engine, Base
from backend.models import Produto

db = SessionLocal()
try:
    produtos = db.query(Produto).all()
    atualizados = 0
    for p in produtos:
        if p.imagem and "localhost:8000/uploads/" in p.imagem:
            filename = p.imagem.split("/uploads/")[-1]
            p.imagem = f"/uploads/{filename}"
            atualizados += 1
            print(f"  ✔ {p.nome}: URL corrigida → /uploads/{filename}")
    db.commit()
    print(f"\n{atualizados} produto(s) corrigido(s).")
finally:
    db.close()
