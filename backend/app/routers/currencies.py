from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.dependencies import get_current_active_user
from app.services.currency_service import CurrencyService
from app import schemas, models
from sqlalchemy import func
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/currencies", tags=["currencies"])

@router.get("/", response_model=List[schemas.CurrencyWithRate])
async def get_currencies(
    limit: int = Query(50, ge=1, le=200),
    search: Optional[str] = None,
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Get current currency rates with optional search"""
    service = CurrencyService(db)
    
    # Check if we have recent rates (less than 1 hour old)
    latest_timestamp = db.query(func.max(models.CurrencyRate.timestamp)).scalar()
    
    if not latest_timestamp or (datetime.utcnow() - latest_timestamp) > timedelta(hours=1):
        # Update rates
        await service.update_currency_rates()
    
    # Get unique currencies with their latest rates
    rates = service.get_current_rates(limit=limit)
    
    if search:
        search_upper = search.upper()
        search_lower = search.lower()
        rates = [r for r in rates if search_upper in r["code"] or search_lower in r["name"].lower()]
    
    return rates

@router.get("/search")
def search_currencies(
    query: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Search currencies by code or name"""
    service = CurrencyService(db)
    currencies = service.search_currencies(query)
    return currencies

@router.get("/{currency_code}/history")
def get_currency_history(
    currency_code: str,
    hours: int = Query(24, ge=1, le=168),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Get historical rates for a specific currency"""
    service = CurrencyService(db)
    
    # Check if currency exists
    currency = db.query(models.Currency).filter(models.Currency.code == currency_code).first()
    if not currency:
        raise HTTPException(status_code=404, detail=f"Валюта {currency_code} не найдена")
    
    history = service.get_currency_history(currency_code, hours)
    
    if not history:
        return []
    
    return history