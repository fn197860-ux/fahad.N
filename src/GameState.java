import java.util.*;

public class GameState {
    private List<int[]> snake;
    private int[] food;
    private int score;
    private String direction;
    private String nextDirection;
    private boolean gameRunning;
    private boolean gamePaused;
    private int gridWidth = 40;
    private int gridHeight = 30;
    private Random random;

    public GameState() {
        this.random = new Random();
        reset();
    }

    public void reset() {
        snake = new ArrayList<>();
        snake.add(new int[]{20, 15});
        direction = "right";
        nextDirection = "right";
        score = 0;
        gameRunning = true;
        gamePaused = false;
        spawnFood();
    }

    public void changeDirection(String newDirection) {
        if (gameRunning && !gamePaused) {
            // Prevent snake from going directly backwards
            if ((direction.equals("right") && !newDirection.equals("left")) ||
                (direction.equals("left") && !newDirection.equals("right")) ||
                (direction.equals("up") && !newDirection.equals("down")) ||
                (direction.equals("down") && !newDirection.equals("up"))) {
                nextDirection = newDirection;
            }
        }
    }

    public void update() {
        if (!gameRunning || gamePaused) return;

        direction = nextDirection;
        int[] head = snake.get(0);
        int[] newHead = getNewHead(head);

        // Check collision with walls
        if (newHead[0] < 0 || newHead[0] >= gridWidth || newHead[1] < 0 || newHead[1] >= gridHeight) {
            gameRunning = false;
            return;
        }

        // Check collision with self
        for (int[] segment : snake) {
            if (segment[0] == newHead[0] && segment[1] == newHead[1]) {
                gameRunning = false;
                return;
            }
        }

        snake.add(0, newHead);

        // Check collision with food
        if (newHead[0] == food[0] && newHead[1] == food[1]) {
            score += 10;
            spawnFood();
        } else {
            snake.remove(snake.size() - 1);
        }
    }

    private int[] getNewHead(int[] head) {
        int[] newHead = new int[2];
        newHead[0] = head[0];
        newHead[1] = head[1];

        switch (direction) {
            case "up":
                newHead[1]--;
                break;
            case "down":
                newHead[1]++;
                break;
            case "left":
                newHead[0]--;
                break;
            case "right":
                newHead[0]++;
                break;
        }

        return newHead;
    }

    private void spawnFood() {
        boolean validPosition = false;
        while (!validPosition) {
            food = new int[]{random.nextInt(gridWidth), random.nextInt(gridHeight)};
            validPosition = true;
            for (int[] segment : snake) {
                if (segment[0] == food[0] && segment[1] == food[1]) {
                    validPosition = false;
                    break;
                }
            }
        }
    }

    public String toJSON() {
        StringBuilder json = new StringBuilder();
        json.append("{");
        json.append("\"score\":").append(score).append(",");
        json.append("\"gameRunning\":").append(gameRunning).append(",");
        json.append("\"gamePaused\":").append(gamePaused).append(",");
        json.append("\"snake\":[")
;

        for (int i = 0; i < snake.size(); i++) {
            if (i > 0) json.append(",");
            int[] segment = snake.get(i);
            json.append("[").append(segment[0]).append(",").append(segment[1]).append("]");
        }

        json.append("],");
        json.append("\"food\":[\")
.append(food[0]).append(",").append(food[1]).append("],");
        json.append("\"gridWidth\":").append(gridWidth).append(",");
        json.append("\"gridHeight\":").append(gridHeight);
        json.append("}");

        return json.toString();
    }

    public boolean isGameRunning() {
        return gameRunning;
    }

    public void pauseGame() {
        gamePaused = !gamePaused;
    }

    public List<int[]> getSnake() {
        return snake;
    }

    public int[] getFood() {
        return food;
    }

    public int getScore() {
        return score;
    }
}
