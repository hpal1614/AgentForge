export interface GameTemplate {
  id: string;
  name: string;
  type: string;
  mechanics: string[];
  defaultAssets: any;
  phaserConfig: any;
}

export const GAME_TEMPLATES: Record<string, GameTemplate> = {
  pipeFlow: {
    id: "pipe-flow",
    name: "Pipe Flow Puzzle",
    type: "puzzle",
    mechanics: ["tap to rotate", "connect pipes", "water flow"],
    defaultAssets: {
      pipes: ["straight", "curved", "t-junction"],
      particles: "water",
      sounds: ["connect", "flow", "success"]
    },
    phaserConfig: {
      type: 'AUTO',
      width: 375,
      height: 667,
      backgroundColor: '#1e293b',
      physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 } }
      }
    }
  },
  
  colorRush: {
    id: "color-rush",
    name: "Color Rush Runner",
    type: "endless-runner",
    mechanics: ["swipe to change lane", "match colors", "avoid obstacles"],
    defaultAssets: {
      player: "color-changing-ball",
      obstacles: ["red-barrier", "blue-barrier", "green-barrier"],
      particles: "color-burst"
    },
    phaserConfig: {
      type: 'AUTO',
      width: 375,
      height: 667,
      backgroundColor: '#0f172a',
      physics: {
        default: 'arcade',
        arcade: { gravity: { y: 800 } }
      }
    }
  },

  stackMaster: {
    id: "stack-master",
    name: "Perfect Stack Master",
    type: "timing",
    mechanics: ["tap to drop", "perfect timing", "stack building"],
    defaultAssets: {
      blocks: "colored-cubes",
      effects: ["perfect", "good", "miss"],
      sounds: ["drop", "perfect", "fail"]
    },
    phaserConfig: {
      type: 'AUTO',
      width: 375,
      height: 667,
      backgroundColor: '#2d3748',
      physics: {
        default: 'matter',
        matter: { gravity: { y: 1 } }
      }
    }
  }
};

export function generateGameCode(template: GameTemplate, gameIdea: string): string {
  const baseCode = `
class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }
  
  preload() {
    // Load assets based on template: ${template.name}
    this.load.image('bg', 'data:image/svg+xml;base64,' + btoa(\`
      <svg width="375" height="667" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:#1e293b"/>
            <stop offset="100%" style="stop-color:#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="375" height="667" fill="url(#bg)"/>
      </svg>
    \`));
  }
  
  create() {
    this.add.image(187.5, 333.5, 'bg');
    
    // Game-specific mechanics for: ${gameIdea}
    ${generateMechanicsCode(template)}
    
    // Add touch/click handlers
    this.input.on('pointerdown', this.handleInput, this);
  }
  
  handleInput(pointer) {
    // Handle user input based on template mechanics
    ${generateInputCode(template)}
  }
  
  update() {
    // Game loop updates
    ${generateUpdateCode(template)}
  }
}

const config = {
  ...${JSON.stringify(template.phaserConfig, null, 2)},
  scene: GameScene
};

const game = new Phaser.Game(config);
`;

  return baseCode;
}

function generateMechanicsCode(template: GameTemplate): string {
  switch (template.type) {
    case 'puzzle':
      return `
        // Create pipe grid
        this.pipes = [];
        for (let x = 0; x < 5; x++) {
          for (let y = 0; y < 7; y++) {
            const pipe = this.add.rectangle(75 + x * 60, 100 + y * 80, 50, 50, 0x3b82f6);
            pipe.setInteractive();
            pipe.on('pointerdown', () => this.rotatePipe(pipe));
            this.pipes.push(pipe);
          }
        }
      `;
    case 'endless-runner':
      return `
        // Create player
        this.player = this.add.circle(187.5, 500, 20, 0x10b981);
        this.physics.add.existing(this.player);
        
        // Spawn obstacles
        this.time.addEvent({
          delay: 1000,
          callback: this.spawnObstacle,
          callbackScope: this,
          loop: true
        });
      `;
    case 'timing':
      return `
        // Create moving block
        this.movingBlock = this.add.rectangle(187.5, 100, 60, 40, 0x8b5cf6);
        this.physics.add.existing(this.movingBlock);
        this.movingBlock.body.setVelocityX(100);
        
        // Stack base
        this.stack = [];
        const base = this.add.rectangle(187.5, 600, 80, 40, 0x374151);
        this.stack.push(base);
      `;
    default:
      return '// Basic game setup';
  }
}

function generateInputCode(template: GameTemplate): string {
  switch (template.type) {
    case 'puzzle':
      return '// Pipe rotation handled in create()';
    case 'endless-runner':
      return `
        // Change player lane based on touch position
        if (pointer.x < 125) this.changePlayerLane(-1);
        else if (pointer.x > 250) this.changePlayerLane(1);
      `;
    case 'timing':
      return `
        // Drop the moving block
        this.dropBlock();
      `;
    default:
      return '// Handle input';
  }
}

function generateUpdateCode(template: GameTemplate): string {
  switch (template.type) {
    case 'puzzle':
      return '// Check if water flow is complete';
    case 'endless-runner':
      return `
        // Move obstacles
        this.obstacles?.children.entries.forEach(obstacle => {
          obstacle.y += 5;
          if (obstacle.y > 700) obstacle.destroy();
        });
      `;
    case 'timing':
      return `
        // Bounce moving block at edges
        if (this.movingBlock.x <= 30 || this.movingBlock.x >= 345) {
          this.movingBlock.body.setVelocityX(-this.movingBlock.body.velocity.x);
        }
      `;
    default:
      return '// Update game state';
  }
}
