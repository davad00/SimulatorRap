# Music Industry Simulator

A realistic web-based music industry simulation game where you can build a career as a solo artist or manage a record label. Dominate the Billboard charts through strategic decisions, resource management, and talent development.

## Features

### Core Gameplay
- **Solo Artist Career Path**: Start from bedroom recording to chart-topping superstar
- **Weekly Action System**: Choose 2 actions per week (Record, Promote, Perform, Rest)
- **Billboard Hot 100 Simulation**: Compete against AI artists for chart positions
- **Realistic Music Industry Mechanics**: Talent, image, fanbase, momentum, and energy systems

### Game Mechanics
- **Dynamic Chart System**: Realistic Billboard-style charts with weekly updates
- **Resource Management**: Balance money, energy, and reputation
- **Random Events**: Industry surprises, viral moments, equipment failures, and more
- **Progression System**: From bedroom artist to established star with 4 career tiers
- **Save/Load System**: Persistent game progress with local storage

### Technical Features
- **Modern Web Technology**: HTML5 + JavaScript + Phaser.js
- **Responsive Design**: Works on desktop and mobile devices
- **No Server Required**: Fully client-side implementation
- **Beautiful UI**: Music industry themed interface with gold and dark blue aesthetics

## How to Play

### Getting Started
1. Open `index.html` in a modern web browser
2. Choose "Solo Artist" path (Record Label coming soon)
3. Enter your artist name and select a genre
4. Start building your music career!

### Weekly Actions
Choose 2 actions each week:

- **Record** 🎵: Create new songs in different studio types
  - Home Studio ($100) - Basic quality
  - Professional Studio ($1,000) - Good quality  
  - Premium Studio ($10,000) - Excellent quality

- **Promote** 📢: Marketing campaigns to build fanbase and momentum
  - Basic Campaign ($500)
  - Extended Campaign ($2,000)
  - Major Campaign ($5,000)

- **Perform** 🎤: Live shows for money and fan growth
  - Small Venue ($200 base pay)
  - Medium Venue ($1,000 base pay)
  - Large Venue ($5,000 base pay)

- **Rest** 😴: Recover energy and potentially gain inspiration

### Success Metrics
- **Billboard Chart Positions**: Reach the Hot 100 and climb to #1
- **Fanbase Growth**: Build a loyal following
- **Financial Success**: Manage money and generate revenue
- **Industry Reputation**: Build respect in the music business

### Stats System
- **Talent**: Musical ability (affects song quality)
- **Image**: Public perception and marketability
- **Energy**: Prevents burnout (100 max)
- **Fanbase**: Direct fan count (affects sales)
- **Momentum**: Current industry buzz (decays over time)

## Keyboard Shortcuts

When game is active:
- **1-4**: Quick action selection (Record, Promote, Perform, Rest)
- **Space/Enter**: End week (if actions selected)
- **Ctrl+S**: Save game
- **Ctrl+L**: Load game
- **Ctrl+D**: Show debug info
- **Escape**: Close modals

## Development Features

### Debug Mode
Press **Ctrl+Shift+D** to activate developer panel with:
- Debug information display
- Add money/fans cheats
- Force chart entry
- Save/load controls

### Console Commands
Access via browser developer tools:
- `gameState.debugInfo()` - Show detailed game state
- `gameState.player` - Access player object
- `gameState.charts` - Access charts system

## File Structure

```
SimulatorRap/
├── index.html          # Main game page
├── styles/
│   └── main.css       # Game styling
├── js/
│   ├── main.js        # Entry point and Phaser setup
│   ├── game.js        # Core game state management
│   ├── artist.js      # Solo artist class and mechanics
│   ├── charts.js      # Billboard charts simulation
│   └── ui.js          # User interface management
└── README.md          # This file
```

## Game Design Philosophy

This simulation aims for **realistic music industry mechanics** while remaining **accessible and fun**. Key design principles:

1. **Strategic Depth**: Multiple viable paths to success
2. **Risk vs Reward**: Higher investments have higher potential returns
3. **Market Simulation**: AI competitors and dynamic industry trends
4. **Progressive Difficulty**: Early wins transition to strategic challenges
5. **Replayability**: Random elements and different starting conditions

## Future Features (Planned)

### Phase 2
- Record Label management path
- More detailed AI competition
- Expanded random event system
- Genre-specific market trends

### Phase 3
- Achievement system
- Awards and recognition
- International markets
- Collaboration system

### Phase 4
- Multiple time periods (80s, 90s, 2000s, etc.)
- Different music regions
- Extended endgame content
- Multiplayer competitions

## Browser Compatibility

- **Chrome**: Full support
- **Firefox**: Full support  
- **Safari**: Full support
- **Edge**: Full support
- **Mobile**: Responsive design, touch-friendly

## Performance

- **Target**: 60fps on modern browsers
- **Memory**: <100MB RAM usage
- **Assets**: <50MB total size
- **Loading**: Near-instant start (no large assets)

## Credits

- **Game Design**: Based on comprehensive music industry simulation document
- **Technology**: Phaser.js game framework
- **Art Style**: Music industry gold/dark theme
- **Sound**: Web Audio API integration ready

## License

This project is open source. Feel free to modify and expand upon it!

---

**Start your journey from bedroom recordings to Billboard #1 hits! 🎵🏆**
