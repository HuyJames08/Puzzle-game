import { PythonFile } from './types';

export const pythonFiles: PythonFile[] = [
  {
    filename: 'settings.py',
    description: 'Chứa hằng số cấu hình: kích thước, màu sắc, tốc độ, hệ thống điểm và đường dẫn âm thanh',
    language: 'python',
    code: `"""
=============================================================================
DỰ ÁN TETRIS PYGAME - FILE CẤU HÌNH (settings.py)
Kỹ sư phát triển: Python Game Engineer
Mô tả: Định nghĩa các hằng số cài đặt màn hình, kích thước lưới, bảng màu,
       tốc độ rơi, hệ thống tính điểm và đường dẫn âm thanh.
=============================================================================
"""

import pygame

# 1. KÍCH THƯỚC MÀN HÌNH VÀ LƯỚI CHƠI (GRID)
# ---------------------------------------------------------------------------
GRID_ROWS = 20          # Số hàng của bàn chơi Tetris
GRID_COLS = 10          # Số cột của bàn chơi Tetris
CELL_SIZE = 30          # Kích thước mỗi ô vuông (pixel)

# Tự động tính kích thước vùng chơi
GAME_WIDTH = GRID_COLS * CELL_SIZE   # 300px
GAME_HEIGHT = GRID_ROWS * CELL_SIZE  # 600px

# Kích thước bảng điểm/thông tin bên phải
SIDEBAR_WIDTH = 220

# Tổng kích thước cửa sổ game
SCREEN_WIDTH = GAME_WIDTH + SIDEBAR_WIDTH  # 520px
SCREEN_HEIGHT = GAME_HEIGHT                # 600px

# Vị trí đặt lưới chơi trên màn hình
GRID_OFFSET_X = 0
GRID_OFFSET_Y = 0

FPS = 60  # Tốc độ khung hình (khung hình / giây)


# 2. BẢNG MÀU SẮC (RGB)
# ---------------------------------------------------------------------------
# Màu nền và giao diện
COLOR_BG = (20, 24, 38)          # Xanh đen đậm sang trọng
COLOR_GRID_LINE = (35, 42, 65)   # Đường kẻ lưới mờ
COLOR_PANEL_BG = (15, 18, 28)    # Nền panel sidebar
COLOR_TEXT = (240, 240, 255)     # Chữ trắng sáng
COLOR_SUBTEXT = (140, 150, 180)  # Chữ xám xanh phụ
COLOR_BORDER = (60, 75, 110)     # Viền khung
COLOR_GHOST = (255, 255, 255, 40) # Bóng khối xem trước điểm rơi

# Bảng màu cho 7 khối gạch (1 -> 7)
# Index 0 là ô trống (không vẽ)
BLOCK_COLORS = [
    (20, 24, 38),     # 0: Empty
    (0, 230, 230),    # 1: I - Cyan (Xanh lam sáng)
    (30, 100, 240),   # 2: J - Dark Blue (Xanh dương)
    (255, 140, 0),    # 3: L - Orange (Cam)
    (255, 215, 0),    # 4: O - Yellow (Vàng)
    (50, 205, 50),    # 5: S - Green (Xanh lá)
    (160, 32, 240),   # 6: T - Purple (Tím)
    (235, 50, 50)     # 7: Z - Red (Đỏ)
]


# 3. TỐC ĐỘ VÀ ĐỘ KHÓ (GAMEPLAY & ACCELERATION)
# ---------------------------------------------------------------------------
INITIAL_DROP_INTERVAL = 500  # Thời gian giữa các lần tự rơi ban đầu (ms)
MIN_DROP_INTERVAL = 80       # Thời gian rơi nhanh nhất tối đa (ms)
SPEED_DECREMENT_PER_LEVEL = 45 # Mỗi level giảm bao nhiêu ms (tăng tốc độ)
LINES_PER_LEVEL = 5          # Cứ ăn được bao nhiêu hàng thì lên 1 Level


# 4. HỆ THỐNG ĐIỂM SỐ (SCORING)
# ---------------------------------------------------------------------------
SCORE_SINGLE_LINE = 100      # 1 hàng
SCORE_DOUBLE_LINE = 300      # 2 hàng cùng lúc
SCORE_TRIPLE_LINE = 500      # 3 hàng cùng lúc
SCORE_TETRIS_LINE = 800      # 4 hàng cùng lúc (Tetris)
SCORE_SOFT_DROP = 1          # Nhấn xuống (Soft drop)
SCORE_HARD_DROP = 2          # Nhấn Space thả rơi ngay (Hard drop per cell)


# 5. ÂM THANH (SOUND PATHS)
# ---------------------------------------------------------------------------
# Bạn cần tạo thư mục 'sounds' và bỏ các file WAV vào đúng đường dẫn dưới đây
SOUND_ROTATE = "sounds/rotate.wav"
SOUND_CLEAR = "sounds/clear.wav"
SOUND_GAMEOVER = "sounds/gameover.wav"
SOUND_DROP = "sounds/drop.wav"
`
  },
  {
    filename: 'blocks.py',
    description: 'Định nghĩa class Block tổng quát và 7 khối gạch chuẩn Tetris (I, J, L, O, S, T, Z) với trạng thái xoay',
    language: 'python',
    code: `"""
=============================================================================
DỰ ÁN TETRIS PYGAME - ĐỊNH NGHĨA KHỐI GẠCH (blocks.py)
Kỹ sư phát triển: Python Game Engineer
Mô tả: Sử dụng Lập trình hướng đối tượng (OOP) để quản lý ma trận hình dáng,
       vị trí, màu sắc và các thao tác di chuyển, xoay khối.
=============================================================================
"""

import pygame
from settings import BLOCK_COLORS, CELL_SIZE, GRID_OFFSET_X, GRID_OFFSET_Y


class Block:
    """Class cơ sở cho tất cả các loại khối Tetris."""

    def __init__(self, block_id):
        self.id = block_id                 # Mã ID tương ứng với màu sắc (1-7)
        self.cells = {}                    # Từ điển lưu trạng thái xoay: {0: [(r,c)...], 1: ...}
        self.rotation_state = 0            # Trạng thái xoay hiện tại (0, 1, 2, 3)
        self.row_offset = 0                # Vị trí hàng hiện tại trên bảng chơi
        self.col_offset = 0                # Vị trí cột hiện tại trên bảng chơi

    def get_cell_positions(self):
        """Trả về danh sách các tọa độ (row, col) thực tế của khối trên bàn chơi."""
        tiles = self.cells[self.rotation_state]
        moved_tiles = []
        for row, col in tiles:
            moved_tiles.append((row + self.row_offset, col + self.col_offset))
        return moved_tiles

    def move(self, rows, cols):
        """Dịch chuyển vị trí tương đối của khối."""
        self.row_offset += rows
        self.col_offset += cols

    def rotate(self):
        """Xoay khối theo chiều kim đồng hồ."""
        self.rotation_state = (self.rotation_state + 1) % len(self.cells)

    def undo_rotate(self):
        """Hủy thao tác xoay (khi bị vướng tường hoặc vướng khối khác)."""
        self.rotation_state = (self.rotation_state - 1) % len(self.cells)

    def draw(self, surface, offset_x=GRID_OFFSET_X, offset_y=GRID_OFFSET_Y, cell_size=CELL_SIZE):
        """Vẽ khối gạch lên bề mặt Pygame."""
        tiles = self.get_cell_positions()
        color = BLOCK_COLORS[self.id]

        for row, col in tiles:
            tile_rect = pygame.Rect(
                offset_x + col * cell_size + 1,
                offset_y + row * cell_size + 1,
                cell_size - 2,
                cell_size - 2
            )
            pygame.draw.rect(surface, color, tile_rect, border_radius=4)


# ---------------------------------------------------------------------------
# ĐỊNH NGHĨA CHI TIẾT 7 KHỐI TẠO NÊN GAME TETRIS
# Tọa độ tương đối xung quanh tâm xoay
# ---------------------------------------------------------------------------

class IBlock(Block):
    def __init__(self):
        super().__init__(block_id=1)
        self.cells = {
            0: [(1, 0), (1, 1), (1, 2), (1, 3)],
            1: [(0, 2), (1, 2), (2, 2), (3, 2)],
            2: [(2, 0), (2, 1), (2, 2), (2, 3)],
            3: [(0, 1), (1, 1), (2, 1), (3, 1)]
        }
        self.move(-1, 3)  # Căn giữa khi xuất hiện


class JBlock(Block):
    def __init__(self):
        super().__init__(block_id=2)
        self.cells = {
            0: [(0, 0), (1, 0), (1, 1), (1, 2)],
            1: [(0, 1), (0, 2), (1, 1), (2, 1)],
            2: [(1, 0), (1, 1), (1, 2), (2, 2)],
            3: [(0, 1), (1, 1), (2, 0), (2, 1)]
        }
        self.move(0, 3)


class LBlock(Block):
    def __init__(self):
        super().__init__(block_id=3)
        self.cells = {
            0: [(0, 2), (1, 0), (1, 1), (1, 2)],
            1: [(0, 1), (1, 1), (2, 1), (2, 2)],
            2: [(1, 0), (1, 1), (1, 2), (2, 0)],
            3: [(0, 0), (0, 1), (1, 1), (2, 1)]
        }
        self.move(0, 3)


class OBlock(Block):
    def __init__(self):
        super().__init__(block_id=4)
        # Khối O vuông vắn không thay đổi khi xoay
        self.cells = {
            0: [(0, 0), (0, 1), (1, 0), (1, 1)]
        }
        self.move(0, 4)


class SBlock(Block):
    def __init__(self):
        super().__init__(block_id=5)
        self.cells = {
            0: [(0, 1), (0, 2), (1, 0), (1, 1)],
            1: [(0, 1), (1, 1), (1, 2), (2, 2)],
            2: [(1, 1), (1, 2), (2, 0), (2, 1)],
            3: [(0, 0), (1, 0), (1, 1), (2, 1)]
        }
        self.move(0, 3)


class TBlock(Block):
    def __init__(self):
        super().__init__(block_id=6)
        self.cells = {
            0: [(0, 1), (1, 0), (1, 1), (1, 2)],
            1: [(0, 1), (1, 1), (1, 2), (2, 1)],
            2: [(1, 0), (1, 1), (1, 2), (2, 1)],
            3: [(0, 1), (1, 0), (1, 1), (2, 1)]
        }
        self.move(0, 3)


class ZBlock(Block):
    def __init__(self):
        super().__init__(block_id=7)
        self.cells = {
            0: [(0, 0), (0, 1), (1, 1), (1, 2)],
            1: [(0, 2), (1, 1), (1, 2), (2, 1)],
            2: [(1, 0), (1, 1), (2, 1), (2, 2)],
            3: [(0, 1), (1, 0), (1, 1), (2, 0)]
        }
        self.move(0, 3)
`
  },
  {
    filename: 'main.py',
    description: 'Vòng lặp game loop chính, quản lý trạng thái game, bắt sự kiện, va chạm, tính điểm và xử lý âm thanh an toàn',
    language: 'python',
    code: `"""
=============================================================================
DỰ ÁN TETRIS PYGAME - FILE CHÍNH (main.py)
Kỹ sư phát triển: Python Game Engineer
Mô tả: Khởi tạo Pygame, quản lý lưới chơi, va chạm, tự động rơi, tăng tốc độ,
       xử lý âm thanh (try-except) và vẽ màn hình Start/Pause/Game Over.
=============================================================================
"""

import sys
import random
import pygame

# Import hằng số cài đặt và các khối gạch
from settings import (
    SCREEN_WIDTH, SCREEN_HEIGHT, GRID_ROWS, GRID_COLS, CELL_SIZE, FPS,
    GAME_WIDTH, GAME_HEIGHT, SIDEBAR_WIDTH,
    COLOR_BG, COLOR_GRID_LINE, COLOR_PANEL_BG, COLOR_TEXT, COLOR_SUBTEXT, COLOR_BORDER,
    BLOCK_COLORS, INITIAL_DROP_INTERVAL, MIN_DROP_INTERVAL, SPEED_DECREMENT_PER_LEVEL,
    LINES_PER_LEVEL, SCORE_SINGLE_LINE, SCORE_DOUBLE_LINE, SCORE_TRIPLE_LINE, SCORE_TETRIS_LINE,
    SCORE_SOFT_DROP, SCORE_HARD_DROP,
    SOUND_ROTATE, SOUND_CLEAR, SOUND_GAMEOVER, SOUND_DROP
)
from blocks import IBlock, JBlock, LBlock, OBlock, SBlock, TBlock, ZBlock


# =============================================================================
# 1. CLASS QUẢN LÝ QUẢN LÝ LƯỚI CHƠI (GRID)
# =============================================================================
class Grid:
    """Quản lý ma trận 20x10 lưu giữ các ô gạch đã cố định."""

    def __init__(self):
        self.num_rows = GRID_ROWS
        self.num_cols = GRID_COLS
        self.cell_size = CELL_SIZE
        # Khởi tạo mảng 2 chiều 20x10 toàn số 0 (trống)
        self.grid = [[0 for _ in range(self.num_cols)] for _ in range(self.num_rows)]

    def is_inside(self, row, col):
        """Kiểm tra xem vị trí (row, col) có nằm trong lưới không."""
        return 0 <= row < self.num_rows and 0 <= col < self.num_cols

    def is_empty(self, row, col):
        """Kiểm tra xem ô (row, col) có đang trống không."""
        return self.is_inside(row, col) and self.grid[row][col] == 0

    def is_row_full(self, row):
        """Kiểm tra hàng có bị lấp đầy hoàn toàn chưa."""
        for col in range(self.num_cols):
            if self.grid[row][col] == 0:
                return False
        return True

    def clear_row(self, row):
        """Xóa toàn bộ ô trong 1 hàng."""
        for col in range(self.num_cols):
            self.grid[row][col] = 0

    def move_row_down(self, row, num_rows):
        """Dịch chuyển hàng xuống dưới num_rows vị trí."""
        for col in range(self.num_cols):
            self.grid[row + num_rows][col] = self.grid[row][col]
            self.grid[row][col] = 0

    def clear_full_rows(self):
        """Quét và xóa tất cả các hàng đầy, dịch chuyển các hàng trên xuống."""
        completed = 0
        for row in range(self.num_rows - 1, -1, -1):
            if self.is_row_full(row):
                self.clear_row(row)
                completed += 1
            elif completed > 0:
                self.move_row_down(row, completed)
        return completed

    def reset(self):
        """Đặt lại toàn bộ lưới về trạng thái trống."""
        self.grid = [[0 for _ in range(self.num_cols)] for _ in range(self.num_rows)]

    def draw(self, surface):
        """Vẽ các ô cố định và đường kẻ lưới."""
        # 1. Vẽ các khối đã dính vào lưới
        for r in range(self.num_rows):
            for c in range(self.num_cols):
                color_id = self.grid[r][c]
                if color_id != 0:
                    rect = pygame.Rect(
                        c * self.cell_size + 1,
                        r * self.cell_size + 1,
                        self.cell_size - 2,
                        self.cell_size - 2
                    )
                    pygame.draw.rect(surface, BLOCK_COLORS[color_id], rect, border_radius=4)

        # 2. Vẽ đường kẻ lưới
        for r in range(self.num_rows + 1):
            pygame.draw.line(surface, COLOR_GRID_LINE, (0, r * self.cell_size), (GAME_WIDTH, r * self.cell_size), 1)
        for c in range(self.num_cols + 1):
            pygame.draw.line(surface, COLOR_GRID_LINE, (c * self.cell_size, 0), (c * self.cell_size, GAME_HEIGHT), 1)


# =============================================================================
# 2. CLASS QUẢN LÝ ÂM THANH AN TOÀN (SOUND MANAGER)
# =============================================================================
class SoundManager:
    """
    Quản lý nạp và phát âm thanh.
    Sử dụng try-except để nếu không tìm thấy file âm thanh, game vẫn chạy tốt mà không crash.
    """

    def __init__(self):
        pygame.mixer.init()
        self.sounds = {}
        
        # Danh sách file âm thanh
        audio_files = {
            'rotate': SOUND_ROTATE,
            'clear': SOUND_CLEAR,
            'gameover': SOUND_GAMEOVER,
            'drop': SOUND_DROP
        }

        # Nạp an toàn từng file âm thanh
        for name, path in audio_files.items():
            try:
                self.sounds[name] = pygame.mixer.Sound(path)
                print(f"[Âm thanh] Nạp thành công: {path}")
            except (pygame.error, FileNotFoundError) as e:
                self.sounds[name] = None
                print(f"[Cảnh báo] Không thể tải file âm thanh '{path}'. Game sẽ chạy ở chế độ im lặng cho hiệu ứng này. (Lỗi: {e})")

    def play(self, sound_name):
        """Phát âm thanh nếu file được nạp thành công."""
        if sound_name in self.sounds and self.sounds[sound_name] is not None:
            self.sounds[sound_name].play()


# =============================================================================
# 3. CLASS QUẢN LÝ LOGIC TRÒ CHƠI (GAME ENGINE)
# =============================================================================
class Game:
    """Quản lý trạng thái trò chơi, khối hiện tại, khối tiếp theo, điểm số và cấp độ."""

    def __init__(self):
        self.grid = Grid()
        self.sound_manager = SoundManager()
        self.all_blocks = [IBlock, JBlock, LBlock, OBlock, SBlock, TBlock, ZBlock]
        
        self.current_block = self.get_random_block()
        self.next_block = self.get_random_block()
        
        self.score = 0
        self.lines_cleared = 0
        self.level = 1
        self.high_score = 0
        
        # Trạng thái game: 'START', 'PLAYING', 'PAUSED', 'GAMEOVER'
        self.state = 'START'

    def get_random_block(self):
        """Lấy ngẫu nhiên 1 trong 7 loại khối."""
        block_class = random.choice(self.all_blocks)
        return block_class()

    def get_drop_interval(self):
        """Tính toán thời gian rơi (ms) dựa trên level hiện tại (Tăng tốc độ rơi)."""
        interval = INITIAL_DROP_INTERVAL - (self.level - 1) * SPEED_DECREMENT_PER_LEVEL
        return max(MIN_DROP_INTERVAL, interval)

    def block_fits(self, block):
        """Kiểm tra khối gạch có nằm hợp lệ trên lưới không (không đè khối khác, không ra ngoài)."""
        tiles = block.get_cell_positions()
        for row, col in tiles:
            if not self.grid.is_empty(row, col):
                return False
        return True

    def rotate_block(self):
        """Thực hiện xoay khối và phát âm thanh."""
        if self.state != 'PLAYING':
            return
            
        self.current_block.rotate()
        # Nếu xoay bị va chạm (vướng tường/khối khác), hoàn tác xoay
        if not self.block_fits(self.current_block):
            self.current_block.undo_rotate()
        else:
            self.sound_manager.play('rotate')

    def move_left(self):
        """Di chuyển sang trái."""
        if self.state != 'PLAYING':
            return
        self.current_block.move(0, -1)
        if not self.block_fits(self.current_block):
            self.current_block.move(0, 1)

    def move_right(self):
        """Di chuyển sang phải."""
        if self.state != 'PLAYING':
            return
        self.current_block.move(0, 1)
        if not self.block_fits(self.current_block):
            self.current_block.move(0, -1)

    def move_down(self):
        """Di chuyển khối xuống 1 ô (Soft Drop)."""
        if self.state != 'PLAYING':
            return False

        self.current_block.move(1, 0)
        if not self.block_fits(self.current_block):
            self.current_block.move(-1, 0)
            self.lock_block()
            return False
        return True

    def hard_drop(self):
        """Thả rơi khối xuống tận đáy ngay lập tức."""
        if self.state != 'PLAYING':
            return

        drop_distance = 0
        while True:
            self.current_block.move(1, 0)
            if not self.block_fits(self.current_block):
                self.current_block.move(-1, 0)
                break
            drop_distance += 1

        self.score += drop_distance * SCORE_HARD_DROP
        self.sound_manager.play('drop')
        self.lock_block()

    def lock_block(self):
        """Cố định khối hiện tại vào ma trận lưới và sinh khối tiếp theo."""
        tiles = self.current_block.get_cell_positions()
        for row, col in tiles:
            if self.grid.is_inside(row, col):
                self.grid.grid[row][col] = self.current_block.id

        # Kiểm tra và ăn hàng
        cleared = self.grid.clear_full_rows()
        if cleared > 0:
            self.update_score(cleared)
            self.sound_manager.play('clear')

        # Chuyển khối tiếp theo thành khối hiện tại
        self.current_block = self.next_block
        self.next_block = self.get_random_block()

        # Kiểm tra Game Over (Khối mới vừa xuất hiện đã bị va chạm)
        if not self.block_fits(self.current_block):
            self.state = 'GAMEOVER'
            if self.score > self.high_score:
                self.high_score = self.score
            self.sound_manager.play('gameover')

    def update_score(self, lines_cleared):
        """Cập nhật điểm số và tăng Level khi ăn hàng."""
        self.lines_cleared += lines_cleared

        # Tính điểm dựa vào số hàng ăn được cùng lúc
        if lines_cleared == 1:
            self.score += SCORE_SINGLE_LINE * self.level
        elif lines_cleared == 2:
            self.score += SCORE_DOUBLE_LINE * self.level
        elif lines_cleared == 3:
            self.score += SCORE_TRIPLE_LINE * self.level
        elif lines_cleared >= 4:
            self.score += SCORE_TETRIS_LINE * self.level

        # Tăng level dựa trên tổng số hàng đã ăn
        new_level = (self.lines_cleared // LINES_PER_LEVEL) + 1
        if new_level != self.level:
            self.level = new_level
            print(f"[Tăng độ khó] Chúc mừng! Bạn đạt Level {self.level} - Tốc độ rơi: {self.get_drop_interval()}ms")

    def reset(self):
        """Tái khởi tạo lại bàn chơi từ đầu."""
        self.grid.reset()
        self.current_block = self.get_random_block()
        self.next_block = self.get_random_block()
        self.score = 0
        self.lines_cleared = 0
        self.level = 1
        self.state = 'PLAYING'


# =============================================================================
# 4. CHƯƠNG TRÌNH CHÍNH & VÒNG LẶP GAME LOOP
# =============================================================================
def main():
    # Khởi tạo Pygame
    pygame.init()
    pygame.font.init()

    # Tạo cửa sổ hiển thị
    screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
    pygame.display.set_caption("Tetris Game - Pygame Professional")
    clock = pygame.time.Clock()

    # Font chữ
    font_large = pygame.font.SysFont("Arial", 32, bold=True)
    font_medium = pygame.font.SysFont("Arial", 22, bold=True)
    font_small = pygame.font.SysFont("Arial", 16)

    # Khởi tạo đối tượng Game
    game = Game()

    # Tạo Timer Event cho việc tự động rơi
    GAME_UPDATE_EVENT = pygame.USEREVENT + 1
    current_timer_interval = game.get_drop_interval()
    pygame.time.set_timer(GAME_UPDATE_EVENT, current_timer_interval)

    # Vòng lặp chính
    running = True
    while running:
        # Cập nhật lại timer tự động rơi nếu Level thay đổi
        new_interval = game.get_drop_interval()
        if new_interval != current_timer_interval:
            current_timer_interval = new_interval
            pygame.time.set_timer(GAME_UPDATE_EVENT, current_timer_interval)

        # ---------------------------------------------------------------------
        # A. XỬ LÝ SỰ KIỆN (EVENT HANDLING)
        # ---------------------------------------------------------------------
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
                pygame.quit()
                sys.exit()

            # Sự kiện tự động rơi theo Timer
            if event.type == GAME_UPDATE_EVENT and game.state == 'PLAYING':
                game.move_down()

            # Bắt phím điều khiển
            if event.type == pygame.KEYDOWN:
                # Màn hình chờ -> Nhấn phím bất kỳ để bắt đầu
                if game.state == 'START':
                    game.reset()

                # Màn hình Game Over -> Nhấn R để chơi lại
                elif game.state == 'GAMEOVER':
                    if event.key == pygame.K_r or event.key == pygame.K_RETURN:
                        game.reset()

                # Trong khi đang chơi
                elif game.state == 'PLAYING':
                    if event.key == pygame.K_LEFT:
                        game.move_left()
                    elif event.key == pygame.K_RIGHT:
                        game.move_right()
                    elif event.key == pygame.K_DOWN:
                        if game.move_down():
                            game.score += SCORE_SOFT_DROP
                    elif event.key == pygame.K_UP:
                        game.rotate_block()
                    elif event.key == pygame.K_SPACE:
                        game.hard_drop()
                    elif event.key == pygame.K_p:
                        game.state = 'PAUSED'

                # Khi đang tạm dừng (Pause)
                elif game.state == 'PAUSED':
                    if event.key == pygame.K_p:
                        game.state = 'PLAYING'

        # ---------------------------------------------------------------------
        # B. VẼ GIAO DIỆN MÀN HÌNH (DRAWING & RENDERING)
        # ---------------------------------------------------------------------
        screen.fill(COLOR_BG)

        # 1. Vẽ vùng chơi (Game Grid)
        game.grid.draw(screen)

        # 2. Vẽ bóng xem trước vị trí rơi (Ghost Block)
        if game.state == 'PLAYING':
            # Tạo bản sao khối để tính bóng rơi
            ghost = game.current_block
            ghost_row = ghost.row_offset
            while True:
                ghost.move(1, 0)
                if not game.block_fits(ghost):
                    ghost.move(-1, 0)
                    break
            
            # Vẽ bóng mờ
            for r, c in ghost.get_cell_positions():
                if game.grid.is_inside(r, c):
                    g_rect = pygame.Rect(c * CELL_SIZE + 2, r * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4)
                    pygame.draw.rect(screen, (80, 90, 120), g_rect, width=1, border_radius=3)
            
            # Khôi phục lại vị trí thật
            ghost.row_offset = ghost_row

            # Vẽ khối chính đang điều khiển
            game.current_block.draw(screen)

        # 3. Vẽ Sidebar Bảng Thông Tin Bên Phải
        sidebar_rect = pygame.Rect(GAME_WIDTH, 0, SIDEBAR_WIDTH, SCREEN_HEIGHT)
        pygame.draw.rect(screen, COLOR_PANEL_BG, sidebar_rect)
        pygame.draw.line(screen, COLOR_BORDER, (GAME_WIDTH, 0), (GAME_WIDTH, SCREEN_HEIGHT), 2)

        # Vẽ Tiêu đề
        title_surf = font_large.render("TETRIS", True, (0, 230, 230))
        screen.blit(title_surf, (GAME_WIDTH + (SIDEBAR_WIDTH - title_surf.get_width()) // 2, 20))

        # Hiển thị Điểm Số (Score)
        score_label = font_small.render("ĐIỂM SỐ", True, COLOR_SUBTEXT)
        score_val = font_medium.render(f"{game.score:,}", True, COLOR_TEXT)
        screen.blit(score_label, (GAME_WIDTH + 25, 80))
        screen.blit(score_val, (GAME_WIDTH + 25, 102))

        # Hiển thị Cấp Độ (Level) & Số Hàng (Lines)
        level_label = font_small.render("CẤP ĐỘ (LEVEL)", True, COLOR_SUBTEXT)
        level_val = font_medium.render(f"{game.level}", True, (255, 215, 0))
        screen.blit(level_label, (GAME_WIDTH + 25, 150))
        screen.blit(level_val, (GAME_WIDTH + 25, 172))

        lines_label = font_small.render("SỐ HÀNG ĐÃ ĂN", True, COLOR_SUBTEXT)
        lines_val = font_medium.render(f"{game.lines_cleared}", True, (50, 205, 50))
        screen.blit(lines_label, (GAME_WIDTH + 25, 215))
        screen.blit(lines_val, (GAME_WIDTH + 25, 237))

        # Khung xem trước Khối Tiếp Theo (Next Block Preview)
        next_label = font_small.render("KHỐI TIẾP THEO", True, COLOR_SUBTEXT)
        screen.blit(next_label, (GAME_WIDTH + 25, 285))

        next_box = pygame.Rect(GAME_WIDTH + 25, 310, 170, 110)
        pygame.draw.rect(screen, (25, 30, 48), next_box, border_radius=8)
        pygame.draw.rect(screen, COLOR_BORDER, next_box, width=1, border_radius=8)

        # Vẽ khối tiếp theo trong khung preview
        if game.state in ['PLAYING', 'PAUSED']:
            game.next_block.draw(
                screen,
                offset_x=GAME_WIDTH + 50,
                offset_y=325,
                cell_size=24
            )

        # Hướng dẫn phím điều khiển
        ctrl_y = 440
        ctrls = [
            ("Phím ⬅ ➡", "Di chuyển"),
            ("Phím ⬆", "Xoay khối"),
            ("Phím ⬇", "Rơi nhanh (Soft)"),
            ("Space", "Thả rơi ngay (Hard)"),
            ("Phím P", "Tạm dừng")
        ]
        for key, act in ctrls:
            k_surf = font_small.render(f"{key}:", True, (180, 190, 220))
            a_surf = font_small.render(act, True, COLOR_SUBTEXT)
            screen.blit(k_surf, (GAME_WIDTH + 20, ctrl_y))
            screen.blit(a_surf, (GAME_WIDTH + 110, ctrl_y))
            ctrl_y += 24

        # ---------------------------------------------------------------------
        # C. MÀN HÌNH OVERLAY (START / PAUSE / GAME OVER)
        # ---------------------------------------------------------------------
        if game.state == 'START':
            overlay = pygame.Surface((GAME_WIDTH, GAME_HEIGHT), pygame.SRCALPHA)
            overlay.fill((10, 14, 26, 230))
            screen.blit(overlay, (0, 0))

            t1 = font_large.render("XẾP HÌNH TETRIS", True, (0, 230, 230))
            t2 = font_medium.render("Bấm phím bất kỳ để BẮT ĐẦU", True, (255, 215, 0))
            t3 = font_small.render("Sử dụng phím mũi tên để chơi", True, COLOR_SUBTEXT)

            screen.blit(t1, ((GAME_WIDTH - t1.get_width()) // 2, 220))
            screen.blit(t2, ((GAME_WIDTH - t2.get_width()) // 2, 280))
            screen.blit(t3, ((GAME_WIDTH - t3.get_width()) // 2, 320))

        elif game.state == 'PAUSED':
            overlay = pygame.Surface((GAME_WIDTH, GAME_HEIGHT), pygame.SRCALPHA)
            overlay.fill((10, 14, 26, 190))
            screen.blit(overlay, (0, 0))

            p1 = font_large.render("ĐANG TẠM DỪNG", True, (255, 215, 0))
            p2 = font_small.render("Bấm phím 'P' để tiếp tục chơi", True, COLOR_TEXT)
            screen.blit(p1, ((GAME_WIDTH - p1.get_width()) // 2, 260))
            screen.blit(p2, ((GAME_WIDTH - p2.get_width()) // 2, 310))

        elif game.state == 'GAMEOVER':
            overlay = pygame.Surface((GAME_WIDTH, GAME_HEIGHT), pygame.SRCALPHA)
            overlay.fill((20, 10, 15, 220))
            screen.blit(overlay, (0, 0))

            g1 = font_large.render("GAME OVER!", True, (235, 50, 50))
            g2 = font_medium.render(f"Điểm số: {game.score:,}", True, COLOR_TEXT)
            g3 = font_small.render("Bấm phím 'R' để CHƠI LẠI", True, (255, 215, 0))

            screen.blit(g1, ((GAME_WIDTH - g1.get_width()) // 2, 220))
            screen.blit(g2, ((GAME_WIDTH - g2.get_width()) // 2, 270))
            screen.blit(g3, ((GAME_WIDTH - g3.get_width()) // 2, 320))

        # Cập nhật hiển thị màn hình
        pygame.display.flip()
        clock.tick(FPS)


if __name__ == "__main__":
    main()
`
  },
  {
    filename: 'requirements.txt',
    description: 'Danh sách thư viện mã nguồn mở cần thiết để chạy dự án',
    language: 'text',
    code: `pygame>=2.5.0
`
  },
  {
    filename: 'README.md',
    description: 'Tài liệu hướng dẫn cài đặt, cấu trúc dự án và cách sử dụng âm thanh',
    language: 'markdown',
    code: `# Dự Án Game Xếp Hình Tetris Pygame

Dự án game xếp hình Tetris hoàn chỉnh được viết bằng ngôn ngữ Python sử dụng thư viện **Pygame**, thiết kế theo kiến trúc Lập trình Hướng đối tượng (OOP) mô-đun hóa sạch đẹp.

---

## 📁 Cấu Trúc Thư Mục Dự Án

\`\`\`
tetris_game/
│
├── main.py            # Vòng lặp chính, xử lý sự kiện, vẽ giao diện & âm thanh
├── settings.py        # Cấu hình màu sắc, kích thước, tốc độ, hệ thống điểm
├── blocks.py          # Class chứa 7 loại khối Tetris (I, J, L, O, S, T, Z)
├── requirements.txt   # File khai báo thư viện pygame
└── sounds/            # Thư mục chứa các file hiệu ứng âm thanh (.wav)
    ├── rotate.wav     # Âm thanh khi xoay khối
    ├── clear.wav      # Âm thanh khi ăn hàng
    ├── drop.wav       # Âm thanh khi thả khối nhanh (Hard Drop)
    └── gameover.wav   # Âm thanh khi thua cuộc
\`\`\`

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Game

### 1. Cài đặt Python
Đảm bảo bạn đã cài đặt **Python 3.8+** trên máy tính (kiểm tra bằng câu lệnh \`python --version\` hoặc \`python3 --version\`).

### 2. Cài đặt thư viện Pygame
Mở Terminal / Command Prompt và chạy câu lệnh:

\`\`\`bash
pip install pygame
\`\`\`

Hoặc cài đặt qua file requirements.txt:

\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 3. Chạy trò chơi
Chạy file \`main.py\` bằng lệnh:

\`\`\`bash
python main.py
\`\`\`

---

## 🎮 Hướng Dẫn Điều Khiển

| Phím | Thao tác |
|---|---|
| **⬅️ Mũi tên Trái** | Di chuyển khối sang trái |
| **➡️ Mũi tên Phải** | Di chuyển khối sang phải |
| **⬇️ Mũi tên Xuống** | Rơi nhanh hơn (Soft Drop) |
| **⬆️ Mũi tên Lên** | Xoay khối 90 độ |
| **Space (Dấu cách)** | Thả khối rơi thẳng xuống đáy ngay lập tức (Hard Drop) |
| **Phím P** | Tạm dừng / Tiếp tục chơi (Pause) |
| **Phím R / Enter** | Chơi lại khi Game Over |

---

## 🔊 Hướng Dẫn Thêm File Âm Thanh

Game được tích hợp lớp \`SoundManager\` tự động tìm kiếm các file âm thanh trong thư mục \`sounds/\`. Nếu không tìm thấy file, game sẽ đưa ra cảnh báo và **vẫn tiếp tục chạy bình thường** (chế độ im lặng an toàn).

Để bổ sung âm thanh:
1. Tạo thư mục tên \`sounds\` nằm cùng cấp với file \`main.py\`.
2. Chuẩn bị 4 file định dạng \`.wav\`: \`rotate.wav\`, \`clear.wav\`, \`drop.wav\`, \`gameover.wav\`.
3. Bỏ 4 file vào thư mục \`sounds/\` và khởi động lại game!
`
  }
];
