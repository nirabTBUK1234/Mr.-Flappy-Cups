
export const generatePythonCode = (customTitle: string = "Coffee Flap") => {
  return `import tkinter as tk
import random

# Game Constants
WIDTH = 400
HEIGHT = 600
GRAVITY = 0.5
JUMP_STRENGTH = -8
PIPE_SPEED = 3
PIPE_GAP = 160
BEAN_SPAWN_CHANCE = 0.3
WIN_CUPS = 10
BEANS_PER_CUP = 20

class CoffeeFlap:
    def __init__(self, root):
        self.root = root
        self.root.title("${customTitle}")
        
        self.canvas = tk.Canvas(root, width=WIDTH, height=HEIGHT, bg="#3d2b1f", highlightthickness=0)
        self.canvas.pack()

        # Game State
        self.mug_y = HEIGHT // 2
        self.mug_v = 0
        self.pipes = []
        self.beans = []
        self.score_beans = 0
        self.score_cups = 0
        self.running = True
        self.won = False

        # Controls
        self.root.bind("<space>", self.jump)
        self.root.bind("<r>", self.reset)

        self.spawn_pipe()
        self.update()

    def jump(self, event=None):
        if self.running and not self.won:
            self.mug_v = JUMP_STRENGTH
        elif not self.running or self.won:
            self.reset()

    def spawn_pipe(self):
        pipe_h = random.randint(100, HEIGHT - PIPE_GAP - 100)
        pipe_data = {
            "x": WIDTH,
            "top": pipe_h,
            "bottom": pipe_h + PIPE_GAP,
            "passed": False
        }
        self.pipes.append(pipe_data)
        
        if random.random() < BEAN_SPAWN_CHANCE:
            self.beans.append({
                "x": WIDTH + 50,
                "y": pipe_h + PIPE_GAP // 2,
                "collected": False
            })

    def reset(self, event=None):
        self.mug_y = HEIGHT // 2
        self.mug_v = 0
        self.pipes = []
        self.beans = []
        self.score_beans = 0
        self.score_cups = 0
        self.running = True
        self.won = False
        self.spawn_pipe()
        self.update()

    def update(self):
        if not self.running or self.won:
            return

        self.mug_v += GRAVITY
        self.mug_y += self.mug_v

        for p in self.pipes:
            p["x"] -= PIPE_SPEED
        
        for b in self.beans:
            b["x"] -= PIPE_SPEED

        self.pipes = [p for p in self.pipes if p["x"] > -50]
        self.beans = [b for b in self.beans if b["x"] > -50]

        if not self.pipes or self.pipes[-1]["x"] < WIDTH - 200:
            self.spawn_pipe()

        if self.mug_y < 0 or self.mug_y > HEIGHT:
            self.running = False

        for p in self.pipes:
            if (100 < p["x"] + 50 and 135 > p["x"] and 
                (self.mug_y < p["top"] or self.mug_y + 30 > p["bottom"])):
                self.running = False
            
            if not p["passed"] and p["x"] < 100:
                p["passed"] = True

        for b in self.beans:
            if not b["collected"]:
                if (100 < b["x"] + 15 and 135 > b["x"] - 15 and
                    self.mug_y < b["y"] + 15 and self.mug_y + 30 > b["y"] - 15):
                    b["collected"] = True
                    self.score_beans += 1
                    if self.score_beans >= BEANS_PER_CUP:
                        self.score_beans = 0
                        self.score_cups += 1
                        if self.score_cups >= WIN_CUPS:
                            self.won = True

        self.draw()
        self.root.after(20, self.update)

    def draw(self):
        self.canvas.delete("all")
        
        self.canvas.create_text(WIDTH//2, HEIGHT//2, text="☕", font=("Arial", 100), fill="#4d3b2f")

        for p in self.pipes:
            self.canvas.create_rectangle(p["x"], 0, p["x"]+50, p["top"], fill="#5d4037", outline="#2d1d16")
            self.canvas.create_rectangle(p["x"], p["bottom"], p["x"]+50, HEIGHT, fill="#5d4037", outline="#2d1d16")

        for b in self.beans:
            if not b["collected"]:
                self.canvas.create_oval(b["x"]-10, b["y"]-10, b["x"]+10, b["y"]+10, fill="#3e2723", outline="#1b0000")

        # Draw Mug-Bird (Flying right, so face is on the right side)
        x, y = 100, self.mug_y
        # Handle (Left)
        self.canvas.create_arc(x-8, y+5, x+8, y+25, start=90, extent=180, outline="#ffffff", width=3, style=tk.ARC)
        # Body (Mug)
        self.canvas.create_rectangle(x, y, x+35, y+30, fill="#ffffff", outline="#cccccc")
        # Coffee
        self.canvas.create_rectangle(x+2, y+2, x+33, y+8, fill="#6f4e37", outline="")
        # Eye (Right side)
        self.canvas.create_oval(x+25, y+10, x+28, y+13, fill="black")
        # Beak (Right side)
        self.canvas.create_polygon(x+35, y+15, x+45, y+20, x+35, y+25, fill="#ffcc00", outline="#cc9900")
        # Wing (Middle)
        self.canvas.create_arc(x+5, y+12, x+25, y+28, start=0, extent=180, fill="#eeeeee", outline="#cccccc")

        # UI
        self.canvas.create_text(20, 20, anchor="nw", text=f"Beans: {self.score_beans}/{BEANS_PER_CUP}", fill="white", font=("Arial", 12, "bold"))
        self.canvas.create_text(20, 40, anchor="nw", text=f"Cups: {self.score_cups}/{WIN_CUPS}", fill="#d7ccc8", font=("Arial", 14, "bold"))

        if not self.running:
            self.canvas.create_text(WIDTH//2, HEIGHT//2, text="GAME OVER\\nPress SPACE to Restart", fill="red", font=("Arial", 20, "bold"), justify="center")
        
        if self.won:
            self.canvas.create_text(WIDTH//2, HEIGHT//2, text="YOU WIN!\\nCOFFEE MASTER!", fill="#ffcc00", font=("Arial", 24, "bold"), justify="center")

if __name__ == "__main__":
    root = tk.Tk()
    game = CoffeeFlap(root)
    root.mainloop()
`;
};
