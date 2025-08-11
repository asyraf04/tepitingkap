import React, { useState, useEffect, useCallback } from 'react'
import { Play, Pause, RotateCcw, Trophy, Gamepad2 } from 'lucide-react'

interface Position {
  x: number
  y: number
}

interface GameState {
  snake: Position[]
  food: Position
  direction: string
  gameOver: boolean
  score: number
  isPlaying: boolean
  isPaused: boolean
}

const GRID_SIZE = 20
const INITIAL_SNAKE = [{ x: 10, y: 10 }]
const INITIAL_FOOD = { x: 15, y: 15 }

function App() {
  const [gameState, setGameState] = useState<GameState>({
    snake: INITIAL_SNAKE,
    food: INITIAL_FOOD,
    direction: 'RIGHT',
    gameOver: false,
    score: 0,
    isPlaying: false,
    isPaused: false
  })

  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('snakeHighScore')
    return saved ? parseInt(saved) : 0
  })

  const generateFood = useCallback((snake: Position[]): Position => {
    let newFood: Position
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      }
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y))
    return newFood
  }, [])

  const moveSnake = useCallback(() => {
    if (gameState.gameOver || gameState.isPaused || !gameState.isPlaying) return

    setGameState(prevState => {
      const { snake, food, direction, score } = prevState
      const head = { ...snake[0] }

      // Move head based on direction
      switch (direction) {
        case 'UP':
          head.y -= 1
          break
        case 'DOWN':
          head.y += 1
          break
        case 'LEFT':
          head.x -= 1
          break
        case 'RIGHT':
          head.x += 1
          break
      }

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        return { ...prevState, gameOver: true, isPlaying: false }
      }

      // Check self collision
      if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        return { ...prevState, gameOver: true, isPlaying: false }
      }

      const newSnake = [head, ...snake]

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        const newScore = score + 10
        const newFood = generateFood(newSnake)
        
        // Update high score
        if (newScore > highScore) {
          setHighScore(newScore)
          localStorage.setItem('snakeHighScore', newScore.toString())
        }

        return {
          ...prevState,
          snake: newSnake,
          food: newFood,
          score: newScore
        }
      } else {
        newSnake.pop()
        return {
          ...prevState,
          snake: newSnake
        }
      }
    })
  }, [gameState.gameOver, gameState.isPaused, gameState.isPlaying, generateFood, highScore])

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!gameState.isPlaying || gameState.gameOver) return

    const { direction } = gameState
    
    switch (e.key) {
      case 'ArrowUp':
        if (direction !== 'DOWN') {
          setGameState(prev => ({ ...prev, direction: 'UP' }))
        }
        break
      case 'ArrowDown':
        if (direction !== 'UP') {
          setGameState(prev => ({ ...prev, direction: 'DOWN' }))
        }
        break
      case 'ArrowLeft':
        if (direction !== 'RIGHT') {
          setGameState(prev => ({ ...prev, direction: 'LEFT' }))
        }
        break
      case 'ArrowRight':
        if (direction !== 'LEFT') {
          setGameState(prev => ({ ...prev, direction: 'RIGHT' }))
        }
        break
      case ' ':
        e.preventDefault()
        togglePause()
        break
    }
  }, [gameState.isPlaying, gameState.gameOver, gameState.direction])

  const startGame = () => {
    setGameState({
      snake: INITIAL_SNAKE,
      food: generateFood(INITIAL_SNAKE),
      direction: 'RIGHT',
      gameOver: false,
      score: 0,
      isPlaying: true,
      isPaused: false
    })
  }

  const togglePause = () => {
    if (gameState.isPlaying && !gameState.gameOver) {
      setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }))
    }
  }

  const resetGame = () => {
    setGameState({
      snake: INITIAL_SNAKE,
      food: INITIAL_FOOD,
      direction: 'RIGHT',
      gameOver: false,
      score: 0,
      isPlaying: false,
      isPaused: false
    })
  }

  useEffect(() => {
    const gameInterval = setInterval(moveSnake, 150)
    return () => clearInterval(gameInterval)
  }, [moveSnake])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-100 font-['Inter'] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-cyan-200 to-blue-200 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-gradient-to-r from-indigo-200 to-cyan-200 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
              <Gamepad2 className="w-8 h-8 text-indigo-600" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Snake Game
            </h1>
          </div>
          <p className="text-gray-600 text-lg">Use arrow keys to control the snake. Press space to pause.</p>
        </div>

        {/* Game Stats */}
        <div className="flex justify-center gap-6 mb-8">
          <div className="px-6 py-3 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
            <div className="text-sm text-gray-600 font-medium">Score</div>
            <div className="text-2xl font-bold text-indigo-600">{gameState.score}</div>
          </div>
          <div className="px-6 py-3 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
            <div className="text-sm text-gray-600 font-medium flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              High Score
            </div>
            <div className="text-2xl font-bold text-purple-600">{highScore}</div>
          </div>
        </div>

        {/* Game Container */}
        <div className="flex flex-col items-center">
          <div className="relative">
            {/* Game Board */}
            <div 
              className="grid gap-1 p-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl"
              style={{
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
              }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
                const x = index % GRID_SIZE
                const y = Math.floor(index / GRID_SIZE)
                
                const isSnakeHead = gameState.snake[0]?.x === x && gameState.snake[0]?.y === y
                const isSnakeBody = gameState.snake.slice(1).some(segment => segment.x === x && segment.y === y)
                const isFood = gameState.food.x === x && gameState.food.y === y

                return (
                  <div
                    key={index}
                    className={`w-6 h-6 rounded-lg transition-all duration-150 ${
                      isSnakeHead
                        ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg border-2 border-emerald-300'
                        : isSnakeBody
                        ? 'bg-gradient-to-br from-emerald-300 to-emerald-500 shadow-md'
                        : isFood
                        ? 'bg-gradient-to-br from-red-400 to-red-600 shadow-lg animate-pulse border-2 border-red-300'
                        : 'bg-white/5 border border-white/10'
                    }`}
                  />
                )
              })}
            </div>

            {/* Game Over Overlay */}
            {gameState.gameOver && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm rounded-3xl">
                <div className="text-center p-8 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-2xl">
                  <h2 className="text-3xl font-bold text-gray-800 mb-4">Game Over!</h2>
                  <p className="text-lg text-gray-600 mb-6">Final Score: {gameState.score}</p>
                  <button
                    onClick={startGame}
                    className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    Play Again
                  </button>
                </div>
              </div>
            )}

            {/* Pause Overlay */}
            {gameState.isPaused && gameState.isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm rounded-3xl">
                <div className="text-center p-8 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-2xl">
                  <Pause className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Paused</h2>
                  <p className="text-gray-600">Press space to continue</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-4 mt-8">
            {!gameState.isPlaying ? (
              <button
                onClick={startGame}
                className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Play className="w-5 h-5" />
                Start Game
              </button>
            ) : (
              <button
                onClick={togglePause}
                className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {gameState.isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                {gameState.isPaused ? 'Resume' : 'Pause'}
              </button>
            )}
            
            <button
              onClick={resetGame}
              className="flex items-center gap-2 px-8 py-4 bg-white/20 backdrop-blur-md border border-white/30 text-gray-700 font-semibold rounded-xl hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <RotateCcw className="w-5 h-5" />
              Reset
            </button>
          </div>

          {/* Instructions */}
          <div className="mt-8 p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg max-w-md">
            <h3 className="font-semibold text-gray-800 mb-3">How to Play</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Use arrow keys to control the snake</li>
              <li>• Eat the red food to grow and score points</li>
              <li>• Avoid hitting walls or your own tail</li>
              <li>• Press spacebar to pause/resume</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
