import React, { useState } from 'react';
import { Copy, Check, FileCode, Terminal, Download, Info, Layers, Play } from 'lucide-react';
import { pythonFiles } from '../pythonCode';

export const PythonCodeViewer: React.FC = () => {
  const [activeFileIndex, setActiveFileIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const activeFile = pythonFiles[activeFileIndex];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([activeFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-6 text-gray-200">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>Mã Nguồn Cấu Trúc Hướng Đối Tượng (OOP)</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Mã Nguồn Chi Tiết Dự Án Tetris Pygame</h2>
          <p className="text-sm text-gray-300 mt-1">
            Toàn bộ source code Python được chia theo các module: <code className="text-cyan-300 font-mono">settings.py</code>, <code className="text-cyan-300 font-mono">blocks.py</code>, và <code className="text-cyan-300 font-mono">main.py</code>.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-indigo-600/30 transition shrink-0"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Đã Sao Chép!' : 'Sao Chép File Này'}</span>
        </button>
      </div>

      {/* File Explorer & Code Display Container */}
      <div className="bg-[#0f1423] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* File Tabs Header */}
        <div className="flex flex-wrap items-center bg-[#0a0d18] border-b border-gray-800 px-2 pt-2 gap-1">
          {pythonFiles.map((file, idx) => {
            const isActive = idx === activeFileIndex;
            return (
              <button
                key={file.filename}
                onClick={() => setActiveFileIndex(idx)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-sm font-mono transition border-t border-x ${
                  isActive
                    ? 'bg-[#0f1423] border-indigo-500/50 text-cyan-300 font-bold shadow-md'
                    : 'bg-transparent border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-800/40'
                }`}
              >
                <FileCode className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-gray-500'}`} />
                <span>{file.filename}</span>
              </button>
            );
          })}
        </div>

        {/* Selected File Details Bar */}
        <div className="bg-slate-900/90 border-b border-gray-800 px-5 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 text-gray-300">
            <Info className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{activeFile.description}</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg transition border border-gray-700 font-mono text-[11px]"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Tải về .py</span>
            </button>
          </div>
        </div>

        {/* Code Block Container */}
        <div className="relative p-4 sm:p-6 bg-[#090c15] overflow-x-auto">
          <pre className="font-mono text-xs sm:text-sm leading-relaxed text-slate-200">
            <code>{activeFile.code}</code>
          </pre>
        </div>
      </div>

      {/* Code Architecture Explanation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#11162a] border border-gray-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm">
            <Terminal className="w-4 h-4" />
            <span>settings.py</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Nơi tập trung mọi tham số game: Kích thước ma trận (20x10), kích thước ô (30px), màu sắc RGB của 7 khối, hệ thống tính điểm chuẩn và khoảng thời gian tự động rơi (<code className="text-cyan-300">INITIAL_DROP_INTERVAL</code>).
          </p>
        </div>

        <div className="bg-[#11162a] border border-gray-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
            <Layers className="w-4 h-4" />
            <span>blocks.py</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Định nghĩa lớp <code className="text-emerald-300">Block</code> cha và 7 khối con (<code className="text-emerald-300">IBlock, JBlock, LBlock...</code>) với các từ điển lưu tọa độ xoay 0-1-2-3 và phương thức vẽ tự động lên màn hình.
          </p>
        </div>

        <div className="bg-[#11162a] border border-gray-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center space-x-2 text-purple-400 font-bold text-sm">
            <Play className="w-4 h-4" />
            <span>main.py</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Chứa lớp <code className="text-purple-300">Grid</code> (quản lý ma trận ăn hàng), <code className="text-purple-300">SoundManager</code> (bắt lỗi phát âm thanh an toàn), lớp <code className="text-purple-300">Game</code> (logic) và hàm <code className="text-purple-300">main()</code> chạy game loop.
          </p>
        </div>
      </div>
    </div>
  );
};
