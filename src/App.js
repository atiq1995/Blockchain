import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [blockchain, setBlockchain] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [newTransaction, setNewTransaction] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch blockchain data
  const fetchBlockchain = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/blockchain');
      setBlockchain(response.data);
    } catch (error) {
      setMessage('Error fetching blockchain: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Add transaction to pending list
  const addTransaction = () => {
    if (newTransaction.trim()) {
      const tx = {
        id: `tx_${Date.now()}`,
        data: newTransaction.trim()
      };
      setTransactions([...transactions, tx]);
      setNewTransaction('');
      setMessage('Transaction added to pending list');
    }
  };

  // Mine a new block
  const mineBlock = async () => {
    if (transactions.length === 0) {
      setMessage('No transactions to mine');
      return;
    }

    try {
      setLoading(true);
      await axios.post('/api/mine', { transactions });
      setTransactions([]);
      setMessage('Block mined successfully!');
      fetchBlockchain();
    } catch (error) {
      setMessage('Error mining block: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Search blockchain
  const searchBlockchain = async () => {
    if (!searchQuery.trim()) {
      setMessage('Please enter a search query');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResults(response.data);
      setMessage(`Found ${response.data.length} matching blocks`);
    } catch (error) {
      setMessage('Error searching blockchain: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Clear search results
  const clearSearch = () => {
    setSearchResults([]);
    setSearchQuery('');
    setMessage('');
  };

  // Load blockchain on component mount
  useEffect(() => {
    fetchBlockchain();
  }, []);

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>Your_Name Blockchain</h1>
          <p>A decentralized blockchain implementation with Proof of Work</p>
        </header>

        {message && (
          <div className={message.includes('Error') ? 'error' : 'success'}>
            {message}
          </div>
        )}

        <div className="grid">
          {/* Transaction Management */}
          <div className="card">
            <h2>Transaction Management</h2>
            <div className="form-group">
              <label htmlFor="transaction">Add Transaction Data:</label>
              <textarea
                id="transaction"
                value={newTransaction}
                onChange={(e) => setNewTransaction(e.target.value)}
                placeholder="Enter transaction data (e.g., i23-xxxx)"
                rows="3"
              />
            </div>
            <button className="btn" onClick={addTransaction}>
              Add Transaction
            </button>
            <button 
              className="btn btn-success" 
              onClick={mineBlock}
              disabled={transactions.length === 0 || loading}
            >
              {loading ? 'Mining...' : 'Mine Block'}
            </button>
          </div>

          {/* Pending Transactions */}
          <div className="card">
            <h2>Pending Transactions ({transactions.length})</h2>
            {transactions.length === 0 ? (
              <p>No pending transactions</p>
            ) : (
              <div>
                {transactions.map((tx, index) => (
                  <div key={tx.id} className="transaction">
                    <div className="transaction-id">Transaction {index + 1}</div>
                    <div className="transaction-data">{tx.data}</div>
                  </div>
                ))}
                <button 
                  className="btn btn-danger" 
                  onClick={() => setTransactions([])}
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {/* Search */}
          <div className="card">
            <h2>Search Blockchain</h2>
            <div className="form-group">
              <label htmlFor="search">Search Query:</label>
              <input
                id="search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter search term"
              />
            </div>
            <button className="btn" onClick={searchBlockchain} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
            <button className="btn btn-danger" onClick={clearSearch}>
              Clear
            </button>
          </div>

          {/* Blockchain Info */}
          <div className="card">
            <h2>Blockchain Info</h2>
            <p><strong>Total Blocks:</strong> {blockchain?.chain?.length || 0}</p>
            <p><strong>Last Block Hash:</strong> {blockchain?.chain?.[blockchain.chain.length - 1]?.hash || 'N/A'}</p>
            <button className="btn" onClick={fetchBlockchain} disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh Blockchain'}
            </button>
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="search-results">
            <h3>Search Results ({searchResults.length} blocks found)</h3>
            {searchResults.map((block, index) => (
              <div key={index} className="block">
                <div className="block-header">
                  <span className="block-index">Block #{block.index}</span>
                  <span className="block-hash">{block.hash}</span>
                </div>
                <div className="block-details">
                  <div className="detail-item">
                    <div className="detail-label">Timestamp</div>
                    <div className="detail-value">{new Date(block.timestamp * 1000).toLocaleString()}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Previous Hash</div>
                    <div className="detail-value">{block.prevHash}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Nonce</div>
                    <div className="detail-value">{block.nonce}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Merkle Root</div>
                    <div className="detail-value">{block.merkleRoot}</div>
                  </div>
                </div>
                <div className="transactions">
                  <h4>Transactions ({block.data.length})</h4>
                  {block.data.map((tx, txIndex) => (
                    <div key={txIndex} className="transaction">
                      <div className="transaction-id">ID: {tx.id}</div>
                      <div className="transaction-data">Data: {tx.data}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Complete Blockchain */}
        {blockchain && (
          <div className="blockchain">
            <h2>Complete Blockchain</h2>
            {blockchain.chain.map((block, index) => (
              <div key={index} className="block">
                <div className="block-header">
                  <span className="block-index">Block #{block.index}</span>
                  <span className="block-hash">{block.hash}</span>
                </div>
                <div className="block-details">
                  <div className="detail-item">
                    <div className="detail-label">Timestamp</div>
                    <div className="detail-value">{new Date(block.timestamp * 1000).toLocaleString()}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Previous Hash</div>
                    <div className="detail-value">{block.prevHash}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Nonce</div>
                    <div className="detail-value">{block.nonce}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Merkle Root</div>
                    <div className="detail-value">{block.merkleRoot}</div>
                  </div>
                </div>
                <div className="transactions">
                  <h4>Transactions ({block.data.length})</h4>
                  {block.data.map((tx, txIndex) => (
                    <div key={txIndex} className="transaction">
                      <div className="transaction-id">ID: {tx.id}</div>
                      <div className="transaction-data">Data: {tx.data}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {loading && <div className="loading">Loading...</div>}
      </div>
    </div>
  );
}

export default App;
