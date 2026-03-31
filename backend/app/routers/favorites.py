from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.dependencies import get_current_active_user
from app import schemas, models

router = APIRouter(prefix="/api/favorites", tags=["favorites"])

@router.get("/", response_model=List[schemas.FavoriteResponse])
def get_favorites(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Get user's favorite currencies"""
    favorites = db.query(models.Favorite).filter(
        models.Favorite.user_id == current_user.id
    ).all()
    
    return [
        {
            "id": f.id,
            "currency_code": f.currency_code,
            "currency_name": f.currency.name if f.currency else f.currency_code,
            "added_at": f.added_at
        }
        for f in favorites
    ]

@router.post("/", response_model=schemas.FavoriteResponse)
def add_favorite(
    favorite: schemas.FavoriteCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Add currency to favorites"""
    # Check if currency exists
    currency = db.query(models.Currency).filter(
        models.Currency.code == favorite.currency_code
    ).first()
    
    if not currency:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Currency not found"
        )
    
    # Check if already in favorites
    existing = db.query(models.Favorite).filter(
        models.Favorite.user_id == current_user.id,
        models.Favorite.currency_code == favorite.currency_code
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Currency already in favorites"
        )
    
    db_favorite = models.Favorite(
        user_id=current_user.id,
        currency_code=favorite.currency_code
    )
    db.add(db_favorite)
    db.commit()
    db.refresh(db_favorite)
    
    return {
        "id": db_favorite.id,
        "currency_code": db_favorite.currency_code,
        "currency_name": currency.name,
        "added_at": db_favorite.added_at
    }

@router.delete("/{currency_code}")
def remove_favorite(
    currency_code: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Remove currency from favorites"""
    favorite = db.query(models.Favorite).filter(
        models.Favorite.user_id == current_user.id,
        models.Favorite.currency_code == currency_code
    ).first()
    
    if not favorite:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite not found"
        )
    
    db.delete(favorite)
    db.commit()
    
    return {"message": "Removed from favorites"}