import React, { useEffect, useState } from 'react'
import { useStore } from '../store/store'
import CurrencyCard from './CurrencyCard'
import CurrencyChart from './CurrencyChart'

function CurrencyList() {
  const { currencies, fetchCurrencies, fetchFavorites, loading } = useStore()
  const [search, setSearch] = useState('')
  const [selectedCurrency, setSelectedCurrency] = useState(null)
  const [showChart, setShowChart] = useState(false)

  useEffect(() => {
    fetchCurrencies()
    fetchFavorites()
    
    // Auto-refresh every 60 seconds
    const interval = setInterval(() => {
      fetchCurrencies(search)
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchCurrencies(search)
    }, 500)
    return () => clearTimeout(debounce)
  }, [search])

  const handleShowDetails = (currency) => {
    setSelectedCurrency(currency)
    setShowChart(false)
  }

  const handleShowHistory = (currency) => {
    setSelectedCurrency(currency)
    setShowChart(true)
  }

  const closeModal = () => {
    setSelectedCurrency(null)
    setShowChart(false)
  }

  if (loading && currencies.length === 0) {
    return <div className="loading">Загрузка курсов валют...</div>
  }

  if (currencies.length === 0 && !loading) {
    return (
      <div className="card">
        <h2>Курсы валют</h2>
        <p>Нет данных о курсах валют. Пожалуйста, обновите страницу позже.</p>
        <button onClick={() => fetchCurrencies()} className="btn btn-primary" style={{ marginTop: '15px' }}>
          Обновить
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="card">
        <h2>Курсы валют</h2>
        <p>Актуальные курсы по отношению к российскому рублю (RUB)</p>
        <div className="search-bar" style={{ marginTop: '15px' }}>
          <input
            type="text"
            placeholder="Поиск по коду валюты (USD, EUR) или названию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#718096' }}>
          Найдено: {currencies.length} валют
        </div>
      </div>

      <div className="currency-grid">
        {currencies.map(currency => (
          <CurrencyCard 
            key={currency.code} 
            currency={currency} 
            onClick={() => handleShowDetails(currency)}
            onHistoryClick={() => handleShowHistory(currency)}
          />
        ))}
      </div>

      {selectedCurrency && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selectedCurrency.code} - {selectedCurrency.name}
              </h3>
              <button onClick={closeModal} className="close-btn">&times;</button>
            </div>
            <div className="modal-body">
              {!showChart ? (
                <div>
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '10px' }}>
                      {selectedCurrency.rate ? `${selectedCurrency.rate.toFixed(4)} RUB` : 'Нет данных'}
                    </div>
                    {selectedCurrency.change !== null && (
                      <div style={{ fontSize: '18px', color: selectedCurrency.change > 0 ? '#48bb78' : '#f56565' }}>
                        {selectedCurrency.change > 0 ? '▲' : '▼'} {Math.abs(selectedCurrency.change).toFixed(4)} RUB 
                        ({selectedCurrency.change > 0 ? '+' : ''}{selectedCurrency.change_percent?.toFixed(2)}%)
                      </div>
                    )}
                    <button 
                      onClick={() => setShowChart(true)}
                      className="btn btn-primary"
                      style={{ marginTop: '20px' }}
                    >
                      Показать график истории
                    </button>
                  </div>
                </div>
              ) : (
                <CurrencyChart 
                  currencyCode={selectedCurrency.code} 
                  currencyName={selectedCurrency.name}
                  onClose={() => setShowChart(false)}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CurrencyList