// Artist class for solo artist path
class Artist {
    constructor(name, genre) {
        this.name = name;
        this.genre = genre;
        
        // Core stats (as per design document)
        this.talent = this.randomBetween(20, 40);
        this.image = this.randomBetween(10, 30);
        this.energy = 100;
        this.fanbase = this.randomBetween(100, 500);
        this.money = this.randomBetween(1000, 5000);
        
        // Additional tracking stats
        this.momentum = 0;
        this.chartPosition = null;
        this.totalSales = 0;
        this.totalStreams = 0;
        this.songsRecorded = [];
        this.awards = 0;
        this.reputation = 0;
        
        // Weekly action tracking
        this.actionsThisWeek = 0;
        this.maxActionsPerWeek = 2;
        this.selectedActions = [];
        
        // Genre bonuses
        this.applyGenreBonus(genre);
    }
    
    randomBetween(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    
    applyGenreBonus(genre) {
        // Genre-specific stat modifications
        switch(genre) {
            case 'pop':
                this.image += 5;
                this.money += 1000;
                break;
            case 'hiphop':
                this.talent += 3;
                this.image += 3;
                break;
            case 'rock':
                this.talent += 5;
                this.energy += 10;
                break;
            case 'country':
                this.fanbase += 100;
                this.reputation += 5;
                break;
            case 'rnb':
                this.talent += 4;
                this.image += 2;
                break;
            case 'electronic':
                this.talent += 2;
                this.money += 500;
                break;
        }
    }
    
    // Weekly actions
    canTakeAction() {
        return this.actionsThisWeek < this.maxActionsPerWeek && this.energy > 0;
    }
    
    takeAction(actionType, parameters = {}) {
        if (!this.canTakeAction()) {
            return { success: false, message: "No more actions this week or too tired!" };
        }
        
        let result = { success: true, message: "", effects: {} };
        
        switch(actionType) {
            case 'record':
                result = this.recordSong(parameters);
                break;
            case 'promote':
                result = this.promoteSelf(parameters);
                break;
            case 'perform':
                result = this.performLive(parameters);
                break;
            case 'rest':
                result = this.rest();
                break;
            default:
                result = { success: false, message: "Unknown action!" };
        }
        
        if (result.success) {
            this.actionsThisWeek++;
            this.selectedActions.push(actionType);
        }
        
        return result;
    }
    
    recordSong(params) {
        const studioType = params.studioType || 'home';
        const songTitle = params.songTitle || this.generateSongTitle();
        
        let cost, qualityBonus, energyCost;
        
        switch(studioType) {
            case 'home':
                cost = 100;
                qualityBonus = 0;
                energyCost = 10;
                break;
            case 'professional':
                cost = 1000;
                qualityBonus = 15;
                energyCost = 15;
                break;
            case 'premium':
                cost = 10000;
                qualityBonus = 30;
                energyCost = 20;
                break;
        }
        
        if (this.money < cost) {
            return { success: false, message: `Not enough money for ${studioType} studio ($${cost})` };
        }
        
        if (this.energy < energyCost) {
            return { success: false, message: `Not enough energy (need ${energyCost})` };
        }
        
        this.money -= cost;
        this.energy -= energyCost;
        
        // Calculate song quality
        const baseQuality = this.talent + qualityBonus + this.randomBetween(-5, 10);
        const song = {
            title: songTitle,
            quality: Math.max(0, Math.min(100, baseQuality)),
            commercialAppeal: this.calculateCommercialAppeal(),
            genre: this.genre,
            weekRecorded: gameState.currentWeek,
            sales: 0,
            streams: 0
        };
        
        this.songsRecorded.push(song);
        
        return {
            success: true,
            message: `Recorded "${songTitle}" (Quality: ${song.quality})`,
            effects: {
                money: -cost,
                energy: -energyCost,
                newSong: song
            }
        };
    }
    
    promoteSelf(params) {
        const budget = params.budget || 500;
        
        if (this.money < budget) {
            return { success: false, message: `Not enough money for promotion ($${budget})` };
        }
        
        this.money -= budget;
        this.energy -= 5;
        
        // Promotion effectiveness based on budget and image
        const effectiveness = (budget / 1000) + (this.image / 100);
        const fanGain = Math.floor(effectiveness * this.randomBetween(50, 200));
        const momentumGain = Math.floor(effectiveness * this.randomBetween(5, 15));
        
        this.fanbase += fanGain;
        this.momentum += momentumGain;
        this.image += Math.floor(effectiveness * 2);
        
        return {
            success: true,
            message: `Promotion campaign gained ${fanGain} fans and increased momentum!`,
            effects: {
                money: -budget,
                energy: -5,
                fanbase: fanGain,
                momentum: momentumGain,
                image: Math.floor(effectiveness * 2)
            }
        };
    }
    
    performLive(params) {
        const venueSize = params.venueSize || 'small';
        
        let basePay, energyCost, fanGain;
        
        switch(venueSize) {
            case 'small':
                basePay = 200;
                energyCost = 15;
                fanGain = this.randomBetween(10, 50);
                break;
            case 'medium':
                basePay = 1000;
                energyCost = 25;
                fanGain = this.randomBetween(50, 150);
                break;
            case 'large':
                basePay = 5000;
                energyCost = 35;
                fanGain = this.randomBetween(100, 300);
                break;
        }
        
        if (this.energy < energyCost) {
            return { success: false, message: `Not enough energy (need ${energyCost})` };
        }
        
        // Performance quality affects pay and fan gain
        const performanceQuality = (this.talent + this.energy) / 2 + this.randomBetween(-10, 10);
        const qualityMultiplier = Math.max(0.5, performanceQuality / 100);
        
        const finalPay = Math.floor(basePay * qualityMultiplier);
        const finalFanGain = Math.floor(fanGain * qualityMultiplier);
        
        this.money += finalPay;
        this.fanbase += finalFanGain;
        this.energy -= energyCost;
        this.momentum += this.randomBetween(1, 5);
        
        return {
            success: true,
            message: `Great show! Earned $${finalPay} and gained ${finalFanGain} fans!`,
            effects: {
                money: finalPay,
                fanbase: finalFanGain,
                energy: -energyCost,
                momentum: this.randomBetween(1, 5)
            }
        };
    }
    
    rest() {
        const energyGain = this.randomBetween(30, 50);
        this.energy = Math.min(100, this.energy + energyGain);
        
        // Small chance of inspiration during rest
        const inspiration = Math.random() < 0.3;
        let bonusEffect = {};
        let message = `Rested and recovered ${energyGain} energy.`;
        
        if (inspiration) {
            this.talent += 1;
            bonusEffect.talent = 1;
            message += " You feel inspired and more talented!";
        }
        
        return {
            success: true,
            message: message,
            effects: {
                energy: energyGain,
                ...bonusEffect
            }
        };
    }
    
    // Week end processing
    endWeek() {
        // Reset weekly actions
        this.actionsThisWeek = 0;
        this.selectedActions = [];
        
        // Natural energy recovery
        this.energy = Math.min(100, this.energy + 10);
        
        // Momentum decay
        this.momentum = Math.max(0, this.momentum - this.randomBetween(1, 3));
        
        // Process any songs on the charts
        this.processChartPerformance();
        
        // Living expenses
        const expenses = Math.max(100, this.fanbase / 10);
        this.money = Math.max(0, this.money - expenses);
        
        return {
            expenses: expenses,
            momentumDecay: true
        };
    }
    
    processChartPerformance() {
        // This will be handled by the charts system
        // but we can process royalties here
        this.songsRecorded.forEach(song => {
            if (song.chartPosition) {
                // Calculate weekly earnings from chart position
                const chartBonus = Math.max(0, 101 - song.chartPosition);
                const weeklyEarnings = Math.floor(chartBonus * this.fanbase * 0.01);
                this.money += weeklyEarnings;
                song.sales += Math.floor(weeklyEarnings / 1.29); // Rough sales calculation
            }
        });
    }
    
    // Helper methods
    calculateCommercialAppeal() {
        // Based on image and genre trends
        const baseAppeal = this.image;
        const genreBonus = this.getGenrePopularity();
        return Math.max(0, Math.min(100, baseAppeal + genreBonus + this.randomBetween(-10, 10)));
    }
    
    getGenrePopularity() {
        // Simplified genre popularity - could be expanded with market simulation
        const genreValues = {
            'pop': 20,
            'hiphop': 18,
            'rock': 12,
            'country': 15,
            'rnb': 14,
            'electronic': 16
        };
        return genreValues[this.genre] || 10;
    }
    
    generateSongTitle() {
        const templates = [
            "Untitled Song",
            "New Track",
            "Song #" + (this.songsRecorded.length + 1),
            "Demo " + (this.songsRecorded.length + 1)
        ];
        
        // Genre-specific titles could be added here
        return templates[Math.floor(Math.random() * templates.length)];
    }
    
    getBestSong() {
        if (this.songsRecorded.length === 0) return null;
        
        return this.songsRecorded.reduce((best, current) => 
            current.quality > best.quality ? current : best
        );
    }
    
    getTotalWorthiness() {
        // Combined metric for chart eligibility
        const song = this.getBestSong();
        if (!song) return 0;
        
        return song.quality + this.momentum + (this.fanbase / 100) + song.commercialAppeal;
    }
    
    // Save/load methods
    toJSON() {
        return {
            name: this.name,
            genre: this.genre,
            talent: this.talent,
            image: this.image,
            energy: this.energy,
            fanbase: this.fanbase,
            money: this.money,
            momentum: this.momentum,
            chartPosition: this.chartPosition,
            totalSales: this.totalSales,
            totalStreams: this.totalStreams,
            songsRecorded: this.songsRecorded,
            awards: this.awards,
            reputation: this.reputation,
            actionsThisWeek: this.actionsThisWeek,
            selectedActions: this.selectedActions
        };
    }
    
    static fromJSON(data) {
        const artist = new Artist(data.name, data.genre);
        Object.assign(artist, data);
        return artist;
    }
}
