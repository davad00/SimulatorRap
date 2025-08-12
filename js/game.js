// Main Game State Management
class GameState {
    constructor() {
        this.currentWeek = 1;
        this.gameMode = null; // 'solo' or 'label'
        this.player = null; // Artist or Label instance
        this.charts = null;
        this.randomEvents = [];
        this.gameStarted = false;
    }
    
    initialize(mode, playerData) {
        this.gameMode = mode;
        this.currentWeek = 1;
        this.gameStarted = true;
        
        if (mode === 'solo') {
            this.player = new Artist(playerData.name, playerData.genre);
            console.log('Created solo artist:', this.player);
        } else if (mode === 'label') {
            // Future implementation for record label mode
            console.log('Label mode not yet implemented');
            return false;
        }
        
        // Initialize charts system
        this.charts = new ChartsSystem();
        console.log('Charts system initialized');
        
        return true;
    }
    
    endWeek() {
        if (!this.gameStarted || !this.player) {
            console.error('Cannot end week - game not started or no player');
            return {};
        }
        
        console.log(`Ending week ${this.currentWeek}`);
        
        const results = {
            expenses: 0,
            chartChanges: null,
            randomEvents: [],
            weekNumber: this.currentWeek
        };
        
        // 1. Process player end-of-week effects
        const playerResults = this.player.endWeek();
        results.expenses = playerResults.expenses;
        
        // 2. Update charts
        const previousPosition = this.player.chartPosition;
        this.charts.updateCharts(this.player);
        const newPosition = this.player.chartPosition;
        
        // Generate chart change message
        if (newPosition && !previousPosition) {
            results.chartChanges = `🎉 Your song entered the Billboard Hot 100 at #${newPosition}!`;
        } else if (newPosition && previousPosition) {
            const movement = previousPosition - newPosition;
            if (movement > 0) {
                results.chartChanges = `📈 Your song moved up ${movement} positions to #${newPosition}!`;
            } else if (movement < 0) {
                results.chartChanges = `📉 Your song moved down ${Math.abs(movement)} positions to #${newPosition}.`;
            } else {
                results.chartChanges = `➡️ Your song held steady at #${newPosition}.`;
            }
        } else if (!newPosition && previousPosition) {
            results.chartChanges = `📉 Your song dropped off the charts.`;
        }
        
        // 3. Process random events
        results.randomEvents = this.processRandomEvents();
        
        // 4. Advance week
        this.currentWeek++;
        
        console.log('Week ended, results:', results);
        return results;
    }
    
    processRandomEvents() {
        const events = [];
        
        // 10% chance of a random event each week
        if (Math.random() < 0.1) {
            const event = this.generateRandomEvent();
            if (event) {
                this.applyRandomEvent(event);
                events.push(event);
            }
        }
        
        return events;
    }
    
    generateRandomEvent() {
        const eventTypes = [
            {
                type: 'result-positive',
                title: 'Social Media Boost',
                description: 'Your post went viral! Gained fans and momentum.',
                effects: { fanbase: 200, momentum: 10 },
                weight: 30
            },
            {
                type: 'result-positive',
                title: 'Celebrity Endorsement',
                description: 'A famous artist mentioned you in an interview!',
                effects: { fanbase: 500, image: 5, momentum: 15 },
                weight: 10
            },
            {
                type: 'result-positive',
                title: 'Radio Play',
                description: 'A local radio station picked up your song!',
                effects: { fanbase: 300, momentum: 12 },
                weight: 20
            },
            {
                type: 'result-negative',
                title: 'Equipment Problems',
                description: 'Your equipment broke down. Repair costs incurred.',
                effects: { money: -500 },
                weight: 15
            },
            {
                type: 'result-negative',
                title: 'Bad Review',
                description: 'A harsh review affected your image.',
                effects: { image: -3, momentum: -5 },
                weight: 20
            },
            {
                type: 'result-neutral',
                title: 'Industry Contact',
                description: 'You met someone in the industry. Future opportunities may arise.',
                effects: { reputation: 2 },
                weight: 15
            }
        ];
        
        // Weighted random selection
        const totalWeight = eventTypes.reduce((sum, event) => sum + event.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const event of eventTypes) {
            random -= event.weight;
            if (random <= 0) {
                return event;
            }
        }
        
        return eventTypes[0]; // Fallback
    }
    
    applyRandomEvent(event) {
        if (!event.effects || !this.player) return;
        
        Object.keys(event.effects).forEach(stat => {
            const value = event.effects[stat];
            
            switch(stat) {
                case 'money':
                    this.player.money = Math.max(0, this.player.money + value);
                    break;
                case 'fanbase':
                    this.player.fanbase = Math.max(0, this.player.fanbase + value);
                    break;
                case 'momentum':
                    this.player.momentum = Math.max(0, this.player.momentum + value);
                    break;
                case 'image':
                    this.player.image = Math.max(0, this.player.image + value);
                    break;
                case 'talent':
                    this.player.talent = Math.max(0, this.player.talent + value);
                    break;
                case 'energy':
                    this.player.energy = Math.max(0, Math.min(100, this.player.energy + value));
                    break;
                case 'reputation':
                    this.player.reputation = Math.max(0, this.player.reputation + value);
                    break;
            }
        });
        
        console.log('Applied random event:', event.title, event.effects);
    }
    
    // Achievement system (basic implementation)
    checkAchievements() {
        const achievements = [];
        
        if (!this.player) return achievements;
        
        // First song achievement
        if (this.player.songsRecorded.length === 1 && !this.hasAchievement('first_song')) {
            achievements.push({
                id: 'first_song',
                title: 'First Song',
                description: 'Recorded your first song!'
            });
        }
        
        // Chart debut
        if (this.player.chartPosition && !this.hasAchievement('chart_debut')) {
            achievements.push({
                id: 'chart_debut',
                title: 'Chart Debut',
                description: 'Entered the Billboard Hot 100!'
            });
        }
        
        // Top 10 hit
        if (this.player.chartPosition && this.player.chartPosition <= 10 && !this.hasAchievement('top_10')) {
            achievements.push({
                id: 'top_10',
                title: 'Top 10 Hit',
                description: 'Reached the top 10 of the Billboard Hot 100!'
            });
        }
        
        // #1 hit
        if (this.player.chartPosition === 1 && !this.hasAchievement('number_one')) {
            achievements.push({
                id: 'number_one',
                title: 'Number One',
                description: 'Reached #1 on the Billboard Hot 100!'
            });
        }
        
        return achievements;
    }
    
    hasAchievement(achievementId) {
        // Simple check - in a full implementation, this would check a persistent list
        return false;
    }
    
    // Game statistics
    getGameStats() {
        if (!this.player) return null;
        
        const stats = {
            weeksPlayed: this.currentWeek - 1,
            totalSongs: this.player.songsRecorded.length,
            highestChart: this.player.chartPosition ? this.player.chartPosition : 'None',
            totalFans: this.player.fanbase,
            totalMoney: this.player.money,
            currentTalent: this.player.talent,
            currentImage: this.player.image
        };
        
        // Calculate best song
        const bestSong = this.player.getBestSong();
        if (bestSong) {
            stats.bestSongTitle = bestSong.title;
            stats.bestSongQuality = bestSong.quality;
        }
        
        return stats;
    }
    
    // Save game state
    toJSON() {
        const saveData = {
            currentWeek: this.currentWeek,
            gameMode: this.gameMode,
            gameStarted: this.gameStarted
        };
        
        if (this.player) {
            saveData.player = this.player.toJSON();
        }
        
        if (this.charts) {
            saveData.charts = this.charts.toJSON();
        }
        
        return saveData;
    }
    
    // Load game state
    fromJSON(data) {
        this.currentWeek = data.currentWeek || 1;
        this.gameMode = data.gameMode;
        this.gameStarted = data.gameStarted || false;
        
        if (data.player) {
            this.player = Artist.fromJSON(data.player);
        }
        
        if (data.charts) {
            this.charts = ChartsSystem.fromJSON(data.charts);
        } else {
            this.charts = new ChartsSystem();
        }
        
        console.log('Game state loaded:', this);
    }
    
    // Reset game
    reset() {
        this.currentWeek = 1;
        this.gameMode = null;
        this.player = null;
        this.charts = null;
        this.randomEvents = [];
        this.gameStarted = false;
        
        console.log('Game state reset');
    }
    
    // Debug methods
    debugInfo() {
        console.log('=== GAME DEBUG INFO ===');
        console.log('Week:', this.currentWeek);
        console.log('Game Mode:', this.gameMode);
        console.log('Game Started:', this.gameStarted);
        
        if (this.player) {
            console.log('Player:', {
                name: this.player.name,
                genre: this.player.genre,
                talent: this.player.talent,
                image: this.player.image,
                energy: this.player.energy,
                fanbase: this.player.fanbase,
                money: this.player.money,
                momentum: this.player.momentum,
                chartPosition: this.player.chartPosition,
                songsRecorded: this.player.songsRecorded.length
            });
        }
        
        if (this.charts) {
            const playerEntry = this.charts.hot100.find(entry => entry.isPlayerSong);
            console.log('Player Chart Entry:', playerEntry);
            console.log('Top 10 Charts:', this.charts.getTop20().slice(0, 10));
        }
        
        console.log('=== END DEBUG INFO ===');
    }
}

// Global game state instance
const gameState = new GameState();
