import React from 'react'
import { useStore } from '../store/store'

function CurrencyCard({ currency, onClick, onHistoryClick }) {
  const { addFavorite, removeFavorite, isFavorite } = useStore()
  const favorite = isFavorite(currency.code)

  const handleFavoriteClick = (e) => {
    e.stopPropagation()
    if (favorite) {
      removeFavorite(currency.code)
    } else {
      addFavorite(currency.code)
    }
  }

  const handleHistoryClick = (e) => {
    e.stopPropagation()
    if (onHistoryClick) {
      onHistoryClick(currency)
    }
  }

  const changeClass = currency.change > 0 ? 'positive' : currency.change < 0 ? 'negative' : ''
  const changeSymbol = currency.change > 0 ? '▲' : currency.change < 0 ? '▼' : ''

  return (
    <div className={`currency-card ${changeClass}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <button 
          className={`favorite-btn ${favorite ? 'active' : ''}`}
          onClick={handleFavoriteClick}
          title={favorite ? "Удалить из избранного" : "Добавить в избранное"}
          style={{ position: 'relative', top: '0', right: '0' }}
        >
          ★
        </button>
      </div>
      <div className="currency-code">{currency.code}</div>
      <div className="currency-name">{currency.name}</div>
      <div className="currency-rate">
        {currency.rate ? `${currency.rate.toFixed(4)} RUB` : 'Нет данных'}
      </div>
      {currency.change !== null && currency.change !== undefined && (
        <div className={`currency-change ${changeClass}`}>
          {changeSymbol} {Math.abs(currency.change).toFixed(4)} RUB ({changeSymbol}{Math.abs(currency.change_percent).toFixed(2)}%)
        </div>
      )}
      {currency.change === null && currency.rate && (
        <div className="currency-change">Нет данных об изменении</div>
      )}
      
      <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
        <button 
          onClick={onClick} 
          className="btn btn-outline"
          style={{ flex: 1, fontSize: '12px', padding: '8px' }}
        >
          Подробнее
        </button>
        <button 
          onClick={handleHistoryClick} 
          className="btn btn-primary"
          style={{ flex: 1, fontSize: '12px', padding: '8px' }}
        >
          История
        </button>
      </div>
    </div>
  )
}

export default CurrencyCard