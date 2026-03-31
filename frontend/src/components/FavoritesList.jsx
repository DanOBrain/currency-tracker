import React, { useEffect, useState } from 'react'
import { useStore } from '../store/store'
import CurrencyCard from './CurrencyCard'
import CurrencyChart from './CurrencyChart'

function FavoritesList() {
  const { favorites, fetchFavorites, currencies, fetchCurrencies, loading } = useStore()
  const [selectedCurrency, setSelectedCurrency] = useState(null)

  useEffect(() => {
    fetchFavorites()
    fetchCurrencies()
  }, [])

  const favoriteCurrencies = currencies.filter(c => 
    favorites.some(f => f.currency_code === c.code)
  )

  if (loading && favoriteCurrencies.length === 0) {
    return <div className="loading">Загрузка избранного...</div>
  }

  if (favoriteCurrencies.length === 0) {
    return (
      <div className="card">
        <h2>Избранные валюты</h2>
        <p>У вас пока нет избранных валют.</p>
        <p>Перейдите на главную страницу и нажмите на звездочку, чтобы добавить валюты в избранное!</p>
      </div>
    )
  }

  return (
    <div>
      <div className="card">
        <h2>Избранные валюты</h2>
        <p>Быстрый доступ к валютам, которые вы отслеживаете</p>
      </div>

      <div className="currency-grid">
        {favoriteCurrencies.map(currency => (
          <CurrencyCard 
            key={currency.code} 
            currency={currency} 
            onClick={() => setSelectedCurrency(currency)}
          />
        ))}
      </div>

      {selectedCurrency && (
        <CurrencyChart 
          currencyCode={selectedCurrency.code} 
          currencyName={selectedCurrency.name}
          onClose={() => setSelectedCurrency(null)}
        />
      )}
    </div>
  )
}

export default FavoritesList