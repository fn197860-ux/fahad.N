import pygame
import random
import sys
from config import *
from collections import deque

class SnakeGame:
    def __init__(self):
        pygame.init()
        self.screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
        pygame.display.set_caption("Snake Game 🐍")
        self.clock = pygame.time.Clock()
        self.font = pygame.font.Font(None, 36)
        self.small_font = pygame.font.Font(None, 24)
        
        self.reset_game()
        
    def reset_game(self):
        """Initialize or reset game state"""
        self.snake = deque([(INITIAL_X, INITIAL_Y)])
        self.direction = (1, 0)  # Moving right
        self.next_direction = (1, 0)
        self.food = self.spawn_food()
        self.score = 0
        self.game_state = GAME_RUNNING
        self.speed = FPS
        
    def spawn_food(self):
        """Generate food at a random location not occupied by snake"""
        while True:
            x = random.randint(0, (SCREEN_WIDTH // GRID_SIZE) - 1)
            y = random.randint(0, (SCREEN_HEIGHT // GRID_SIZE) - 1)
            if (x, y) not in self.snake:
                return (x, y)
    
    def handle_input(self):
        """Handle keyboard input"""
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                return False
            
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_q:
                    return False
                elif event.key == pygame.K_SPACE:
                    if self.game_state == GAME_RUNNING:
                        self.game_state = GAME_PAUSED
                    elif self.game_state == GAME_PAUSED:
                        self.game_state = GAME_RUNNING
                elif event.key == pygame.K_r and self.game_state == GAME_OVER:
                    self.reset_game()
                    return True
                
                # Direction controls
                if self.game_state == GAME_RUNNING:
                    if event.key in (pygame.K_UP, pygame.K_w):
                        if self.direction[1] == 0:  # Can't reverse into itself
                            self.next_direction = (0, -1)
                    elif event.key in (pygame.K_DOWN, pygame.K_s):
                        if self.direction[1] == 0:
                            self.next_direction = (0, 1)
                    elif event.key in (pygame.K_LEFT, pygame.K_a):
                        if self.direction[0] == 0:
                            self.next_direction = (-1, 0)
                    elif event.key in (pygame.K_RIGHT, pygame.K_d):
                        if self.direction[0] == 0:
                            self.next_direction = (1, 0)
        
        return True
    
    def update(self):
        """Update game state"""
        if self.game_state != GAME_RUNNING:
            return
        
        self.direction = self.next_direction
        head_x, head_y = self.snake[0]
        new_head = (head_x + self.direction[0], head_y + self.direction[1])
        
        # Check wall collision
        if (new_head[0] < 0 or new_head[0] >= SCREEN_WIDTH // GRID_SIZE or
            new_head[1] < 0 or new_head[1] >= SCREEN_HEIGHT // GRID_SIZE):
            self.game_state = GAME_OVER
            return
        
        # Check self collision
        if new_head in self.snake:
            self.game_state = GAME_OVER
            return
        
        self.snake.appendleft(new_head)
        
        # Check food collision
        if new_head == self.food:
            self.score += 10
            self.food = self.spawn_food()
            # Increase speed slightly (cap at 20 FPS)
            self.speed = min(20, self.speed + 0.5)
        else:
            self.snake.pop()
    
    def draw(self):
        """Draw game graphics"""
        self.screen.fill(BLACK)
        
        # Draw snake
        for i, (x, y) in enumerate(self.snake):
            rect = pygame.Rect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE, GRID_SIZE)
            if i == 0:  # Head
                pygame.draw.rect(self.screen, DARK_GREEN, rect)
                pygame.draw.rect(self.screen, GREEN, rect, 2)
            else:  # Body
                pygame.draw.rect(self.screen, GREEN, rect)
        
        # Draw food
        food_x, food_y = self.food
        food_rect = pygame.Rect(food_x * GRID_SIZE, food_y * GRID_SIZE, GRID_SIZE, GRID_SIZE)
        pygame.draw.rect(self.screen, RED, food_rect)
        pygame.draw.circle(self.screen, YELLOW, 
                          (food_x * GRID_SIZE + GRID_SIZE // 2, 
                           food_y * GRID_SIZE + GRID_SIZE // 2), 
                          GRID_SIZE // 4)
        
        # Draw score
        score_text = self.font.render(f"Score: {self.score}", True, WHITE)
        self.screen.blit(score_text, (10, 10))
        
        # Draw game state messages
        if self.game_state == GAME_PAUSED:
            pause_text = self.font.render("PAUSED", True, YELLOW)
            pause_rect = pause_text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2))
            self.screen.blit(pause_text, pause_rect)
            
            resume_text = self.small_font.render("Press SPACE to resume", True, WHITE)
            resume_rect = resume_text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2 + 40))
            self.screen.blit(resume_text, resume_rect)
        
        elif self.game_state == GAME_OVER:
            game_over_text = self.font.render("GAME OVER", True, RED)
            game_over_rect = game_over_text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2 - 40))
            self.screen.blit(game_over_text, game_over_rect)
            
            final_score_text = self.small_font.render(f"Final Score: {self.score}", True, WHITE)
            final_score_rect = final_score_text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2 + 20))
            self.screen.blit(final_score_text, final_score_rect)
            
            restart_text = self.small_font.render("Press R to restart or Q to quit", True, WHITE)
            restart_rect = restart_text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2 + 60))
            self.screen.blit(restart_text, restart_rect)
        
        # Draw controls hint
        if self.game_state == GAME_RUNNING:
            controls_text = self.small_font.render("Arrow Keys/WASD: Move | SPACE: Pause | Q: Quit", True, GRAY)
            self.screen.blit(controls_text, (10, SCREEN_HEIGHT - 30))
        
        pygame.display.flip()
    
    def run(self):
        """Main game loop"""
        running = True
        while running:
            running = self.handle_input()
            self.update()
            self.draw()
            self.clock.tick(int(self.speed))
        
        pygame.quit()
        sys.exit()

if __name__ == "__main__":
    game = SnakeGame()
    game.run()
