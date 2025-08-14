class Connect4Game {
    constructor() {
        this.board = Array(6).fill().map(() => Array(7).fill(0));
        this.currentPlayer = 1;
        this.gameOver = false;
        this.scores = { player1: 0, player2: 0 };
        
        this.initializeDOM();
        this.createBoard();
        this.bindEvents();
        this.loadScores();
    }

    initializeDOM() {
        this.gameBoard = document.getElementById('gameBoard');
        this.statusElement = document.getElementById('status');
        this.resetBtn = document.getElementById('resetBtn');
        this.resetScoresBtn = document.getElementById('resetScoresBtn');
        this.winnerModal = document.getElementById('winnerModal');
        this.winnerText = document.getElementById('winnerText');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.player1ScoreElement = document.getElementById('player1Score');
        this.player2ScoreElement = document.getElementById('player2Score');
        this.player1Element = document.querySelector('.player1');
        this.player2Element = document.querySelector('.player2');
        this.celebrationContainer = document.getElementById('celebrationContainer');
    }

    createBoard() {
        this.gameBoard.innerHTML = '';
        
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 7; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.addEventListener('click', () => this.handleCellClick(col));
                this.gameBoard.appendChild(cell);
            }
        }
    }

    bindEvents() {
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.resetScoresBtn.addEventListener('click', () => this.resetScores());
        this.playAgainBtn.addEventListener('click', () => this.playAgain());
        
        // Add keyboard support
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            const col = parseInt(e.key) - 1;
            if (col >= 0 && col < 7) {
                this.handleCellClick(col);
            }
        });
    }

    handleCellClick(col) {
        if (this.gameOver) return;

        const row = this.getLowestEmptyRow(col);
        if (row === -1) return; // Column is full

        // Update board state
        this.board[row][col] = this.currentPlayer;

        // Create and animate disk
        this.createDisk(row, col, this.currentPlayer);

        // Check for win
        if (this.checkWin(row, col)) {
            this.handleWin();
            return;
        }

        // Check for tie
        if (this.isBoardFull()) {
            this.handleTie();
            return;
        }

        // Switch players
        this.switchPlayer();
    }

    getLowestEmptyRow(col) {
        for (let row = 5; row >= 0; row--) {
            if (this.board[row][col] === 0) {
                return row;
            }
        }
        return -1;
    }

    createDisk(row, col, player) {
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        const disk = document.createElement('div');
        disk.className = `disk ${player === 1 ? 'red' : 'yellow'}`;
        
        cell.appendChild(disk);
        cell.classList.add('filled');
    }

    checkWin(row, col) {
        const player = this.currentPlayer;
        
        // Check all four directions
        return this.checkDirection(row, col, 0, 1, player) || // Horizontal
               this.checkDirection(row, col, 1, 0, player) || // Vertical
               this.checkDirection(row, col, 1, 1, player) || // Diagonal \
               this.checkDirection(row, col, 1, -1, player);  // Diagonal /
    }

    checkDirection(row, col, deltaRow, deltaCol, player) {
        let count = 1;
        const winningCells = [{row, col}];

        // Check positive direction
        let r = row + deltaRow;
        let c = col + deltaCol;
        while (r >= 0 && r < 6 && c >= 0 && c < 7 && this.board[r][c] === player) {
            winningCells.push({row: r, col: c});
            count++;
            r += deltaRow;
            c += deltaCol;
        }

        // Check negative direction
        r = row - deltaRow;
        c = col - deltaCol;
        while (r >= 0 && r < 6 && c >= 0 && c < 7 && this.board[r][c] === player) {
            winningCells.push({row: r, col: c});
            count++;
            r -= deltaRow;
            c -= deltaCol;
        }

        if (count >= 4) {
            this.highlightWinningCells(winningCells);
            return true;
        }
        return false;
    }

    highlightWinningCells(cells) {
        cells.forEach(({row, col}) => {
            const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
            const disk = cell.querySelector('.disk');
            if (disk) {
                disk.classList.add('winning');
            }
        });
    }

    handleWin() {
        this.gameOver = true;
        this.scores[`player${this.currentPlayer}`]++;
        this.updateScoreDisplay();
        this.saveScores();
        
        setTimeout(() => {
            this.winnerText.textContent = `Player ${this.currentPlayer} Wins!`;
            this.winnerModal.classList.add('show');
        }, 1000);
    }

    handleTie() {
        this.gameOver = true;
        setTimeout(() => {
            this.winnerText.textContent = "It's a Tie!";
            this.winnerModal.classList.add('show');
        }, 500);
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.updatePlayerDisplay();
    }

    updatePlayerDisplay() {
        this.statusElement.textContent = `Player ${this.currentPlayer}'s Turn`;
        
        if (this.currentPlayer === 1) {
            this.player1Element.classList.add('active');
            this.player2Element.classList.remove('active');
        } else {
            this.player1Element.classList.remove('active');
            this.player2Element.classList.add('active');
        }
    }

    updateScoreDisplay() {
        this.player1ScoreElement.textContent = this.scores.player1;
        this.player2ScoreElement.textContent = this.scores.player2;
    }

    isBoardFull() {
        return this.board[0].every(cell => cell !== 0);
    }

    resetGame() {
        this.board = Array(6).fill().map(() => Array(7).fill(0));
        this.currentPlayer = 1;
        this.gameOver = false;
        this.createBoard();
        this.updatePlayerDisplay();
        this.winnerModal.classList.remove('show');
    }

    playAgain() {
        this.resetGame();
    }

    resetScores() {
        this.scores = { player1: 0, player2: 0 };
        this.updateScoreDisplay();
        this.saveScores();
    }

    saveScores() {
        localStorage.setItem('connect4Scores', JSON.stringify(this.scores));
    }

    loadScores() {
        const savedScores = localStorage.getItem('connect4Scores');
        if (savedScores) {
            this.scores = JSON.parse(savedScores);
            this.updateScoreDisplay();
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const game = new Connect4Game();
    
    // Add some visual feedback for column hovering
    const gameBoard = document.getElementById('gameBoard');
    let currentHoverCol = -1;
    
    gameBoard.addEventListener('mousemove', (e) => {
        if (game.gameOver) return;
        
        const rect = gameBoard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const cellWidth = rect.width / 7;
        const col = Math.floor(x / cellWidth);
        
        if (col !== currentHoverCol && col >= 0 && col < 7) {
            // Remove previous hover effects
            document.querySelectorAll('.cell').forEach(cell => {
                cell.classList.remove('hover-column');
            });
            
            // Add hover effect to current column
            if (game.getLowestEmptyRow(col) !== -1) {
                for (let row = 0; row < 6; row++) {
                    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    if (!cell.classList.contains('filled')) {
                        cell.classList.add('hover-column');
                    }
                }
            }
            
            currentHoverCol = col;
        }
    });
    
    gameBoard.addEventListener('mouseleave', () => {
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('hover-column');
        });
        currentHoverCol = -1;
    });
});

// Add CSS for hover effect
const style = document.createElement('style');
style.textContent = `
    .cell.hover-column {
        background: rgba(255, 255, 255, 0.8) !important;
        box-shadow: 0 0 10px rgba(52, 152, 219, 0.5);
    }
`;
document.head.appendChild(style);
