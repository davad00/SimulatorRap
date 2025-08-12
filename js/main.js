// Music Industry Simulator - Main Entry Point

// Phaser game configuration
const gameConfig = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: 'gameContainer',
    backgroundColor: '#1a1a2e',
    scene: {
        preload: preload,
        create: create,
        update: update
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    }
};

// Global variables
let game;
let ui;
let backgroundParticles = [];
let musicNotes = [];

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Music Industry Simulator starting...');
    
    // Initialize Phaser game
    game = new Phaser.Game(gameConfig);
    
    // Initialize UI Manager
    ui = new UIManager();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Add window resize handler
    window.addEventListener('resize', handleResize);
    
    console.log('Game initialized');
});

// Phaser preload function
function preload() {
    // Create simple colored rectangles for particles since we don't have image assets
    this.add.graphics()
        .fillStyle(0xd4af37)
        .fillRect(0, 0, 4, 4)
        .generateTexture('goldParticle', 4, 4);
        
    this.add.graphics()
        .fillStyle(0x16213e)
        .fillRect(0, 0, 6, 6)
        .generateTexture('blueParticle', 6, 6);
}

// Phaser create function
function create() {
    console.log('Phaser scene created');
    
    // Create animated background
    createAnimatedBackground.call(this);
    
    // Create floating music notes
    createMusicNotes.call(this);
    
    // Add subtle background music visualization
    createBackgroundVisualization.call(this);
}

// Phaser update function  
function update(time, delta) {
    // Update particle animations
    updateBackgroundAnimations.call(this, time, delta);
}

function createAnimatedBackground() {
    const scene = this;
    
    // Create floating particles
    for (let i = 0; i < 50; i++) {
        const particle = scene.add.image(
            Math.random() * scene.scale.width,
            Math.random() * scene.scale.height,
            Math.random() > 0.5 ? 'goldParticle' : 'blueParticle'
        );
        
        particle.alpha = Math.random() * 0.3 + 0.1;
        particle.setScale(Math.random() * 0.5 + 0.5);
        
        // Add movement properties
        particle.speedX = (Math.random() - 0.5) * 20;
        particle.speedY = (Math.random() - 0.5) * 20;
        particle.life = Math.random() * 1000 + 500;
        particle.maxLife = particle.life;
        
        backgroundParticles.push(particle);
    }
}

function createMusicNotes() {
    const scene = this;
    const noteSymbols = ['♪', '♫', '♬', '♩', '♯'];
    
    for (let i = 0; i < 15; i++) {
        const note = scene.add.text(
            Math.random() * scene.scale.width,
            Math.random() * scene.scale.height,
            noteSymbols[Math.floor(Math.random() * noteSymbols.length)],
            {
                fontSize: `${Math.random() * 20 + 15}px`,
                fill: '#d4af37',
                alpha: Math.random() * 0.2 + 0.05
            }
        );
        
        // Add floating animation
        note.floatSpeed = Math.random() * 30 + 10;
        note.floatDirection = Math.random() * Math.PI * 2;
        note.originalY = note.y;
        note.floatRange = Math.random() * 50 + 25;
        
        musicNotes.push(note);
    }
}

function createBackgroundVisualization() {
    const scene = this;
    
    // Create subtle equalizer bars in background
    const barCount = 20;
    const barWidth = scene.scale.width / barCount;
    
    for (let i = 0; i < barCount; i++) {
        const bar = scene.add.rectangle(
            i * barWidth + barWidth / 2,
            scene.scale.height - 50,
            barWidth * 0.8,
            Math.random() * 30 + 10,
            0x16213e,
            0.1
        );
        
        bar.originalHeight = bar.height;
        bar.animSpeed = Math.random() * 0.05 + 0.02;
        
        backgroundParticles.push(bar);
    }
}

function updateBackgroundAnimations(time, delta) {
    // Update floating particles
    backgroundParticles.forEach((particle, index) => {
        if (particle.speedX !== undefined) {
            // Moving particles
            particle.x += particle.speedX * delta / 1000;
            particle.y += particle.speedY * delta / 1000;
            particle.life -= delta;
            
            // Wrap around screen
            if (particle.x < -10) particle.x = this.scale.width + 10;
            if (particle.x > this.scale.width + 10) particle.x = -10;
            if (particle.y < -10) particle.y = this.scale.height + 10;
            if (particle.y > this.scale.height + 10) particle.y = -10;
            
            // Fade based on life
            particle.alpha = (particle.life / particle.maxLife) * 0.3;
            
            if (particle.life <= 0) {
                particle.life = particle.maxLife;
                particle.alpha = Math.random() * 0.3 + 0.1;
            }
        } else if (particle.originalHeight !== undefined) {
            // Equalizer bars
            const heightVariation = Math.sin(time * particle.animSpeed) * 20;
            particle.setSize(particle.width, particle.originalHeight + heightVariation);
        }
    });
    
    // Update floating music notes
    musicNotes.forEach(note => {
        note.y = note.originalY + Math.sin(time * note.floatSpeed / 1000) * note.floatRange;
        note.x += Math.cos(note.floatDirection) * 0.1;
        
        // Wrap around
        if (note.x < -50) note.x = this.scale.width + 50;
        if (note.x > this.scale.width + 50) note.x = -50;
    });
}

function handleKeyboardShortcuts(event) {
    // Only handle shortcuts if no modal is open and game is started
    if (gameState.gameStarted && !ui.currentModal) {
        switch(event.key.toLowerCase()) {
            case '1':
                event.preventDefault();
                ui.showActionModal('record');
                break;
            case '2':
                event.preventDefault();
                ui.showActionModal('promote');
                break;
            case '3':
                event.preventDefault();
                ui.showActionModal('perform');
                break;
            case '4':
                event.preventDefault();
                ui.showActionModal('rest');
                break;
            case ' ':
            case 'enter':
                event.preventDefault();
                if (ui.selectedActions.length > 0) {
                    ui.endWeek();
                }
                break;
            case 's':
                if (event.ctrlKey) {
                    event.preventDefault();
                    ui.saveGame();
                }
                break;
            case 'l':
                if (event.ctrlKey) {
                    event.preventDefault();
                    ui.loadGame();
                }
                break;
            case 'd':
                if (event.ctrlKey) {
                    event.preventDefault();
                    gameState.debugInfo();
                }
                break;
        }
    }
    
    // Escape always closes modals
    if (event.key === 'Escape') {
        ui.closeModal();
    }
}

function handleResize() {
    if (game && game.scale) {
        game.scale.resize(window.innerWidth, window.innerHeight);
    }
}

// Development helper functions
function devMode() {
    console.log('Development mode activated');
    
    // Add development panel
    const devPanel = document.createElement('div');
    devPanel.id = 'devPanel';
    devPanel.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 10px;
        border-radius: 5px;
        font-family: monospace;
        font-size: 12px;
        z-index: 1000;
        border: 1px solid #d4af37;
    `;
    
    devPanel.innerHTML = `
        <h4 style="color: #d4af37; margin: 0 0 10px 0;">Dev Panel</h4>
        <button onclick="gameState.debugInfo()">Debug Info</button><br>
        <button onclick="ui.saveGame()">Save Game</button><br>
        <button onclick="ui.loadGame()">Load Game</button><br>
        <button onclick="addMoney(10000)">Add $10K</button><br>
        <button onclick="addFans(1000)">Add 1K Fans</button><br>
        <button onclick="maxEnergy()">Max Energy</button><br>
        <button onclick="forceChart()">Force Chart</button>
    `;
    
    document.body.appendChild(devPanel);
    
    // Make dev functions global
    window.addMoney = (amount) => {
        if (gameState.player) {
            gameState.player.money += amount;
            ui.updateAllUI();
        }
    };
    
    window.addFans = (amount) => {
        if (gameState.player) {
            gameState.player.fanbase += amount;
            ui.updateAllUI();
        }
    };
    
    window.maxEnergy = () => {
        if (gameState.player) {
            gameState.player.energy = 100;
            ui.updateAllUI();
        }
    };
    
    window.forceChart = () => {
        if (gameState.player && gameState.player.songsRecorded.length > 0) {
            gameState.player.momentum += 50;
            gameState.charts.checkPlayerEligibility(gameState.player);
            ui.updateAllUI();
        }
    };
}

// Activate dev mode with Ctrl+Shift+D
document.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.shiftKey && event.key === 'D') {
        devMode();
    }
});

// Export for debugging
window.gameState = gameState;
window.game = game;
