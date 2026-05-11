from backend.database import SessionLocal, engine, Base
from backend.models import User
from backend.auth import get_password_hash

# Certifique-se de que as tabelas existem
Base.metadata.create_all(bind=engine)

db = SessionLocal()

admin_username = "admin"
admin_password = "123"

# Verifica se o usuário já existe
existing_user = db.query(User).filter(User.username == admin_username).first()
if existing_user:
    existing_user.hashed_password = get_password_hash(admin_password)
    print("Usuário 'admin' já existe. Senha atualizada para '123'.")
else:
    new_user = User(
        username=admin_username,
        hashed_password=get_password_hash(admin_password)
    )
    db.add(new_user)
    print("Usuário 'admin' criado com a senha '123'.")

db.commit()
db.close()
