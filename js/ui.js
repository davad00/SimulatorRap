// UI Management System
class UIManager {
    constructor() {
        this.selectedActions = [];
        this.maxActions = 2;
        this.currentModal = null;
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        // Start menu events
        document.getElementById('soloArtistBtn').addEventListener('click', () => this.showArtistSetup());
        document.getElementById('startGameBtn').addEventListener('click', () => this.startGame());
        
        // Action button events
        document.getElementById('recordBtn').addEventListener('click', () => this.showActionModal('record'));
        document.getElementById('promoteBtn').addEventListener('click', () => this.showActionModal('promote'));
        document.getElementById('performBtn').addEventListener('click', () => this.showActionModal('perform'));
        document.getElementById('restBtn').addEventListener('click', () => this.showActionModal('rest'));
        
        // Week progression
        document.getElementById('endWeekBtn').addEventListener('click', () => this.endWeek());
        
        // Modal events
        document.getElementById('confirmAction').addEventListener('click', () => this.confirmAction());
        document.getElementById('cancelAction').addEventListener('click', () => this.closeModal());
        document.getElementById('continueBtn').addEventListener('click', () => this.continueFromResults());
        
        // Close button for modals
        document.querySelectorAll('.close').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });
        
        // Click outside modal to close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        });
    }
    
    showArtistSetup() {
        document.getElementById('startOptions').classList.add('hidden');
        document.getElementById('artistSetup').classList.remove('hidden');
    }
    
    startGame() {
        const artistName = document.getElementById('artistNameInput').value.trim();
        const genre = document.getElementById('genreSelect').value;
        
        if (!artistName) {
            alert('Please enter an artist name');
            return;
        }
        
        // Initialize game state
        gameState.initialize('solo', { name: artistName, genre: genre });
        
        // Hide start menu
        document.getElementById('startMenu').classList.add('hidden');
        
        // Update UI with initial data
        this.updateAllUI();
        
        console.log('Game started with artist:', artistName, 'genre:', genre);
    }
    
    updateAllUI() {
        if (!gameState.player) return;
        
        const player = gameState.player;
        
        // Update top bar
        document.getElementById('weekCounter').textContent = `Week ${gameState.currentWeek}`;
        document.getElementById('money').textContent = `$${player.money.toLocaleString()}`;
        document.getElementById('fanbase').textContent = `${player.fanbase.toLocaleString()} fans`;
        document.getElementById('energy').textContent = `${player.energy} energy`;
        
        // Update artist info
        document.getElementById('artistName').textContent = player.name;
        document.getElementById('talentStat').textContent = player.talent;
        document.getElementById('imageStat').textContent = player.image;
        
        // Update chart position
        const position = player.chartPosition;
        document.getElementById('chartPosition').textContent = position ? `#${position}` : 'Uncharted';
        
        // Update action buttons
        this.updateActionButtons();
        
        // Update charts
        this.updateChartsDisplay();
    }
    
    updateActionButtons() {
        const player = gameState.player;
        const actionButtons = ['recordBtn', 'promoteBtn', 'performBtn', 'restBtn'];
        
        actionButtons.forEach(btnId => {
            const btn = document.getElementById(btnId);
            
            // Reset classes
            btn.classList.remove('selected', 'disabled');
            
            // Check if action is selected
            const actionType = btnId.replace('Btn', '');
            if (this.selectedActions.includes(actionType)) {
                btn.classList.add('selected');
            }
            
            // Disable if no more actions or no energy
            if (!player.canTakeAction()) {
                btn.classList.add('disabled');
            }
        });
        
        // Update end week button
        const endWeekBtn = document.getElementById('endWeekBtn');
        endWeekBtn.disabled = this.selectedActions.length === 0;
        
        // Update action count display
        const actionCount = document.querySelector('#actionsPanel h3');
        actionCount.textContent = `Weekly Actions (Choose 2) - Selected: ${this.selectedActions.length}/2`;
    }
    
    updateChartsDisplay() {
        const chartsList = document.getElementById('chartsList');
        const top20 = gameState.charts.getTop20();
        
        chartsList.innerHTML = '';
        
        if (top20.length === 0) {
            chartsList.innerHTML = '<div class="chart-entry">Chart positions loading...</div>';
            return;
        }
        
        top20.forEach(entry => {
            const div = document.createElement('div');
            div.className = `chart-entry ${entry.isPlayerSong ? 'player-song' : ''}`;
            
            const movement = gameState.charts.getMovementIcon(entry);
            
            div.innerHTML = `
                <span class="chart-position">${entry.position}</span>
                <div class="chart-song">
                    <div>${entry.song}</div>
                    <div class="chart-artist">${entry.artist}</div>
                </div>
                <span class="chart-movement">${movement}</span>
            `;
            
            chartsList.appendChild(div);
        });
    }
    
    showActionModal(actionType) {
        if (!gameState.player.canTakeAction()) {
            alert('No more actions this week or too tired!');
            return;
        }
        
        this.currentModal = actionType;
        const modal = document.getElementById('actionModal');
        const title = document.getElementById('modalTitle');
        const body = document.getElementById('modalBody');
        
        // Set title
        title.textContent = this.getActionTitle(actionType);
        
        // Set body content based on action
        body.innerHTML = this.getActionModalContent(actionType);
        
        // Show modal
        modal.classList.remove('hidden');
    }
    
    getActionTitle(actionType) {
        const titles = {
            record: 'Record a Song',
            promote: 'Promote Yourself',
            perform: 'Live Performance',
            rest: 'Rest and Recover'
        };
        return titles[actionType] || 'Action';
    }
    
    getActionModalContent(actionType) {
        const player = gameState.player;
        
        switch(actionType) {
            case 'record':
                return `
                    <p>Choose your recording studio:</p>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="studioType" value="home" checked>
                            Home Studio - $100 (Basic quality)
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="studioType" value="professional" ${player.money < 1000 ? 'disabled' : ''}>
                            Professional Studio - $1,000 (Good quality) ${player.money < 1000 ? '(Not enough money)' : ''}
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="studioType" value="premium" ${player.money < 10000 ? 'disabled' : ''}>
                            Premium Studio - $10,000 (Excellent quality) ${player.money < 10000 ? '(Not enough money)' : ''}
                        </label>
                    </div>
                    <div class="form-group">
                        <label for="songTitle">Song Title (optional):</label>
                        <input type="text" id="songTitle" placeholder="Leave blank for auto-generated">
                    </div>
                `;
                
            case 'promote':
                return `
                    <p>Set your promotion budget:</p>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="budget" value="500" checked>
                            Basic Campaign - $500
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="budget" value="2000" ${player.money < 2000 ? 'disabled' : ''}>
                            Extended Campaign - $2,000 ${player.money < 2000 ? '(Not enough money)' : ''}
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="budget" value="5000" ${player.money < 5000 ? 'disabled' : ''}>
                            Major Campaign - $5,000 ${player.money < 5000 ? '(Not enough money)' : ''}
                        </label>
                    </div>
                    <p><small>Higher budgets reach more people and build more momentum.</small></p>
                `;
                
            case 'perform':
                return `
                    <p>Choose your venue size:</p>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="venueSize" value="small" checked>
                            Small Venue - $200 base pay, low energy cost
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="venueSize" value="medium">
                            Medium Venue - $1,000 base pay, medium energy cost
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="radio" name="venueSize" value="large">
                            Large Venue - $5,000 base pay, high energy cost
                        </label>
                    </div>
                    <p><small>Performance quality affects actual pay and fan gain. Current talent: ${player.talent}</small></p>
                `;
                
            case 'rest':
                return `
                    <p>Take a break to recover energy and prevent burnout.</p>
                    <p><strong>Benefits:</strong></p>
                    <ul>
                        <li>Recover 30-50 energy</li>
                        <li>Small chance of talent inspiration</li>
                        <li>Prevent negative effects from overwork</li>
                    </ul>
                    <p><small>Current energy: ${player.energy}/100</small></p>
                `;
                
            default:
                return `<p>Unknown action type.</p>`;
        }
    }
    
    confirmAction() {
        if (!this.currentModal) return;
        
        const actionType = this.currentModal;
        const parameters = this.getActionParameters(actionType);
        
        // Perform the action
        const result = gameState.player.takeAction(actionType, parameters);
        
        if (result.success) {
            this.selectedActions.push(actionType);
            this.showActionResult(result);
            this.updateAllUI();
        } else {
            alert(result.message);
        }
        
        this.closeModal();
    }
    
    getActionParameters(actionType) {
        const params = {};
        
        switch(actionType) {
            case 'record':
                const studioType = document.querySelector('input[name="studioType"]:checked')?.value;
                const songTitle = document.getElementById('songTitle')?.value;
                if (studioType) params.studioType = studioType;
                if (songTitle) params.songTitle = songTitle;
                break;
                
            case 'promote':
                const budget = document.querySelector('input[name="budget"]:checked')?.value;
                if (budget) params.budget = parseInt(budget);
                break;
                
            case 'perform':
                const venueSize = document.querySelector('input[name="venueSize"]:checked')?.value;
                if (venueSize) params.venueSize = venueSize;
                break;
                
            case 'rest':
                // No parameters needed
                break;
        }
        
        return params;
    }
    
    showActionResult(result) {
        // Create a temporary notification
        const notification = document.createElement('div');
        notification.className = 'result-item result-positive';
        notification.textContent = result.message;
        notification.style.position = 'fixed';
        notification.style.top = '100px';
        notification.style.right = '20px';
        notification.style.zIndex = '1000';
        notification.style.maxWidth = '300px';
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }
    
    endWeek() {
        if (this.selectedActions.length === 0) {
            alert('You must select at least one action before ending the week!');
            return;
        }
        
        // Process end of week
        const weekResults = gameState.endWeek();
        this.showWeekResults(weekResults);
    }
    
    showWeekResults(results) {
        const modal = document.getElementById('resultsModal');
        const content = document.getElementById('resultsContent');
        
        let html = '<div class="result-item result-neutral">';
        html += `<h3>Week ${gameState.currentWeek - 1} Complete!</h3>`;
        html += '</div>';
        
        // Chart changes
        if (results.chartChanges) {
            html += '<div class="result-item result-positive">';
            html += '<h4>Chart Update</h4>';
            html += results.chartChanges;
            html += '</div>';
        }
        
        // Living expenses
        if (results.expenses) {
            html += '<div class="result-item result-negative">';
            html += `<h4>Living Expenses: -$${results.expenses}</h4>`;
            html += '</div>';
        }
        
        // Random events (if any)
        if (results.randomEvents && results.randomEvents.length > 0) {
            results.randomEvents.forEach(event => {
                html += `<div class="result-item ${event.type}">`;
                html += `<h4>${event.title}</h4>`;
                html += `<p>${event.description}</p>`;
                html += '</div>';
            });
        }
        
        // Current stats summary
        const player = gameState.player;
        html += '<div class="result-item result-neutral">';
        html += '<h4>Current Status</h4>';
        html += `<p>Money: $${player.money.toLocaleString()}</p>`;
        html += `<p>Fans: ${player.fanbase.toLocaleString()}</p>`;
        html += `<p>Chart Position: ${player.chartPosition ? '#' + player.chartPosition : 'Uncharted'}</p>`;
        html += '</div>';
        
        content.innerHTML = html;
        modal.classList.remove('hidden');
    }
    
    continueFromResults() {
        document.getElementById('resultsModal').classList.add('hidden');
        this.selectedActions = [];
        this.updateAllUI();
    }
    
    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            if (!modal.id.includes('start') && !modal.id.includes('results')) {
                modal.classList.add('hidden');
            }
        });
        this.currentModal = null;
    }
    
    // Save/Load UI state
    saveGame() {
        const saveData = gameState.toJSON();
        localStorage.setItem('musicSimulatorSave', JSON.stringify(saveData));
        alert('Game saved!');
    }
    
    loadGame() {
        const saveData = localStorage.getItem('musicSimulatorSave');
        if (saveData) {
            try {
                const data = JSON.parse(saveData);
                gameState.fromJSON(data);
                this.updateAllUI();
                alert('Game loaded!');
                
                // Hide start menu if game was loaded
                document.getElementById('startMenu').classList.add('hidden');
            } catch (error) {
                alert('Failed to load game save.');
                console.error('Load error:', error);
            }
        } else {
            alert('No save game found.');
        }
    }
}
