# Blockchain Application

A complete blockchain implementation in Go with a React frontend, featuring Proof of Work mining, Merkle trees, and transaction management.

## Features

### Part 1: Blockchain Implementation
- ✅ **Block Structure**: Index, Timestamp, Data (Transactions), PrevHash, Hash, Nonce
- ✅ **Genesis Block**: Automatically created with roll number as first transaction
- ✅ **Merkle Tree**: Efficient and secure transaction storage
- ✅ **Transaction Management**: String-based transaction system
- ✅ **Proof of Work**: Mining algorithm with configurable difficulty
- ✅ **Blockchain Viewing**: Complete blockchain display
- ✅ **Search Functionality**: Search transactions across the blockchain
- ✅ **React UI**: Modern web interface for all operations

### Part 2: MetaMask Integration
- Complete guide for MetaMask setup and testnet transactions
- Account creation and configuration
- Transaction verification on block explorers

## Project Structure

```
blockchain/
├── main.go                 # Go backend server
├── go.mod                 # Go dependencies
├── package.json           # React dependencies
├── public/
│   └── index.html         # React HTML template
├── src/
│   ├── App.js            # Main React component
│   ├── App.css           # Component styles
│   ├── index.js          # React entry point
│   └── index.css         # Global styles
├── Dockerfile.backend     # Backend Docker configuration
├── Dockerfile.frontend    # Frontend Docker configuration
├── docker-compose.yml     # Docker orchestration
├── nginx.conf            # Nginx configuration for frontend
├── .dockerignore*        # Docker ignore files
├── docker-start.bat      # Docker startup script
├── docker-stop.bat       # Docker shutdown script
└── README.md             # This file
```

## Setup Instructions

### Option 1: Docker (Recommended)

**Prerequisites:**
- Docker Desktop installed
- Docker Compose available

**Quick Start:**
1. **Start with Docker:**
   ```bash
   docker-start.bat
   ```
   Or manually:
   ```bash
   docker-compose up --build
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080

3. **Stop the application:**
   ```bash
   docker-stop.bat
   ```
   Or manually:
   ```bash
   docker-compose down
   ```

**Docker is the recommended way to run this application.**

### Option 2: Manual Setup

**Prerequisites:**
- Go 1.21 or later
- Node.js 16 or later
- npm or yarn

**Backend Setup (Go):**

1. **Install Go dependencies**:
   ```bash
   go mod tidy
   ```

2. **Run the Go server**:
   ```bash
   go run main.go
   ```
   The server will start on `http://localhost:8080`

**Frontend Setup (React):**

1. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

2. **Start the React development server**:
   ```bash
   npm start
   ```
   The frontend will start on `http://localhost:3000`

## Usage

### 1. View Blockchain
- The blockchain is automatically loaded when you open the application
- View all blocks with their details including transactions, hashes, and Merkle roots

### 2. Add Transactions
- Enter transaction data in the "Add Transaction Data" field
- Click "Add Transaction" to add it to the pending transactions list
- The first transaction should be your roll number (e.g., "i23-xxxx")

### 3. Mine Blocks
- Click "Mine Block" to mine all pending transactions into a new block
- The mining process uses Proof of Work with 4 leading zeros difficulty
- Mining time varies based on the nonce required

### 4. Search Blockchain
- Enter a search term in the search field
- Click "Search" to find blocks containing matching transaction data
- View detailed results with highlighted matches

### 5. Blockchain Information
- View total number of blocks
- See the hash of the latest block
- Refresh blockchain data anytime

## API Endpoints

- `GET /api/blockchain` - Get complete blockchain
- `POST /api/mine` - Mine a new block with transactions
- `POST /api/transactions` - Add a new transaction
- `GET /api/search?q=query` - Search blockchain for data

## Technical Details

### Block Structure
```go
type Block struct {
    Index      int           `json:"index"`
    Timestamp  int64         `json:"timestamp"`
    Data       []Transaction `json:"data"`
    PrevHash   string        `json:"prevHash"`
    Hash       string        `json:"hash"`
    Nonce      int           `json:"nonce"`
    MerkleRoot string        `json:"merkleRoot"`
}
```

### Merkle Tree Implementation
- Efficiently stores and verifies transactions
- Creates a single root hash for all transactions in a block
- Supports odd number of transactions by duplicating the last transaction

### Proof of Work
- Difficulty: 4 leading zeros
- Adjustable by changing the target string
- Nonce incremented until hash meets difficulty requirement

## MetaMask Integration (Part 2)

### Step 1: Create MetaMask Account
1. Install MetaMask browser extension
2. Create a new wallet
3. Save your seed phrase securely

### Step 2: Configure Testnet
1. Open MetaMask
2. Click on network dropdown
3. Select "Goerli" or "Sepolia" testnet
4. If not visible, add custom RPC:
   - **Goerli**: https://goerli.infura.io/v3/YOUR_PROJECT_ID
   - **Sepolia**: https://sepolia.infura.io/v3/YOUR_PROJECT_ID

### Step 3: Get Test Ether
1. Visit a faucet (e.g., https://goerlifaucet.com/)
2. Enter your wallet address
3. Request test ETH

### Step 4: Create Second Account
1. In MetaMask, click account icon
2. Select "Create Account"
3. Name it "Account 2"

### Step 5: Send Transaction
1. Switch to Account 1
2. Click "Send"
3. Enter Account 2's address
4. Send amount equal to your roll number (e.g., 0.01234 for i21-1234)
5. Confirm transaction

### Step 6: Verify on Block Explorer
1. Copy transaction hash from MetaMask
2. Visit https://goerli.etherscan.io/ (or Sepolia equivalent)
3. Search for your transaction hash
4. Verify details match your transaction

## Customization

### Change Blockchain Name
Update the title in `public/index.html` and `src/App.js`:
```javascript
<h1>Your_Name Blockchain</h1>
```

### Change Roll Number
Update the genesis transaction in `main.go`:
```go
Data: "i23-xxxx", // Replace with your actual roll number
```

### Adjust Mining Difficulty
Modify the target in `main.go`:
```go
target := strings.Repeat("0", 4) // Change 4 to desired difficulty
```

## Troubleshooting

### Common Issues

1. **Port already in use**:
   - Change port in `main.go` (line with `:8080`)
   - Update proxy in `package.json`

2. **CORS errors**:
   - Ensure backend is running on port 8080
   - Check CORS configuration in `main.go`

3. **Mining takes too long**:
   - Reduce difficulty in `main.go`
   - Or wait for the mining process to complete

4. **Transactions not appearing**:
   - Refresh the blockchain
   - Check browser console for errors

## Development

### Adding New Features
1. Backend: Modify `main.go`
2. Frontend: Update `src/App.js`
3. Styles: Edit `src/index.css`

### Testing
- Backend: Use `go test` for unit tests
- Frontend: Use `npm test` for React tests

## License

This project is for educational purposes. Feel free to modify and extend as needed.

## Author

Replace "Your_Name" with your actual name throughout the codebase.
