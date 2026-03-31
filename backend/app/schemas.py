from pydantic import BaseModel, EmailStr, Field, validator
from datetime import datetime
from typing import Optional, List

class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    role: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = Field(None, min_length=6)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class CurrencyBase(BaseModel):
    code: str = Field(..., min_length=3, max_length=3)
    name: str
    symbol: Optional[str] = None

class CurrencyResponse(CurrencyBase):
    class Config:
        from_attributes = True

class CurrencyRateResponse(BaseModel):
    currency_code: str
    rate: float
    timestamp: datetime
    
    class Config:
        from_attributes = True

class CurrencyWithRate(CurrencyResponse):
    rate: Optional[float] = None
    previous_rate: Optional[float] = None
    change: Optional[float] = None
    change_percent: Optional[float] = None

class FavoriteResponse(BaseModel):
    id: int
    currency_code: str
    currency_name: str
    added_at: datetime

class FavoriteCreate(BaseModel):
    currency_code: str