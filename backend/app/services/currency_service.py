import httpx
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from app.models import Currency, CurrencyRate
from app.currency_names import CURRENCY_NAMES_RU
import asyncio

class CurrencyService:
    def __init__(self, db: Session):
        self.db = db
        self.api_key = "f9abbb2b8493cc007aace53e"
        self.base_url = "https://v6.exchangerate-api.com/v6"
    
    async def fetch_rates_from_api(self):
        """Fetch current currency rates from external API"""
        url = f"{self.base_url}/{self.api_key}/latest/RUB"
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(url, timeout=10.0)
                response.raise_for_status()
                data = response.json()
                
                if data.get("result") == "success":
                    rates = data.get("conversion_rates", {})
                    print(f"Получены курсы валют: {len(rates)} валют")
                    return rates
                else:
                    print(f"Ошибка API: {data.get('error-type', 'Unknown error')}")
                    return None
                    
            except httpx.TimeoutException:
                print("Таймаут при запросе к API")
                return None
            except Exception as e:
                print(f"Ошибка при получении курсов: {e}")
                return None
    
    async def update_currency_rates(self):
        """Update currency rates in database"""
        rates = await self.fetch_rates_from_api()
        if not rates:
            return False
        
        current_time = datetime.utcnow()
        
        for currency_code, rate in rates.items():
            # Check if currency exists, if not create it with Russian name
            currency = self.db.query(Currency).filter(Currency.code == currency_code).first()
            if not currency:
                # Get Russian name if available, otherwise use code
                name_ru = CURRENCY_NAMES_RU.get(currency_code, currency_code)
                currency = Currency(code=currency_code, name=name_ru)
                self.db.add(currency)
                self.db.flush()
                print(f"Добавлена новая валюта: {currency_code} - {name_ru}")
            
            # Save historical rate
            rate_record = CurrencyRate(
                currency_code=currency_code,
                rate=rate,
                timestamp=current_time
            )
            self.db.add(rate_record)
        
        self.db.commit()
        print(f"Обновлены курсы для {len(rates)} валют в {current_time}")
        return True
    
    def get_current_rates(self, limit: int = 50):
        """Get current rates for all currencies without duplicates"""
        # Get the latest timestamp
        latest_timestamp = self.db.query(func.max(CurrencyRate.timestamp)).scalar()
        
        if not latest_timestamp:
            return []
        
        # Get the latest rate for each currency using a subquery
        subquery = self.db.query(
            CurrencyRate.currency_code,
            func.max(CurrencyRate.timestamp).label('max_timestamp')
        ).group_by(CurrencyRate.currency_code).subquery()
        
        # Join to get the actual rates
        latest_rates = self.db.query(CurrencyRate).join(
            subquery,
            and_(
                CurrencyRate.currency_code == subquery.c.currency_code,
                CurrencyRate.timestamp == subquery.c.max_timestamp
            )
        ).all()
        
        # Get previous rates for change calculation
        second_latest_timestamp = self.db.query(
            func.max(CurrencyRate.timestamp)
        ).filter(
            CurrencyRate.timestamp < latest_timestamp
        ).scalar()
        
        previous_rates = {}
        if second_latest_timestamp:
            prev_rates = self.db.query(CurrencyRate).filter(
                CurrencyRate.timestamp == second_latest_timestamp
            ).all()
            previous_rates = {r.currency_code: r.rate for r in prev_rates}
        
        result = []
        for rate in latest_rates:
            currency = self.db.query(Currency).filter(Currency.code == rate.currency_code).first()
            previous_rate = previous_rates.get(rate.currency_code)
            change = rate.rate - previous_rate if previous_rate else None
            change_percent = (change / previous_rate * 100) if previous_rate and previous_rate != 0 else None
            
            result.append({
                "code": rate.currency_code,
                "name": currency.name if currency else rate.currency_code,
                "symbol": currency.symbol if currency else "",
                "rate": rate.rate,
                "previous_rate": previous_rate,
                "change": change,
                "change_percent": change_percent
            })
        
        # Sort by code and remove duplicates
        result.sort(key=lambda x: x["code"])
        
        # Remove duplicates (in case there are any)
        seen = set()
        unique_result = []
        for item in result:
            if item["code"] not in seen:
                seen.add(item["code"])
                unique_result.append(item)
        
        return unique_result[:limit]
    
    def get_currency_history(self, currency_code: str, hours: int = 24):
        """Get historical rates for a specific currency"""
        cutoff_time = datetime.utcnow() - timedelta(hours=hours)
        
        rates = self.db.query(CurrencyRate).filter(
            CurrencyRate.currency_code == currency_code,
            CurrencyRate.timestamp >= cutoff_time
        ).order_by(CurrencyRate.timestamp).all()
        
        return [
            {"timestamp": r.timestamp, "rate": r.rate}
            for r in rates
        ]
    
    def search_currencies(self, query: str):
        """Search currencies by code or name"""
        currencies = self.db.query(Currency).filter(
            (Currency.code.ilike(f"%{query}%")) | 
            (Currency.name.ilike(f"%{query}%"))
        ).limit(50).all()
        
        return currencies