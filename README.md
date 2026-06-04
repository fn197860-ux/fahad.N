# Snake Game 🐍

A graphical snake game implementation using Java and CSS with a web-based interface.

## Features

- Smooth snake movement and controls
- Food collection and score tracking
- Collision detection with walls and self
- Increasing difficulty as the snake grows
- Clean graphical HTML5 canvas interface with CSS styling
- Responsive design

## Requirements

- Java 8+
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/fn197860-ux/fahad.N.git
cd fahad.N
```

2. Compile Java files:
```bash
javac src/*.java -d bin/
```

3. Run the Java server:
```bash
java -cp bin/ SnakeGameServer
```

4. Open your browser and navigate to:
```
http://localhost:8080
```

## How to Play

### Controls
- **Arrow Keys**: Move the snake
  - ↑ Up: Move up
  - ↓ Down: Move down
  - ← Left: Move left
  - → Right: Move right
- **Space**: Pause/Resume
- **R**: Restart the game
- **Q**: Quit the game

### Game Rules
- Eat the red food to grow and earn points
- Don't hit the walls or your own tail
- Each food eaten increases your score by 10 points
- The game speeds up as you progress

## Project Structure

```
fahad.N/
├── src/
│   ├── SnakeGameServer.java    # Main server file
│   └── GameState.java          # Game logic and state management
├── web/
│   ├── index.html              # Main HTML file
│   ├── style.css               # Styling
│   └── script.js               # Client-side game rendering
├── bin/                        # Compiled Java classes
├── README.md                   # This file
└── .gitignore                  # Git ignore file
```

## Technology Stack

- **Backend:** Java HTTP Server
- **Frontend:** HTML5 Canvas, CSS3, JavaScript
- **Communication:** HTTP REST API

## License

This project is open source and available under the MIT License.

## Author

Created by fn197860-ux