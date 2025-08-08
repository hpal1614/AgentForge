// Global Phaser type declaration
declare global {
  interface Window {
    Phaser: any;
  }
}

export interface GameTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  mechanics: string[];
  difficulty: number;
}

export const GAME_TEMPLATES: GameTemplate[] = [
  {
    id: "pipe-flow",
    name: "Pipe Flow Puzzle",
    type: "puzzle",
    description: "Rotate pipes to connect water flow from source to destination",
    mechanics: ["tap to rotate", "connect pipes", "water flow simulation"],
    difficulty: 6
  },
  {
    id: "color-rush", 
    name: "Color Rush Runner",
    type: "endless-runner",
    description: "High-speed endless runner with color matching mechanics",
    mechanics: ["swipe controls", "color matching", "obstacle avoidance"],
    difficulty: 7
  },
  {
    id: "stack-master",
    name: "Perfect Stack Master", 
    type: "timing",
    description: "Precision timing game to build the perfect stack",
    mechanics: ["tap timing", "physics simulation", "precision stacking"],
    difficulty: 8
  }
];

export class GamePreviewEngine {
  private game: any = null;
  private container: HTMLElement | null = null;

  constructor() {}

  public initializePreview(container: HTMLElement, template: GameTemplate) {
    this.container = container;
    this.cleanup();

    if (typeof window === 'undefined' || !window.Phaser) {
      console.warn('Phaser not available');
      return;
    }

    const config = {
      type: window.Phaser.AUTO,
      width: 375,
      height: 600,
      parent: container,
      backgroundColor: '#0f172a',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0, x: 0 },
          debug: false
        }
      },
      scene: {
        preload: () => this.preload(template),
        create: () => this.create(template),
        update: () => this.update(template)
      },
      scale: {
        mode: window.Phaser.Scale.FIT,
        autoCenter: window.Phaser.Scale.CENTER_BOTH
      }
    };

    this.game = new window.Phaser.Game(config);
  }

  private preload(template: GameTemplate) {
    if (!this.game?.scene.scenes[0]) return;
    
    const scene = this.game.scene.scenes[0];
    
    // Create simple colored rectangles for game elements
    scene.add.graphics()
      .fillStyle(0x3b82f6)
      .fillRect(0, 0, 60, 60)
      .generateTexture('pipe', 60, 60);
      
    scene.add.graphics()
      .fillStyle(0x10b981)
      .fillCircle(30, 30, 25)
      .generateTexture('ball', 60, 60);
      
    scene.add.graphics()
      .fillStyle(0x8b5cf6)
      .fillRect(0, 0, 80, 40)
      .generateTexture('block', 80, 40);
  }

  private create(template: GameTemplate) {
    if (!this.game?.scene.scenes[0]) return;
    
    const scene = this.game.scene.scenes[0];
    
    // Add title
    scene.add.text(187.5, 50, template.name, {
      fontSize: '20px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    // Create demo based on template type
    switch (template.type) {
      case 'puzzle':
        this.createPuzzleDemo(scene);
        break;
      case 'endless-runner':
        this.createRunnerDemo(scene);
        break;
      case 'timing':
        this.createTimingDemo(scene);
        break;
    }

    // Add instructions
    scene.add.text(187.5, 550, 'Game preview building...', {
      fontSize: '14px',
      color: '#94a3b8',
      align: 'center'
    }).setOrigin(0.5);
  }

  private createPuzzleDemo(scene: any) {
    // Create a 4x5 grid of pipes
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 5; y++) {
        const pipe = scene.add.image(90 + x * 70, 150 + y * 70, 'pipe');
        pipe.setInteractive();
        pipe.on('pointerdown', () => {
          pipe.rotation += Math.PI / 2;
        });
        
        // Add some random rotation
        pipe.rotation = (Math.random() * 4) * (Math.PI / 2);
      }
    }
  }

  private createRunnerDemo(scene: any) {
    const player = scene.add.image(187.5, 400, 'ball');
    
    // Animate player bouncing
    scene.tweens.add({
      targets: player,
      y: 350,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    // Add moving obstacles
    for (let i = 0; i < 3; i++) {
      const obstacle = scene.add.image(375 + i * 150, 300 + Math.random() * 200, 'pipe');
      
      scene.tweens.add({
        targets: obstacle,
        x: -100,
        duration: 2000 + i * 500,
        repeat: -1,
        delay: i * 1000
      });
    }
  }

  private createTimingDemo(scene: any) {
    // Moving block
    const movingBlock = scene.add.image(187.5, 200, 'block');
    
    scene.tweens.add({
      targets: movingBlock,
      x: 100,
      duration: 1000,
      yoyo: true,
      repeat: -1
    });

    // Stack base
    const baseBlock = scene.add.image(187.5, 500, 'block');
    baseBlock.setTint(0x374151);

    // Click to drop instruction
    scene.add.text(187.5, 350, 'Tap to drop block', {
      fontSize: '16px',
      color: '#f59e0b',
      align: 'center'
    }).setOrigin(0.5);
  }

  private update(template: GameTemplate) {
    // Game loop updates would go here
    // For now, just placeholder logic
  }

  public cleanup() {
    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
  }

  public updateGameProgress(progress: number) {
    // Update visual progress indicators
    if (this.game?.scene.scenes[0]) {
      const scene = this.game.scene.scenes[0];
      
      // You could add progress bars, completion effects, etc.
      console.log(`Game progress: ${progress}%`);
    }
  }
}
