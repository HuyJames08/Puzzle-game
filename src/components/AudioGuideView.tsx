import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, Music, Terminal, Play, ShieldAlert } from 'lucide-react';
import { synth } from '../utils/audioSynth';

export const AudioGuideView: React.FC = () => {
  const [volume, setVolume] = useState<number>(0.3);
  const [muted, setMuted] = useState<boolean>(false);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    synth.setVolume(val);
  };

  const handleMuteToggle = () => {
    const next = !muted;
    setMuted(next);
    synth.setMuted(next);
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 space-y-8 text-gray-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-pink-950 border border-purple-500/30 rounded-2xl p-6 sm:p-8 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold border border-purple-500/30">
          <Music className="w-3.5 h-3.5" />
          <span>Hệ Thống Âm Thanh Đa Nền Tảng</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Tích Hợp Âm Thanh Web Audio Synth & Pygame Mixer
        </h1>
        <p className="text-sm text-gray-300 leading-relaxed">
          Tìm hiểu cách ứng dụng Web Audio API tổng hợp âm thanh bằng toán học tần số trong game HTML5, và cách cấu hình thư mục âm thanh chuẩn cho dự án Python Pygame.
        </p>
      </div>

      {/* Interactive Sound Test Panel */}
      <div className="bg-[#11162a] border border-gray-800 rounded-2xl p-6 space-y-6 shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
          <div className="flex items-center space-x-3 text-cyan-400 font-bold text-lg">
            <Sparkles className="w-6 h-6" />
            <span>Thử Nghiệm Hiệu Ứng Âm Thanh Web Audio API</span>
          </div>

          <div className="flex items-center space-x-4 bg-slate-900 border border-gray-800 px-4 py-2 rounded-xl">
            <button onClick={handleMuteToggle} className="text-cyan-400 hover:text-cyan-300">
              {muted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              className="w-24 accent-cyan-400 cursor-pointer"
            />
            <span className="text-xs font-mono text-gray-400 w-8">{Math.round(volume * 100)}%</span>
          </div>
        </div>

        <p className="text-sm text-gray-300">
          Click các nút bên dưới để nghe trực tiếp các âm thanh được tổng hợp bằng dao động sóng (Oscillator) trong Web Audio API mà không cần nạp bất kỳ file MP3/WAV bên ngoài nào:
        </p>

        {/* Sound FX Buttons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => synth.move()}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-cyan-900/40 border border-gray-700 hover:border-cyan-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-cyan-400" />
            <span>Di chuyển (Move)</span>
          </button>

          <button
            onClick={() => synth.rotate()}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-purple-900/40 border border-gray-700 hover:border-purple-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-purple-400" />
            <span>Xoay khối (Rotate)</span>
          </button>

          <button
            onClick={() => synth.hold()}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-blue-900/40 border border-gray-700 hover:border-blue-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-blue-400" />
            <span>Giữ khối (Hold)</span>
          </button>

          <button
            onClick={() => synth.softDrop()}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-indigo-900/40 border border-gray-700 hover:border-indigo-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-indigo-400" />
            <span>Soft Drop</span>
          </button>

          <button
            onClick={() => synth.hardDrop()}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-pink-900/40 border border-gray-700 hover:border-pink-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-pink-400" />
            <span>Hard Drop</span>
          </button>

          <button
            onClick={() => synth.lineClear(1)}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-emerald-900/40 border border-gray-700 hover:border-emerald-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-emerald-400" />
            <span>Ăn 1 Hàng</span>
          </button>

          <button
            onClick={() => synth.lineClear(4)}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-amber-900/40 border border-gray-700 hover:border-amber-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-amber-400" />
            <span>Ăn 4 Hàng (Tetris)</span>
          </button>

          <button
            onClick={() => synth.gameOver()}
            className="flex items-center justify-center space-x-2 py-3 px-4 bg-gray-800/80 hover:bg-red-900/40 border border-gray-700 hover:border-red-500 rounded-xl font-medium text-sm transition"
          >
            <Play className="w-4 h-4 text-red-400" />
            <span>Game Over</span>
          </button>
        </div>
      </div>

      {/* Pygame Audio Setup Instructions */}
      <div className="bg-[#11162a] border border-gray-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center space-x-3 text-pink-400 font-bold text-lg border-b border-gray-800 pb-3">
          <Terminal className="w-6 h-6" />
          <span>Hướng Dẫn Đặt File Âm Thanh Trong Dự Án Python Pygame</span>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed">
          Đối với mã nguồn Python Pygame, âm thanh được nạp qua module <code className="text-pink-300 font-mono">pygame.mixer</code>. Hãy tạo thư mục <code className="text-pink-300 font-mono">sounds/</code> nằm cùng cấp với file <code className="text-pink-300 font-mono">main.py</code> và bỏ các file có tên sau vào:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
          <div className="bg-[#090c15] p-3 rounded-xl border border-gray-800 flex items-center space-x-2">
            <span className="text-cyan-400">sounds/rotate.wav</span>
            <span className="text-gray-400 font-sans text-[11px]">- Âm xoay khối</span>
          </div>
          <div className="bg-[#090c15] p-3 rounded-xl border border-gray-800 flex items-center space-x-2">
            <span className="text-emerald-400">sounds/clear.wav</span>
            <span className="text-gray-400 font-sans text-[11px]">- Âm ăn hàng ngang</span>
          </div>
          <div className="bg-[#090c15] p-3 rounded-xl border border-gray-800 flex items-center space-x-2">
            <span className="text-amber-400">sounds/drop.wav</span>
            <span className="text-gray-400 font-sans text-[11px]">- Âm thả khối nhanh</span>
          </div>
          <div className="bg-[#090c15] p-3 rounded-xl border border-gray-800 flex items-center space-x-2">
            <span className="text-red-400">sounds/gameover.wav</span>
            <span className="text-gray-400 font-sans text-[11px]">- Âm khi kết thúc game</span>
          </div>
        </div>

        <div className="flex items-start space-x-3 bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 text-xs text-purple-200">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-purple-400" />
          <span>
            <b>Cơ chế An toàn (Fallback Mechanism):</b> Nếu bạn chưa thêm file âm thanh, game Pygame vẫn hoạt động mượt mà hoàn toàn không bị lỗi văng nhờ khối lệnh <code className="text-purple-300 font-mono">try-except</code> trong class <code className="text-purple-300 font-mono">SoundManager</code>.
          </span>
        </div>
      </div>
    </div>
  );
};
