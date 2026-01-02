import { useState, useEffect, useCallback } from 'react'

const BOARD_SIZE = 20
const INITIAL_SNAKE = [{ x: 10, y: 10 }]
const INITIAL_FOOD = { x: 15, y: 15 }
const INITIAL_DIRECTION = { x: 0, y: -1 }

function App() {
  const [snake, setSnake] = useState(INITIAL_SNAKE)
  const [food, setFood] = useState(INITIAL_FOOD)
  const [direction, setDirection] = useState(INITIAL_DIRECTION)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [gameStarted, setGameStarted] = useState(false)

  // Generate random food position
  const generateFood = useCallback(() => {
    let newFood
    do {
      newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE)
      }
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y))
    return newFood
  }, [snake])

  // Move snake
  const moveSnake = useCallback(() => {
    if (gameOver || !gameStarted) return

    setSnake(currentSnake => {
      const newSnake = [...currentSnake]
      const head = { ...newSnake[0] }
      
      // Move head in current direction
      head.x += direction.x
      head.y += direction.y

      // Check wall collision
      if (head.x < 0 || head.x >= BOARD_SIZE || head.y < 0 || head.y >= BOARD_SIZE) {
        setGameOver(true)
        return currentSnake
      }

      // Check self collision
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true)
        return currentSnake
      }

      newSnake.unshift(head)

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(prev => prev + 10)
        setFood(generateFood())
      } else {
        newSnake.pop() // Remove tail if no food eaten
      }

      return newSnake
    })
  }, [direction, food, gameOver, gameStarted, generateFood])

  // Handle keyboard input
  const handleKeyPress = useCallback((e) => {
    if (!gameStarted) return

    switch (e.key) {
      case 'ArrowUp':
        if (direction.y !== 1) setDirection({ x: 0, y: -1 })
        break
      case 'ArrowDown':
        if (direction.y !== -1) setDirection({ x: 0, y: 1 })
        break
      case 'ArrowLeft':
        if (direction.x !== 1) setDirection({ x: -1, y: 0 })
        break
      case 'ArrowRight':
        if (direction.x !== -1) setDirection({ x: 1, y: 0 })
        break
    }
  }, [direction, gameStarted])

  // Game loop
  useEffect(() => {
    const gameInterval = setInterval(moveSnake, 150)
    return () => clearInterval(gameInterval)
  }, [moveSnake])

  // Keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  // Start game
  const startGame = () => {
    setSnake(INITIAL_SNAKE)
    setFood(INITIAL_FOOD)
    setDirection(INITIAL_DIRECTION)
    setGameOver(false)
    setScore(0)
    setGameStarted(true)
  }

  // Restart game
  const restartGame = () => {
    setSnake(INITIAL_SNAKE)
    setFood(INITIAL_FOOD)
    setDirection(INITIAL_DIRECTION)
    setGameOver(false)
    setScore(0)
    setGameStarted(false)
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold text-white mb-2">Snake Game</h1>
        <p className="text-gray-300 mb-4">Score: {score}</p>
        
        {!gameStarted && !gameOver && (
          <div className="mb-4">
            <button
              onClick={startGame}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Start Game
            </button>
            <p className="text-gray-400 mt-2 text-sm">Use arrow keys to control the snake</p>
          </div>
        )}

        {gameOver && (
          <div className="mb-4">
            <p className="text-red-400 text-xl mb-2">Game Over!</p>
            <button
              onClick={restartGame}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Restart Game
            </button>
          </div>
        )}
      </div>

      {/* Game Board */}
      <div className="relative">
        <div 
          className="grid gap-1 bg-gray-800 p-4 rounded-lg"
          style={{
            gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`
          }}
        >
          {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, index) => {
            const x = index % BOARD_SIZE
            const y = Math.floor(index / BOARD_SIZE)
            
            // Check if this cell contains snake
            const isSnakeHead = snake[0]?.x === x && snake[0]?.y === y
            const isSnakeBody = snake.slice(1).some(segment => segment.x === x && segment.y === y)
            const isFood = food.x === x && food.y === y

            let cellClass = "w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 rounded-sm"
            
            if (isSnakeHead) {
              cellClass += " bg-green-400"
            } else if (isSnakeBody) {
              cellClass += " bg-green-600"
            } else if (isFood) {
              cellClass += " bg-red-500"
            } else {
              cellClass += " bg-gray-700"
            }

            return (
              <div
                key={index}
                className={cellClass}
              />
            )
          })}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-6 text-center">
        <p className="text-gray-400 text-sm">
          🐍 Eat the red food to grow • Avoid walls and yourself
        </p>
      </div>
    </div>
  )
}

export default App