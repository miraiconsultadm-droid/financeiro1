import { useState, useEffect } from 'react'
import './styles/App.css'

interface Transaction {
  id: string
  date: string
  description: string
  amount: number
  category: string
  installments: number
  currentInstallment: number
}

interface Investment {
  id: string
  name: string
  quantity: number
  purchasePrice: number
  currentPrice: number
  date: string
}

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [investments, setInvestments] = useState<Investment[]>([])
  const [activeTab, setActiveTab] = useState('dashboard')
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'Alimentação',
    installments: '1',
    date: new Date().toISOString().split('T')[0]
  })

  const [investmentForm, setInvestmentForm] = useState({
    name: '',
    quantity: '',
    purchasePrice: '',
    currentPrice: '',
    date: new Date().toISOString().split('T')[0]
  })

  // Carregar dados do localStorage
  useEffect(() => {
    const savedTransactions = localStorage.getItem('transactions')
    const savedInvestments = localStorage.getItem('investments')
    
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions))
    if (savedInvestments) setInvestments(JSON.parse(savedInvestments))
  }, [])

  // Salvar transações no localStorage
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions))
  }, [transactions])

  // Salvar investimentos no localStorage
  useEffect(() => {
    localStorage.setItem('investments', JSON.stringify(investments))
  }, [investments])

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault()
    
    const installments = parseInt(formData.installments)
    const amount = parseFloat(formData.amount)
    
    for (let i = 0; i < installments; i++) {
      const transactionDate = new Date(formData.date)
      transactionDate.setMonth(transactionDate.getMonth() + i)
      
      const transaction: Transaction = {
        id: Date.now().toString() + i,
        date: transactionDate.toISOString().split('T')[0],
        description: formData.description,
        amount: amount / installments,
        category: formData.category,
        installments,
        currentInstallment: i + 1
      }
      
      setTransactions([...transactions, transaction])
    }
    
    setFormData({
      description: '',
      amount: '',
      category: 'Alimentação',
      installments: '1',
      date: new Date().toISOString().split('T')[0]
    })
  }

  const handleAddInvestment = (e: React.FormEvent) => {
    e.preventDefault()
    
    const investment: Investment = {
      id: Date.now().toString(),
      name: investmentForm.name,
      quantity: parseFloat(investmentForm.quantity),
      purchasePrice: parseFloat(investmentForm.purchasePrice),
      currentPrice: parseFloat(investmentForm.currentPrice),
      date: investmentForm.date
    }
    
    setInvestments([...investments, investment])
    
    setInvestmentForm({
      name: '',
      quantity: '',
      purchasePrice: '',
      currentPrice: '',
      date: new Date().toISOString().split('T')[0]
    })
  }

  const handleDeleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id))
  }

  const handleDeleteInvestment = (id: string) => {
    setInvestments(investments.filter(i => i.id !== id))
  }

  const totalExpenses = transactions.reduce((sum, t) => sum + t.amount, 0)
  const totalInvestments = investments.reduce((sum, i) => sum + (i.quantity * i.currentPrice), 0)
  const investmentGain = investments.reduce((sum, i) => sum + (i.quantity * (i.currentPrice - i.purchasePrice)), 0)

  const categories = ['Alimentação', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Moradia', 'Utilidades', 'Outro']

  return (
    <div className="app">
      <header className="header">
        <h1>💰 Sistema de Controle Financeiro</h1>
        <p>Gerencie seus gastos e investimentos</p>
      </header>

      <nav className="nav">
        <button 
          className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={`nav-btn ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          💳 Lançamentos
        </button>
        <button 
          className={`nav-btn ${activeTab === 'investments' ? 'active' : ''}`}
          onClick={() => setActiveTab('investments')}
        >
          📈 Investimentos
        </button>
      </nav>

      <main className="main">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="dashboard">
            <div className="cards">
              <div className="card">
                <h3>Total de Gastos</h3>
                <p className="amount">R$ {totalExpenses.toFixed(2)}</p>
              </div>
              <div className="card">
                <h3>Total Investido</h3>
                <p className="amount">R$ {totalInvestments.toFixed(2)}</p>
              </div>
              <div className="card">
                <h3>Ganho/Perda</h3>
                <p className={`amount ${investmentGain >= 0 ? 'positive' : 'negative'}`}>
                  R$ {investmentGain.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="section">
              <h2>Últimos Lançamentos</h2>
              {transactions.length === 0 ? (
                <p>Nenhum lançamento registrado</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Descrição</th>
                      <th>Categoria</th>
                      <th>Valor</th>
                      <th>Parcela</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.slice(-10).reverse().map(t => (
                      <tr key={t.id}>
                        <td>{new Date(t.date).toLocaleDateString('pt-BR')}</td>
                        <td>{t.description}</td>
                        <td>{t.category}</td>
                        <td>R$ {t.amount.toFixed(2)}</td>
                        <td>{t.currentInstallment}/{t.installments}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Transactions */}
        {activeTab === 'transactions' && (
          <div className="transactions">
            <div className="form-section">
              <h2>Novo Lançamento</h2>
              <form onSubmit={handleAddTransaction}>
                <input
                  type="text"
                  placeholder="Descrição"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
                <input
                  type="number"
                  placeholder="Valor"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  required
                />
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Parcelas"
                  min="1"
                  value={formData.installments}
                  onChange={(e) => setFormData({...formData, installments: e.target.value})}
                />
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
                <button type="submit">Adicionar Lançamento</button>
              </form>
            </div>

            <div className="list-section">
              <h2>Lançamentos ({transactions.length})</h2>
              {transactions.length === 0 ? (
                <p>Nenhum lançamento registrado</p>
              ) : (
                <div className="transaction-list">
                  {transactions.map(t => (
                    <div key={t.id} className="transaction-item">
                      <div>
                        <strong>{t.description}</strong>
                        <p>{t.category} • {new Date(t.date).toLocaleDateString('pt-BR')}</p>
                      </div>
                      <div>
                        <p className="amount">R$ {t.amount.toFixed(2)}</p>
                        <p className="installment">{t.currentInstallment}/{t.installments}</p>
                      </div>
                      <button 
                        className="delete-btn"
                        onClick={() => handleDeleteTransaction(t.id)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Investments */}
        {activeTab === 'investments' && (
          <div className="investments">
            <div className="form-section">
              <h2>Novo Investimento</h2>
              <form onSubmit={handleAddInvestment}>
                <input
                  type="text"
                  placeholder="Nome do Ativo"
                  value={investmentForm.name}
                  onChange={(e) => setInvestmentForm({...investmentForm, name: e.target.value})}
                  required
                />
                <input
                  type="number"
                  placeholder="Quantidade"
                  step="0.01"
                  value={investmentForm.quantity}
                  onChange={(e) => setInvestmentForm({...investmentForm, quantity: e.target.value})}
                  required
                />
                <input
                  type="number"
                  placeholder="Preço de Compra"
                  step="0.01"
                  value={investmentForm.purchasePrice}
                  onChange={(e) => setInvestmentForm({...investmentForm, purchasePrice: e.target.value})}
                  required
                />
                <input
                  type="number"
                  placeholder="Preço Atual"
                  step="0.01"
                  value={investmentForm.currentPrice}
                  onChange={(e) => setInvestmentForm({...investmentForm, currentPrice: e.target.value})}
                  required
                />
                <input
                  type="date"
                  value={investmentForm.date}
                  onChange={(e) => setInvestmentForm({...investmentForm, date: e.target.value})}
                />
                <button type="submit">Adicionar Investimento</button>
              </form>
            </div>

            <div className="list-section">
              <h2>Carteira ({investments.length})</h2>
              {investments.length === 0 ? (
                <p>Nenhum investimento registrado</p>
              ) : (
                <div className="investment-list">
                  {investments.map(i => {
                    const gain = i.quantity * (i.currentPrice - i.purchasePrice)
                    const gainPercent = ((i.currentPrice - i.purchasePrice) / i.purchasePrice * 100).toFixed(2)
                    return (
                      <div key={i.id} className="investment-item">
                        <div>
                          <strong>{i.name}</strong>
                          <p>{i.quantity} unidades • {new Date(i.date).toLocaleDateString('pt-BR')}</p>
                        </div>
                        <div>
                          <p className="amount">R$ {(i.quantity * i.currentPrice).toFixed(2)}</p>
                          <p className={`gain ${gain >= 0 ? 'positive' : 'negative'}`}>
                            {gain >= 0 ? '+' : ''} R$ {gain.toFixed(2)} ({gainPercent}%)
                          </p>
                        </div>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDeleteInvestment(i.id)}
                        >
                          ✕
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App

