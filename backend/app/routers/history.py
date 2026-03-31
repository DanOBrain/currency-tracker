from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.dependencies import get_current_active_user
from app.services.currency_service import CurrencyService
from app import models, schemas
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/history", tags=["history"])

@router.get("/")
def get_all_history(
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Get latest historical records"""
    service = CurrencyService(db)
    return service.get_current_rates(limit=limit)

@router.get("/{currency_code}")
def get_currency_history(
    currency_code: str,
    hours: int = Query(24, ge=1, le=168),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Get history for specific currency"""
    service = CurrencyService(db)
    history = service.get_currency_history(currency_code, hours)
    
    if not history:
        # Return empty list instead of 404
        return []
    
    return history