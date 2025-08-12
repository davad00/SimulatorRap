// Billboard-style charts system
class ChartsSystem {
    constructor() {
        this.hot100 = [];
        this.competitorArtists = [];
        this.initializeCharts();
        this.generateCompetitors();
    }
    
    initializeCharts() {
        // Initialize with 100 chart positions
        for (let i = 1; i <= 100; i++) {
            this.hot100.push({
                position: i,
                song: null,
                artist: null,
                weeksOnChart: 0,
                lastWeekPosition: null,
                peakPosition: null,
                isPlayerSong: false
            });
        }
    }
    
    generateCompetitors() {
        // Generate AI competitor artists
        const competitorNames = [
            "Luna Storm", "DJ Neon", "The Midnight Kings", "Scarlett Rose",
            "Thunder Bay", "Crystal Echo", "Urban Legend", "Nova Shine",
            "The Electric Souls", "Phoenix Rising", "Cosmic Drift", "Velvet Storm",
            "Neon Dreams", "The Sound Wave", "Digital Rain", "Starlight Express",
            "Echo Chamber", "The New Wave", "Sonic Boom", "Midnight Express"
        ];
        
        const genres = ['pop', 'hiphop', 'rock', 'country', 'rnb', 'electronic'];
        
        for (let i = 0; i < 20; i++) {
            const artist = {
                name: competitorNames[i],
                genre: genres[Math.floor(Math.random() * genres.length)],
                talent: this.randomBetween(15, 50),
                popularity: this.randomBetween(1000, 50000),
                momentum: this.randomBetween(0, 30),
                songs: []
            };
            
            // Give each competitor some songs
            for (let j = 0; j < this.randomBetween(1, 4); j++) {
                artist.songs.push({
                    title: this.generateCompetitorSongTitle(artist.genre),
                    quality: this.randomBetween(20, 80),
                    weeksOld: this.randomBetween(0, 10),
                    chartPosition: null
                });
            }
            
            this.competitorArtists.push(artist);
        }
        
        // Populate initial chart with competitor songs
        this.populateInitialChart();
    }
    
    populateInitialChart() {
        let chartPosition = 1;
        
        // Fill chart with competitor songs (leave some spots open)
        for (const artist of this.competitorArtists) {
            if (chartPosition > 80) break; // Leave top 20 spots more dynamic
            
            const song = artist.songs[Math.floor(Math.random() * artist.songs.length)];
            if (Math.random() < 0.3) { // 30% chance each artist has a charting song
                this.hot100[chartPosition - 1] = {
                    position: chartPosition,
                    song: song.title,
                    artist: artist.name,
                    weeksOnChart: this.randomBetween(1, 15),
                    lastWeekPosition: chartPosition + this.randomBetween(-5, 5),
                    peakPosition: Math.max(1, chartPosition - this.randomBetween(0, 10)),
                    isPlayerSong: false,
                    quality: song.quality,
                    momentum: artist.momentum
                };
                song.chartPosition = chartPosition;
                chartPosition++;
            }
        }
    }
    
    // Main chart update function called each week
    updateCharts(playerArtist) {
        console.log("Updating charts for week", gameState.currentWeek);
        
        // 1. Age all songs and remove old ones
        this.ageChartSongs();
        
        // 2. Add new competitor songs
        this.addNewCompetitorSongs();
        
        // 3. Check if player has eligible songs
        this.checkPlayerEligibility(playerArtist);
        
        // 4. Calculate new positions based on various factors
        this.calculateNewPositions();
        
        // 5. Sort and finalize chart
        this.finalizeChart();
        
        // 6. Update chart history
        this.updateChartHistory();
        
        console.log("Chart update complete");
    }
    
    ageChartSongs() {
        this.hot100.forEach(entry => {
            if (entry.song) {
                entry.weeksOnChart++;
                
                // Remove songs that have been on chart too long (natural decline)
                if (entry.weeksOnChart > 20 || Math.random() < 0.05) {
                    if (!entry.isPlayerSong || entry.weeksOnChart > 30) {
                        this.removeFromChart(entry.position);
                    }
                }
            }
        });
    }
    
    addNewCompetitorSongs() {
        // Each week, some competitors might release new songs
        this.competitorArtists.forEach(artist => {
            if (Math.random() < 0.1) { // 10% chance per week
                const newSong = {
                    title: this.generateCompetitorSongTitle(artist.genre),
                    quality: artist.talent + this.randomBetween(-10, 20),
                    weeksOld: 0,
                    chartPosition: null
                };
                artist.songs.push(newSong);
                
                // Try to chart the new song
                if (this.shouldChart(artist, newSong)) {
                    this.addToChart(newSong.title, artist.name, false, newSong.quality);
                }
            }
        });
    }
    
    checkPlayerEligibility(playerArtist) {
        if (!playerArtist) return;
        
        const bestSong = playerArtist.getBestSong();
        if (!bestSong) return;
        
        // Check if player's best song should chart
        const worthiness = playerArtist.getTotalWorthiness();
        const chartThreshold = 50; // Minimum worthiness to chart
        
        console.log(`Player worthiness: ${worthiness}, threshold: ${chartThreshold}`);
        
        if (worthiness > chartThreshold) {
            // Check if already charting
            let alreadyCharting = false;
            this.hot100.forEach(entry => {
                if (entry.isPlayerSong && entry.song === bestSong.title) {
                    alreadyCharting = true;
                }
            });
            
            if (!alreadyCharting) {
                const initialPosition = Math.max(1, Math.min(100, 101 - Math.floor(worthiness / 2)));
                this.addToChart(bestSong.title, playerArtist.name, true, bestSong.quality, initialPosition);
                bestSong.chartPosition = initialPosition;
                playerArtist.chartPosition = initialPosition;
                console.log(`Player song "${bestSong.title}" entered chart at #${initialPosition}`);
            }
        }
    }
    
    calculateNewPositions() {
        const chartEntries = this.hot100.filter(entry => entry.song !== null);
        
        chartEntries.forEach(entry => {
            entry.lastWeekPosition = entry.position;
            
            // Calculate movement based on various factors
            let movementFactor = 0;
            
            // Quality and momentum affect chart movement
            if (entry.isPlayerSong) {
                // Player songs move based on player stats
                const player = gameState.player;
                movementFactor = (player.momentum / 10) + (player.fanbase / 1000);
            } else {
                // Competitor songs have more random movement
                movementFactor = this.randomBetween(-3, 3);
            }
            
            // Newer songs tend to move up, older songs tend to decline
            if (entry.weeksOnChart < 5) {
                movementFactor += 1;
            } else if (entry.weeksOnChart > 15) {
                movementFactor -= 2;
            }
            
            // Apply movement (negative = moving up in charts)
            const newPosition = entry.position - movementFactor;
            entry.newPosition = Math.max(1, Math.min(100, newPosition));
            
            // Update peak position
            if (!entry.peakPosition || entry.newPosition < entry.peakPosition) {
                entry.peakPosition = entry.newPosition;
            }
        });
    }
    
    finalizeChart() {
        // Sort by new positions and reassign
        const chartEntries = this.hot100.filter(entry => entry.song !== null);
        chartEntries.sort((a, b) => a.newPosition - b.newPosition);
        
        // Clear chart
        this.hot100.forEach(entry => {
            entry.position = 0;
            entry.song = null;
            entry.artist = null;
            entry.weeksOnChart = 0;
            entry.lastWeekPosition = null;
            entry.peakPosition = null;
            entry.isPlayerSong = false;
        });
        
        // Reassign positions
        chartEntries.forEach((entry, index) => {
            if (index < 100) {
                this.hot100[index] = {
                    ...entry,
                    position: index + 1
                };
                delete this.hot100[index].newPosition;
            }
        });
    }
    
    updateChartHistory() {
        // Update player's chart position
        if (gameState.player) {
            const playerEntry = this.hot100.find(entry => entry.isPlayerSong);
            gameState.player.chartPosition = playerEntry ? playerEntry.position : null;
            
            // Update song's chart position
            if (playerEntry) {
                const song = gameState.player.songsRecorded.find(s => s.title === playerEntry.song);
                if (song) {
                    song.chartPosition = playerEntry.position;
                }
            }
        }
    }
    
    // Helper methods
    shouldChart(artist, song) {
        const worthiness = artist.talent + song.quality + artist.momentum + (artist.popularity / 1000);
        return worthiness > this.randomBetween(30, 70);
    }
    
    addToChart(songTitle, artistName, isPlayer, quality, preferredPosition = null) {
        let position = preferredPosition;
        
        if (!position) {
            // Find an empty spot or replace a lower-performing song
            position = this.findBestAvailablePosition(quality);
        }
        
        if (position <= 100) {
            this.hot100[position - 1] = {
                position: position,
                song: songTitle,
                artist: artistName,
                weeksOnChart: 1,
                lastWeekPosition: null,
                peakPosition: position,
                isPlayerSong: isPlayer,
                quality: quality,
                momentum: 0
            };
        }
    }
    
    findBestAvailablePosition(quality) {
        // Start from bottom and work up
        for (let i = 99; i >= 0; i--) {
            if (!this.hot100[i].song) {
                return i + 1;
            }
            
            // Replace if new song is significantly better
            if (this.hot100[i].quality && quality > this.hot100[i].quality + 10) {
                return i + 1;
            }
        }
        
        return 100; // Worst case, replace #100
    }
    
    removeFromChart(position) {
        if (position >= 1 && position <= 100) {
            this.hot100[position - 1] = {
                position: position,
                song: null,
                artist: null,
                weeksOnChart: 0,
                lastWeekPosition: null,
                peakPosition: null,
                isPlayerSong: false
            };
        }
    }
    
    generateCompetitorSongTitle(genre) {
        const templates = {
            pop: ["Love Tonight", "Dancing Dreams", "Shine Bright", "Heart Beat", "Summer Nights"],
            hiphop: ["Street Kings", "Money Flow", "Real Talk", "City Lights", "Rising Up"],
            rock: ["Thunderstorm", "Break Free", "Wild Fire", "Stone Cold", "Rebel Heart"],
            country: ["Country Road", "Whiskey Night", "Small Town", "Freedom Song", "Sunset Drive"],
            rnb: ["Smooth Love", "Midnight Soul", "Sweet Dreams", "Rhythm Divine", "Velvet Touch"],
            electronic: ["Digital World", "Neon Lights", "Bass Drop", "Cyber Dream", "Electric Sky"]
        };
        
        const genreTemplates = templates[genre] || templates.pop;
        return genreTemplates[Math.floor(Math.random() * genreTemplates.length)] + " " + this.randomBetween(1, 999);
    }
    
    randomBetween(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    
    // Get chart data for UI display
    getTop20() {
        return this.hot100.slice(0, 20).filter(entry => entry.song !== null);
    }
    
    getPlayerPosition() {
        const playerEntry = this.hot100.find(entry => entry.isPlayerSong);
        return playerEntry ? playerEntry.position : null;
    }
    
    getMovementIcon(entry) {
        if (!entry.lastWeekPosition) return "🆕"; // New entry
        
        const movement = entry.lastWeekPosition - entry.position;
        if (movement > 0) return "⬆️"; // Moved up
        if (movement < 0) return "⬇️"; // Moved down
        return "➡️"; // No change
    }
    
    // Save/load methods
    toJSON() {
        return {
            hot100: this.hot100,
            competitorArtists: this.competitorArtists
        };
    }
    
    static fromJSON(data) {
        const charts = new ChartsSystem();
        charts.hot100 = data.hot100;
        charts.competitorArtists = data.competitorArtists;
        return charts;
    }
}
