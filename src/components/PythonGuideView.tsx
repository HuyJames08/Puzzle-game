import React from 'react';
import {
  Terminal, FolderTree, Music, Zap, CheckCircle2,
  Code2, AlertTriangle, Layers, PlayCircle
} from 'lucide-react';

export const PythonGuideView: React.FC = () => {
  return (
    <div className="w-full max-w-5xl mx-auto p-4 space-y-8 text-gray-200">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border border-blue-500/30 rounded-2xl p-6 sm:p-8 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">
          <Code2 className="w-3.5 h-3.5" />
          <span>Hướng Dẫn Lập Trình Python Pygame</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Xây Dựng Game Xếp Hình Tetris Chuẩn Modular Bằng Pygame
        </h1>
        <p className="text-sm text-gray-300 leading-relaxed">
          Tài liệu hướng dẫn từng bước từ cài đặt môi trường, tổ chức thư mục dự án đến giải thích các thuật toán lõi như phát hiện va chạm, xoay ma trận khối, ăn hàng ngang và xử lý âm thanh an toàn.
        </p>
      </div>

      {/* Step 1: Installation */}
      <div className="bg-[#11162a] border border-gray-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center space-x-3 text-cyan-400 font-bold text-lg border-b border-gray-800 pb-3">
          <Terminal className="w-6 h-6" />
          <span>1. Hướng Dẫn Cài Đặt Môi Trường & Thư Viện</span>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed">
          Để chạy dự án Pygame trên máy tính, bạn cần đảm bảo đã cài đặt <b>Python 3.8+</b>. Sau đó sử dụng trình quản lý gói <code className="text-cyan-300 font-mono">pip</code> để cài đặt Pygame.
        </p>

        <div className="space-y-2">
          <label className="text-xs font-mono text-gray-400 block">Câu lệnh Terminal / Command Prompt:</label>
          <div className="bg-[#090c15] border border-gray-800 rounded-xl p-4 font-mono text-sm text-emerald-400 flex items-center justify-between">
            <code>pip install pygame</code>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-xs text-gray-300 space-y-1">
          <span className="font-semibold text-white block mb-1">Kiểm tra cài đặt thành công:</span>
          <p>Chạy lệnh <code className="text-cyan-300 font-mono">python -m pygame.examples.aliens</code> trong Terminal. Nếu cửa sổ game demo hiện lên là Pygame đã hoạt động hoàn hảo!</p>
        </div>
      </div>

      {/* Step 2: Project Folder Structure */}
      <div className="bg-[#11162a] border border-gray-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center space-x-3 text-purple-400 font-bold text-lg border-b border-gray-800 pb-3">
          <FolderTree className="w-6 h-6" />
          <span>2. Cấu Trúc Thư Mục Dự Án Sạch (Clean Architecture)</span>
        </div>

        <p className="text-sm text-gray-300">
          Chia dự án thành nhiều file riêng biệt giúp mã nguồn dễ đọc, bảo trì và mở rộng khi thêm các tính năng mới:
        </p>

        <div className="bg-[#090c15] border border-gray-800 rounded-xl p-4 font-mono text-xs sm:text-sm text-cyan-300 leading-relaxed">
          <pre>{`tetris_game/
│
├── settings.py        # Chứa hằng số: kích thước màn hình, lưới, màu RGB, độ khó
├── blocks.py          # Class Block cha và 7 khối Tetris (I, J, L, O, S, T, Z)
├── main.py            # Quản lý Grid, Game Loop, sự kiện bàn phím, vẽ & âm thanh
├── requirements.txt   # Khai báo thư viện phụ thuộc (pygame>=2.5.0)
└── sounds/            # Thư mục âm thanh (tùy chọn)
    ├── rotate.wav     # Tiếng xoay khối
    ├── clear.wav      # Tiếng ăn hàng
    ├── drop.wav       # Tiếng thả rơi ngay
    └── gameover.wav   # Tiếng khi thua
`}</pre>
        </div>
      </div>

      {/* Step 3: Key Concepts & Algorithms */}
      <div className="bg-[#11162a] border border-gray-800 rounded-2xl p-6 space-y-6 shadow-lg">
        <div className="flex items-center space-x-3 text-emerald-400 font-bold text-lg border-b border-gray-800 pb-3">
          <Layers className="w-6 h-6" />
          <span>3. Các Giải Thuật Trọng Tâm Trong Mã Nguồn</span>
        </div>

        {/* Concept A: Speed Acceleration */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-amber-300 font-bold text-sm">
            <Zap className="w-4 h-4" />
            <span>Tăng Tốc Độ Rơi Khi Ăn Hàng (Tăng Độ Khó)</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Mỗi khi tổng số hàng xóa bớt vượt mốc <code className="text-amber-300 font-mono">LINES_PER_LEVEL (5 hàng)</code>, cấp độ <code className="text-amber-300 font-mono">level</code> sẽ tự động tăng lên 1. Khoảng thời gian tự rơi giữa mỗi bước được tính bằng công thức:
          </p>
          <div className="bg-[#090c15] border border-gray-800 rounded-xl p-3 font-mono text-xs text-amber-200">
            interval = max(MIN_DROP_INTERVAL, INITIAL_DROP_INTERVAL - (level - 1) * SPEED_DECREMENT_PER_LEVEL)
          </div>
        </div>

        {/* Concept B: Safe Audio */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-pink-400 font-bold text-sm">
            <Music className="w-4 h-4" />
            <span>Xử Lý Âm Thanh An Toàn Với try-except (Bắt Lỗi File)</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Để tránh việc game bị văng crash đột ngột khi người chơi chưa copy file âm thanh <code className="text-pink-300 font-mono">.wav</code> vào thư mục <code className="text-pink-300 font-mono">sounds/</code>, lớp <code className="text-pink-300 font-mono">SoundManager</code> nạp file trong khối lệnh <code className="text-pink-300 font-mono">try-except</code>:
          </p>
          <div className="bg-[#090c15] border border-gray-800 rounded-xl p-3 font-mono text-xs text-pink-300">
            {`try:
    self.sounds[name] = pygame.mixer.Sound(path)
except (pygame.error, FileNotFoundError):
    self.sounds[name] = None  # Chuyển sang chế độ im lặng an toàn`}
          </div>
        </div>

        {/* Concept C: Line Clearing */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>Thuật Toán Ăn Hàng Và Dịch Chuyển Khối Trên Lưới Grid</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Lưới chơi được biểu diễn bằng ma trận 2D kích thước <code className="text-cyan-300 font-mono">20 rows x 10 cols</code>. Khi kiểm tra từ dưới lên trên, nếu một hàng có toàn bộ cột khác 0, ta đặt lại toàn bộ bằng 0 và dời các hàng phía trên xuống đúng bằng số hàng đã xóa.
          </p>
        </div>
      </div>

      {/* Step 4: How to run */}
      <div className="bg-[#11162a] border border-gray-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center space-x-3 text-amber-400 font-bold text-lg border-b border-gray-800 pb-3">
          <PlayCircle className="w-6 h-6" />
          <span>4. Chạy Game Và Thưởng Thức</span>
        </div>

        <p className="text-sm text-gray-300">
          Mở Terminal tại thư mục chứa các file mã nguồn và gõ câu lệnh:
        </p>

        <div className="bg-[#090c15] border border-gray-800 rounded-xl p-4 font-mono text-sm text-cyan-300">
          python main.py
        </div>

        <div className="flex items-start space-x-3 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-xs text-amber-200">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
          <span>
            <b>Lưu ý quan trọng:</b> Hãy chuyển sang tab <b>"Trình Giả Lập HTML5"</b> ở menu phía trên nếu bạn muốn trải nghiệm chơi game ngay trực tiếp trên trình duyệt Web này mà không cần cài đặt thêm bất kỳ phần mềm nào!
          </span>
        </div>
      </div>
    </div>
  );
};
