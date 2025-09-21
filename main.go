package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gorilla/handlers"
	"github.com/gorilla/mux"
	"github.com/rs/cors"
)

// Transaction represents a single transaction
type Transaction struct {
	ID   string `json:"id"`
	Data string `json:"data"`
}

// Block represents a block in the blockchain
type Block struct {
	Index     int           `json:"index"`
	Timestamp int64         `json:"timestamp"`
	Data      []Transaction `json:"data"`
	PrevHash  string        `json:"prevHash"`
	Hash      string        `json:"hash"`
	Nonce     int           `json:"nonce"`
	MerkleRoot string       `json:"merkleRoot"`
}

// Blockchain represents the entire blockchain
type Blockchain struct {
	Chain []Block `json:"chain"`
}

// MerkleNode represents a node in the Merkle tree
type MerkleNode struct {
	Left  *MerkleNode
	Right *MerkleNode
	Data  []byte
}

// CreateMerkleTree creates a Merkle tree from transactions
func CreateMerkleTree(transactions []Transaction) *MerkleNode {
	if len(transactions) == 0 {
		return nil
	}

	var nodes []*MerkleNode

	// Create leaf nodes
	for _, tx := range transactions {
		data := sha256.Sum256([]byte(tx.ID + tx.Data))
		nodes = append(nodes, &MerkleNode{Data: data[:]})
	}

	// Build tree bottom-up
	for len(nodes) > 1 {
		var nextLevel []*MerkleNode
		for i := 0; i < len(nodes); i += 2 {
			var left, right *MerkleNode
			left = nodes[i]
			if i+1 < len(nodes) {
				right = nodes[i+1]
			} else {
				right = nodes[i] // Duplicate last node if odd number
			}

			// Combine left and right hashes
			combined := append(left.Data, right.Data...)
			hash := sha256.Sum256(combined)
			nextLevel = append(nextLevel, &MerkleNode{
				Left:  left,
				Right: right,
				Data:  hash[:],
			})
		}
		nodes = nextLevel
	}

	return nodes[0]
}

// GetMerkleRoot returns the Merkle root hash as a string
func GetMerkleRoot(transactions []Transaction) string {
	root := CreateMerkleTree(transactions)
	if root == nil {
		return ""
	}
	return hex.EncodeToString(root.Data)
}

// CalculateHash calculates the hash of a block
func CalculateHash(block Block) string {
	record := fmt.Sprintf("%d%d%s%s%d", block.Index, block.Timestamp, block.MerkleRoot, block.PrevHash, block.Nonce)
	h := sha256.Sum256([]byte(record))
	return hex.EncodeToString(h[:])
}

// CreateGenesisBlock creates the first block in the blockchain
func CreateGenesisBlock() Block {
	genesisTransaction := Transaction{
		ID:   "genesis",
		Data: "i23-xxxx", // Replace with actual roll number
	}
	
	transactions := []Transaction{genesisTransaction}
	merkleRoot := GetMerkleRoot(transactions)
	
	genesisBlock := Block{
		Index:      0,
		Timestamp:  time.Now().Unix(),
		Data:       transactions,
		PrevHash:   "0",
		MerkleRoot: merkleRoot,
		Nonce:      0,
	}
	
	genesisBlock.Hash = CalculateHash(genesisBlock)
	return genesisBlock
}

// NewBlockchain creates a new blockchain with genesis block
func NewBlockchain() *Blockchain {
	genesisBlock := CreateGenesisBlock()
	return &Blockchain{
		Chain: []Block{genesisBlock},
	}
}

// MineBlock mines a new block using Proof of Work
func (bc *Blockchain) MineBlock(transactions []Transaction) Block {
	lastBlock := bc.Chain[len(bc.Chain)-1]
	newBlock := Block{
		Index:     lastBlock.Index + 1,
		Timestamp: time.Now().Unix(),
		Data:      transactions,
		PrevHash:  lastBlock.Hash,
		MerkleRoot: GetMerkleRoot(transactions),
		Nonce:     0,
	}

	// Proof of Work
	target := strings.Repeat("0", 4) // Difficulty: 4 leading zeros
	for {
		hash := CalculateHash(newBlock)
		if strings.HasPrefix(hash, target) {
			newBlock.Hash = hash
			break
		}
		newBlock.Nonce++
	}

	return newBlock
}

// AddBlock adds a new block to the blockchain
func (bc *Blockchain) AddBlock(transactions []Transaction) {
	newBlock := bc.MineBlock(transactions)
	bc.Chain = append(bc.Chain, newBlock)
}

// SearchBlockchain searches for data in the blockchain
func (bc *Blockchain) SearchBlockchain(query string) []Block {
	var results []Block
	query = strings.ToLower(query)
	
	for _, block := range bc.Chain {
		for _, tx := range block.Data {
			if strings.Contains(strings.ToLower(tx.Data), query) {
				results = append(results, block)
				break
			}
		}
	}
	
	return results
}

// Global blockchain instance
var blockchain *Blockchain

func main() {
	// Initialize blockchain
	blockchain = NewBlockchain()
	
	// Create router
	r := mux.NewRouter()
	
	// API routes
	r.HandleFunc("/api/blockchain", getBlockchain).Methods("GET")
	r.HandleFunc("/api/mine", mineBlock).Methods("POST")
	r.HandleFunc("/api/transactions", addTransaction).Methods("POST")
	r.HandleFunc("/api/search", searchBlockchain).Methods("GET")
	
	// CORS middleware
	c := cors.New(cors.Options{
		AllowedOrigins: []string{"http://localhost:3000"},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"*"},
	})
	
	// Start server
	fmt.Println("Blockchain server starting on :8080")
	log.Fatal(http.ListenAndServe(":8080", handlers.LoggingHandler(os.Stdout, c.Handler(r))))
}

// API Handlers
func getBlockchain(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(blockchain)
}

func mineBlock(w http.ResponseWriter, r *http.Request) {
	var request struct {
		Transactions []Transaction `json:"transactions"`
	}
	
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}
	
	blockchain.AddBlock(request.Transactions)
	
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Block mined successfully"})
}

func addTransaction(w http.ResponseWriter, r *http.Request) {
	var tx Transaction
	if err := json.NewDecoder(r.Body).Decode(&tx); err != nil {
		http.Error(w, "Invalid transaction data", http.StatusBadRequest)
		return
	}
	
	// Generate unique ID for transaction
	tx.ID = fmt.Sprintf("tx_%d", time.Now().UnixNano())
	
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"message": "Transaction added successfully",
		"txId":    tx.ID,
	})
}

func searchBlockchain(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query().Get("q")
	if query == "" {
		http.Error(w, "Query parameter 'q' is required", http.StatusBadRequest)
		return
	}
	
	results := blockchain.SearchBlockchain(query)
	
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(results)
}
