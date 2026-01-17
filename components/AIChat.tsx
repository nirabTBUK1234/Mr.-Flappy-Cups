
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Message } from '../types';

export const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I can help you modify your Coffee Flap Python game. Want to change the gravity, add more obstacles, or tweak the win conditions?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      // Fix: Create a new GoogleGenAI instance right before the API call to ensure it uses the latest process.env.API_KEY
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        // Fix: Use simple string for contents as per guidelines
        contents: `The user wants to modify a Python Tkinter Flappy Bird game where the player is a coffee mug and needs to collect beans.
            Current Rules: 20 beans = 1 cup, 10 cups = win.
            User request: ${userMessage}
            Please provide helpful suggestions or code snippets for their request.`,
        config: {
          systemInstruction: 'You are a Python expert specializing in Tkinter and game development. Keep responses concise and focused on the coffee-themed flappy bird game logic.',
        }
      });

      const aiContent = response.text || 'Sorry, I encountered an error processing that.';
      setMessages(prev => [...prev, { role: 'assistant', content: aiContent }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Please check your connection and try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1713] rounded-2xl border border-[#2d241e] overflow-hidden">
      <div className="px-6 py-4 bg-[#281f19] border-b border-[#2d241e] flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
        <h3 className="text-sm font-bold text-orange-100 uppercase tracking-wider">Gemini Dev Assistant</h3>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-2 rounded-xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-orange-600 text-white' 
                : 'bg-[#2d241e] text-orange-50 border border-[#3e2723]'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#2d241e] text-orange-200/50 px-4 py-2 rounded-xl text-xs italic animate-pulse">
              Gemini is thinking...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-[#281f19] border-t border-[#2d241e]">
        <div className="flex gap-2">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask to customize the game..."
            className="flex-1 bg-[#1a1310] border border-[#3e2723] rounded-lg px-4 py-2 text-sm text-orange-100 focus:outline-none focus:border-orange-500/50"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="bg-orange-700 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </div>
      </div>
    </div>
  );
};
