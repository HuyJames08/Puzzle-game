// Tetris Core Engine - Standard 10x20 SRS Rules & Mechanics

export type PieceType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface Piece {
  type: PieceType;
  shape: number[][];
  color: string;
  glowColor: string;
  x: number;
  y: number;
  rotation: number;
}

export const BOARD_COLS = 10;
export const BOARD_ROWS = 20;

// Tetromino definitions with standard colors and shapes (0: empty, 1: filled)
export const TETROMINOES: Record<PieceType, { shape: number[][][]; color: string; glowColor: string }> = {
  I: {
    color: '#00f0f0',
    glowColor: 'rgba(0, 240, 240, 0.8)',
    shape: [
      [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
      [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
      [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
      [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
    ],
  },
  J: {
    color: '#0033ff',
    glowColor: 'rgba(0, 51, 255, 0.8)',
    shape: [
      [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
      [[0, 1, 0], [0, 1, 0], [1, 1, 0]],
    ],
  },
  L: {
    color: '#ffaa00',
    glowColor: 'rgba(255, 170, 0, 0.8)',
    shape: [
      [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
      [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
      [[1, 1, 0], [0, 1, 0], [0, 1, 0]],
    ],
  },
  O: {
    color: '#ffea00',
    glowColor: 'rgba(255, 234, 0, 0.8)',
    shape: [
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
    ],
  },
  S: {
    color: '#00ff66',
    glowColor: 'rgba(0, 255, 102, 0.8)',
    shape: [
      [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
      [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
      [[1, 0, 0], [1, 1, 0], [0, 1, 0]],
    ],
  },
  T: {
    color: '#a000ff',
    glowColor: 'rgba(160, 0, 255, 0.8)',
    shape: [
      [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
      [[0, 1, 0], [1, 1, 0], [0, 1, 0]],
    ],
  },
  Z: {
    color: '#ff0055',
    glowColor: 'rgba(255, 0, 85, 0.8)',
    shape: [
      [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
      [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
      [[0, 1, 0], [1, 1, 0], [1, 0, 0]],
    ],
  },
};

// Standard SRS Wall Kick offset tables for J, L, S, T, Z
const KICK_TABLE_JLSTZ: Record<string, number[][]> = {
  '0->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1->0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1->2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3->2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3->0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

// SRS Wall Kick offset tables for I
const KICK_TABLE_I: Record<string, number[][]> = {
  '0->1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1->0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1->2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2->1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2->3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3->2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3->0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0->3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

// 7-Bag Randomizer
export class BagRandomizer {
  private bag: PieceType[] = [];

  public next(): PieceType {
    if (this.bag.length === 0) {
      this.bag = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
      // Fisher-Yates shuffle
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop()!;
  }
}

export function createPiece(type: PieceType): Piece {
  const def = TETROMINOES[type];
  const shape = def.shape[0];
  // Calculate initial position centered at top
  const x = Math.floor((BOARD_COLS - shape[0].length) / 2);
  const y = type === 'I' ? -1 : 0;

  return {
    type,
    shape,
    color: def.color,
    glowColor: def.glowColor,
    x,
    y,
    rotation: 0,
  };
}

export function isValidPosition(
  board: (string | null)[][],
  piece: Piece,
  offsetX = 0,
  offsetY = 0,
  testShape?: number[][]
): boolean {
  const shape = testShape || piece.shape;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] !== 0) {
        const boardX = piece.x + c + offsetX;
        const boardY = piece.y + r + offsetY;

        // Check boundaries
        if (boardX < 0 || boardX >= BOARD_COLS || boardY >= BOARD_ROWS) {
          return false;
        }
        // Allow piece above top board during entry
        if (boardY >= 0 && board[boardY][boardX] !== null) {
          return false;
        }
      }
    }
  }
  return true;
}

export function tryRotatePiece(
  board: (string | null)[][],
  piece: Piece,
  dir: 1 | -1
): Piece | null {
  const newRotation = (piece.rotation + dir + 4) % 4;
  const newShape = TETROMINOES[piece.type].shape[newRotation];
  const key = `${piece.rotation}->${newRotation}`;

  const kickTable = piece.type === 'I' ? KICK_TABLE_I : piece.type === 'O' ? null : KICK_TABLE_JLSTZ;

  if (!kickTable) {
    // O piece doesn't need kicks
    if (isValidPosition(board, piece, 0, 0, newShape)) {
      return { ...piece, rotation: newRotation, shape: newShape };
    }
    return null;
  }

  const kicks = kickTable[key] || [[0, 0]];
  for (const [kx, ky] of kicks) {
    // Note SRS coordinate system: y kick is inverted on grid coordinates
    if (isValidPosition(board, piece, kx, -ky, newShape)) {
      return {
        ...piece,
        x: piece.x + kx,
        y: piece.y - ky,
        rotation: newRotation,
        shape: newShape,
      };
    }
  }

  return null;
}

export function getGhostY(board: (string | null)[][], piece: Piece): number {
  let ghostY = piece.y;
  while (isValidPosition(board, piece, 0, ghostY - piece.y + 1)) {
    ghostY++;
  }
  return ghostY;
}

export function getSpeedByLevel(level: number): number {
  // Classic NES / eSports curve in milliseconds
  const speedTable = [
    800, 720, 630, 550, 470, 380, 300, 220, 140, 100, 80, 70, 60, 50, 40, 30, 20, 15, 10
  ];
  return speedTable[Math.min(level - 1, speedTable.length - 1)];
}
