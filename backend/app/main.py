from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.routers import auth, users, currencies, favorites, history
from app.models import Currency, CurrencyRate, User
from app.auth import get_password_hash
from app.currency_names import CURRENCY_NAMES_RU
import asyncio

# Create database tables
Base.metadata.create_all(bind=engine)

# Инициализация базы данных
def init_database():
    db = SessionLocal()
    try:
        updated_count = 0
        created_count = 0
        
        for code, name_ru in CURRENCY_NAMES_RU.items():
            currency = db.query(Currency).filter(Currency.code == code).first()
            if currency:
                if currency.name != name_ru:
                    currency.name = name_ru
                    updated_count += 1
            else:
                currency = Currency(code=code, name=name_ru)
                db.add(currency)
                created_count += 1
        
        db.commit()
        print(f"Обновлены названия для {updated_count} валют, создано {created_count} новых")
        
        latest_rate = db.query(CurrencyRate).first()
        if not latest_rate:
            print("В базе данных нет курсов валют. Они будут загружены при первом запросе.")
        
    except Exception as e:
        print(f"Ошибка инициализации: {e}")
    finally:
        db.close()

# Run initialization
init_database()

app = FastAPI(title="Currency Tracker API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:5174", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(currencies.router)
app.include_router(favorites.router)
app.include_router(history.router)

@app.get("/")
def root():
    return {"message": "Currency Tracker API", "version": "1.0.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)