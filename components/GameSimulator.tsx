
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameState, Particle } from '../types';

interface Pipe {
  x: number;
  top: number;
  bottom: number;
  passed: boolean;
}

interface Bean {
  x: number;
  y: number;
  collected: boolean;
}

const WIDTH = 400;
const HEIGHT = 500;
const GRAVITY = 0.4;
const JUMP = -7;
const PIPE_SPEED = 2.5;
const PIPE_GAP = 150;
const BEAN_PER_CUP = 20;
const CUPS_TO_WIN = 10;

export const GameSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    beans: 0,
    cups: 0,
    isGameOver: false,
    isWon: false,
    score: 0
  });

  const stateRef = useRef({
    mugY: HEIGHT / 2,
    mugV: 0,
    pipes: [] as Pipe[],
    beans: [] as Bean[],
    particles: [] as Particle[],
    frame: 0,
    beanCount: 0,
    cups: 0,
    isGameOver: false,
    isWon: false
  });

  const spawnPipe = useCallback(() => {
    const pipeH = Math.floor(Math.random() * (HEIGHT - PIPE_GAP - 100)) + 50;
    stateRef.current.pipes.push({
      x: WIDTH,
      top: pipeH,
      bottom: pipeH + PIPE_GAP,
      passed: false
    });

    if (Math.random() > 0.4) {
      stateRef.current.beans.push({
        x: WIDTH + 50,
        y: pipeH + PIPE_GAP / 2,
        collected: false
      });
    }
  }, []);

  const createParticles = (x: number, y: number, color: string) => {
    for (let i = 0; i < 8; i++) {
      stateRef.current.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        life: 1.0,
        color
      });
    }
  };

  const jump = useCallback(() => {
    if (stateRef.current.isGameOver || stateRef.current.isWon) {
      resetGame();
      return;
    }
    stateRef.current.mugV = JUMP;
    createParticles(115, stateRef.current.mugY + 15, '#6f4e37');
  }, []);

  const resetGame = useCallback(() => {
    stateRef.current = {
      mugY: HEIGHT / 2,
      mugV: 0,
      pipes: [],
      beans: [],
      particles: [],
      frame: 0,
      beanCount: 0,
      cups: 0,
      isGameOver: false,
      isWon: false
    };
    setGameState({
      beans: 0,
      cups: 0,
      isGameOver: false,
      isWon: false,
      score: 0
    });
    spawnPipe();
  }, [spawnPipe]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const update = () => {
      if (stateRef.current.isGameOver || stateRef.current.isWon) {
        draw();
        animationId = requestAnimationFrame(update);
        return;
      }

      stateRef.current.frame++;
      stateRef.current.mugV += GRAVITY;
      stateRef.current.mugY += stateRef.current.mugV;

      // Pipe Management
      stateRef.current.pipes.forEach(p => p.x -= PIPE_SPEED);
      stateRef.current.beans.forEach(b => b.x -= PIPE_SPEED);
      stateRef.current.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
      });

      stateRef.current.pipes = stateRef.current.pipes.filter(p => p.x > -60);
      stateRef.current.beans = stateRef.current.beans.filter(b => b.x > -60);
      stateRef.current.particles = stateRef.current.particles.filter(p => p.life > 0);

      if (stateRef.current.pipes.length === 0 || stateRef.current.pipes[stateRef.current.pipes.length - 1].x < WIDTH - 200) {
        spawnPipe();
      }

      // Collisions
      const mugRect = { x: 100, y: stateRef.current.mugY, w: 45, h: 30 }; // W slightly larger to include beak
      
      if (stateRef.current.mugY < 0 || stateRef.current.mugY > HEIGHT - 30) {
        stateRef.current.isGameOver = true;
        setGameState(prev => ({ ...prev, isGameOver: true }));
      }

      stateRef.current.pipes.forEach(p => {
        if (mugRect.x + mugRect.w - 10 > p.x && mugRect.x < p.x + 50) {
          if (mugRect.y < p.top || mugRect.y + mugRect.h > p.bottom) {
            stateRef.current.isGameOver = true;
            setGameState(prev => ({ ...prev, isGameOver: true }));
          }
        }
        if (!p.passed && p.x < mugRect.x) {
          p.passed = true;
        }
      });

      stateRef.current.beans.forEach(b => {
        if (!b.collected) {
          const dx = b.x - (mugRect.x + 17);
          const dy = b.y - (mugRect.y + 15);
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 30) {
            b.collected = true;
            createParticles(b.x, b.y, '#ffd700');
            stateRef.current.beanCount++;
            if (stateRef.current.beanCount >= BEAN_PER_CUP) {
              stateRef.current.beanCount = 0;
              stateRef.current.cups++;
              if (stateRef.current.cups >= CUPS_TO_WIN) {
                stateRef.current.isWon = true;
              }
            }
            setGameState({
              beans: stateRef.current.beanCount,
              cups: stateRef.current.cups,
              isGameOver: stateRef.current.isGameOver,
              isWon: stateRef.current.isWon,
              score: 0
            });
          }
        }
      });

      draw();
      animationId = requestAnimationFrame(update);
    };

    const draw = () => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      // Background Gradient
      const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      grad.addColorStop(0, '#2d1b0d');
      grad.addColorStop(1, '#1a1008');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Draw Pipes
      ctx.fillStyle = '#5d4037';
      ctx.strokeStyle = '#3e2723';
      ctx.lineWidth = 3;
      stateRef.current.pipes.forEach(p => {
        ctx.fillRect(p.x, 0, 50, p.top);
        ctx.strokeRect(p.x, 0, 50, p.top);
        ctx.fillRect(p.x, p.bottom, 50, HEIGHT - p.bottom);
        ctx.strokeRect(p.x, p.bottom, 50, HEIGHT - p.bottom);
      });

      // Draw Beans
      stateRef.current.beans.forEach(b => {
        if (!b.collected) {
          ctx.fillStyle = '#3e2723';
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, 10, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#1a0a05';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#ffffff33';
          ctx.beginPath();
          ctx.ellipse(b.x - 3, b.y - 2, 3, 2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw Particles
      stateRef.current.particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // Draw Mug-Bird Character
      const mugY = stateRef.current.mugY;
      const mugX = 100;

      // Handle (Left)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(mugX, mugY + 15, 8, Math.PI/2, -Math.PI/2);
      ctx.stroke();

      // Body (Mug)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(mugX, mugY, 35, 30, 4);
      ctx.fill();

      // Coffee line
      ctx.fillStyle = '#6f4e37';
      ctx.fillRect(mugX + 2, mugY + 4, 31, 8);

      // Bird Eye (Right side)
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(mugX + 28, mugY + 14, 2, 0, Math.PI * 2);
      ctx.fill();

      // Bird Beak (Right side)
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.moveTo(mugX + 35, mugY + 15);
      ctx.lineTo(mugX + 45, mugY + 20);
      ctx.lineTo(mugX + 35, mugY + 25);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#cc9900';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Wing (Middle)
      ctx.fillStyle = '#f8f8f8';
      ctx.beginPath();
      ctx.ellipse(mugX + 15, mugY + 20, 8, 5, Math.sin(stateRef.current.frame * 0.2) * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ddd';
      ctx.stroke();

      // Overlays
      if (stateRef.current.isGameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 30px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('CRASHED!', WIDTH / 2, HEIGHT / 2);
        ctx.font = '16px Inter';
        ctx.fillStyle = 'white';
        ctx.fillText('Tap or Space to Retry', WIDTH / 2, HEIGHT / 2 + 40);
      }

      if (stateRef.current.isWon) {
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#ffcc00';
        ctx.font = 'bold 34px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('YOU WIN!', WIDTH / 2, HEIGHT / 2 - 20);
        ctx.fillStyle = 'white';
        ctx.font = '18px Inter';
        ctx.fillText('ULTIMATE COFFEE MASTER', WIDTH / 2, HEIGHT / 2 + 20);
        ctx.font = '14px Inter';
        ctx.fillText('Click to play again', WIDTH / 2, HEIGHT / 2 + 60);
      }
    };

    update();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') jump();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [jump, spawnPipe]);

  return (
    <div className="flex flex-col items-center bg-[#241a14] p-6 rounded-2xl border border-[#3e2723] shadow-2xl">
      <div className="flex justify-between w-full mb-4 px-4">
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-widest text-orange-200/50 font-bold">Coffee Beans</span>
          <span className="text-2xl font-black text-orange-100">{gameState.beans} <span className="text-sm font-normal opacity-50">/ {BEAN_PER_CUP}</span></span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs uppercase tracking-widest text-orange-200/50 font-bold">Total Cups</span>
          <span className="text-2xl font-black text-amber-400">{gameState.cups} <span className="text-sm font-normal opacity-50 text-white">/ {CUPS_TO_WIN}</span></span>
        </div>
      </div>
      
      <div className="relative group cursor-pointer" onClick={jump}>
        <canvas 
          ref={canvasRef} 
          width={WIDTH} 
          height={HEIGHT} 
          className="rounded-xl border-4 border-[#3e2723] shadow-inner transition-transform group-hover:scale-[1.01]"
        />
        {!gameState.isGameOver && !gameState.isWon && stateRef.current.frame < 10 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl pointer-events-none">
            <div className="text-center">
              <p className="text-white font-bold animate-bounce">TAP OR SPACE TO FLAP</p>
              <p className="text-orange-200 text-sm opacity-80">Collect beans to fill cups!</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-4 w-full">
         <div className="bg-[#1a1008] p-4 rounded-xl flex-1 border border-[#3e2723]">
            <h4 className="text-orange-300 font-bold text-sm mb-1">Goal:</h4>
            <p className="text-xs text-orange-100/70 leading-relaxed">
              Reach 10 cups to win. Each cup requires 20 beans collected from the gaps!
            </p>
         </div>
      </div>
    </div>
  );
};
