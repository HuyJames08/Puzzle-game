import React, { useState } from 'react';
import { Gamepad2, Code, BookOpen, Volume2, Sparkles, Terminal } from 'lucide-react';
import { AppTab } from './types';
import { TetrisGameView } from './components/TetrisGameView';
import { PythonCodeViewer } from './components/PythonCodeViewer';
import { PythonGuideView } from './components/PythonGuideView';
import { AudioGuideView } from './components/AudioGuideView';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('game');

  return (
    <div className="min-h-screen bg-[#070913] text-gray-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top Application Header */}
      <header className="bg-[#0c0f1f] border-b border-gray-800 sticky top-0 z-50 backdrop-blur-md bg-opacity-90">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('game')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-[#0c0f1f] rounded-[10px] flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-black tracking-tight bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  TETRIS STUDIO
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Python & HTML5
                </span>
              </div>
              <p className="text-[11px] text-gray-400">Game Xếp Hình Chuẩn eSports & Hướng Dẫn Pygame</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center bg-[#13182e] p-1 rounded-xl border border-gray-800 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('game')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg transition-all ${
                activeTab === 'game'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/30 font-bold'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Chơi Web Game</span>
            </button>

            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg transition-all ${
                activeTab === 'code'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30 font-bold'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <Code className="w-4 h-4" />
              <span>Mã Nguồn Python</span>
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg transition-all ${
                activeTab === 'guide'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-purple-600/30 font-bold'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Hướng Dẫn Cài Đặt</span>
            </button>

            <button
              onClick={() => setActiveTab('sound')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg transition-all ${
                activeTab === 'sound'
                  ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-md shadow-pink-600/30 font-bold'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>Âm Thanh Synth</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 py-6 px-2 sm:px-4">
        {activeTab === 'game' && <TetrisGameView />}
        {activeTab === 'code' && <PythonCodeViewer />}
        {activeTab === 'guide' && <PythonGuideView />}
        {activeTab === 'sound' && <AudioGuideView />}
      </main>

      {/* Footer */}
      <footer className="bg-[#0a0d18] border-t border-gray-800/80 py-4 text-center text-xs text-gray-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Chuyên gia Lập trình Python & HTML5 Senior Game Developer</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-gray-400">Standard SRS Tetris</span>
            <span>•</span>
            <span className="text-gray-400">Web Audio API Synth</span>
            <span>•</span>
            <span className="text-gray-400">Pygame Modular OOP</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
