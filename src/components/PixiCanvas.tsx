import { useEffect, useRef } from 'react'
import { Application, Text } from 'pixi.js'

function PixiCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null)
  const appRef = useRef<Application | null>(null)

  useEffect(() => {
    if (!canvasRef.current || appRef.current) return

    const initPixi = async () => {
      // Create Pixi application
      const app = new Application()
      await app.init({
        width: 500,
        height: 500,
        backgroundColor: 0xeeeeee,
      })

      // Append canvas to container
      if (canvasRef.current) {
        canvasRef.current.appendChild(app.canvas)
        appRef.current = app
      }

      // Create centered text
      const text = new Text({
        text: 'Welcome to the canvas',
        style: {
          fontSize: 24,
          fill: 0x000000,
        },
      })

      // Center the text
      text.x = app.screen.width / 2
      text.y = app.screen.height / 2
      text.anchor.set(0.5)

      // Add text to stage
      app.stage.addChild(text)
    }

    initPixi()

    // Cleanup
    return () => {
      if (appRef.current) {
        appRef.current.destroy(true, { children: true })
        appRef.current = null
      }
    }
  }, [])

  return <div ref={canvasRef} />
}

export default PixiCanvas
