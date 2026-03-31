import React, { useEffect, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import api from '../services/api'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function CurrencyChart({ currencyCode, currencyName, onClose }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState(24) // hours
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchHistory()
  }, [currencyCode, timeRange])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get(`/currencies/${currencyCode}/history`, {
        params: { hours: timeRange }
      })
      setHistory(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch history:', error)
      setError('Не удалось загрузить историю курса')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div>Загрузка графика...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ color: '#e53e3e', marginBottom: '15px' }}>{error}</div>
        <button onClick={fetchHistory} className="btn btn-primary">
          Повторить попытку
        </button>
        <button onClick={onClose} className="btn btn-outline" style={{ marginLeft: '10px' }}>
          Закрыть
        </button>
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Нет исторических данных для валюты {currencyCode}</p>
        <p style={{ fontSize: '12px', color: '#718096', marginTop: '10px' }}>
          Данные будут доступны после обновления курсов
        </p>
        <button onClick={onClose} className="btn btn-outline" style={{ marginTop: '15px' }}>
          Закрыть
        </button>
      </div>
    )
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    if (timeRange <= 24) {
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    } else {
      return `${date.getDate()}.${date.getMonth() + 1} ${date.getHours()}:${date.getMinutes()}`
    }
  }

  const data = {
    labels: history.map(h => formatTime(h.timestamp)),
    datasets: [
      {
        label: `${currencyCode} / RUB`,
        data: history.map(h => h.rate),
        borderColor: 'rgb(102, 126, 234)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgb(102, 126, 234)'
      }
    ]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 12 }
        }
      },
      title: {
        display: true,
        text: `${currencyCode} (${currencyName}) - Динамика курса`,
        font: { size: 14, weight: 'bold' }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `Курс: ${context.raw.toFixed(4)} RUB`
          }
        }
      }
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'Курс (RUB)',
          font: { weight: 'bold' }
        },
        ticks: {
          callback: function(value) {
            return value.toFixed(4)
          }
        }
      },
      x: {
        title: {
          display: true,
          text: timeRange <= 24 ? 'Время' : 'Дата и время',
          font: { weight: 'bold' }
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
          autoSkip: true,
          maxTicksLimit: 12
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index'
    }
  }

  const latestRate = history[history.length - 1]?.rate
  const firstRate = history[0]?.rate
  const change = latestRate && firstRate ? latestRate - firstRate : 0
  const changePercent = firstRate ? (change / firstRate * 100) : 0
  const maxRate = Math.max(...history.map(h => h.rate))
  const minRate = Math.min(...history.map(h => h.rate))

  return (
    <div>
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setTimeRange(24)} 
          className={`btn ${timeRange === 24 ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontSize: '12px' }}
        >
          24 часа
        </button>
        <button 
          onClick={() => setTimeRange(72)} 
          className={`btn ${timeRange === 72 ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontSize: '12px' }}
        >
          3 дня
        </button>
        <button 
          onClick={() => setTimeRange(168)} 
          className={`btn ${timeRange === 168 ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontSize: '12px' }}
        >
          7 дней
        </button>
      </div>

      <div style={{ 
        background: '#f7fafc', 
        padding: '15px', 
        borderRadius: '8px', 
        marginBottom: '20px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px'
      }}>
        <div>
          <div style={{ fontSize: '12px', color: '#718096' }}>Текущий курс</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2d3748' }}>
            {latestRate?.toFixed(4)} RUB
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#718096' }}>Изменение</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: change > 0 ? '#48bb78' : '#f56565' }}>
            {change > 0 ? '▲' : '▼'} {Math.abs(change).toFixed(4)} ({Math.abs(changePercent).toFixed(2)}%)
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#718096' }}>Максимум</div>
          <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#48bb78' }}>
            {maxRate?.toFixed(4)} RUB
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#718096' }}>Минимум</div>
          <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#f56565' }}>
            {minRate?.toFixed(4)} RUB
          </div>
        </div>
      </div>

      <div style={{ height: '400px' }}>
        <Line data={data} options={options} />
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <button onClick={onClose} className="btn btn-outline">
          Закрыть
        </button>
      </div>
    </div>
  )
}

export default CurrencyChart