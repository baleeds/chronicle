import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import { Application, Text, Graphics } from 'pixi.js'
import { Viewport } from 'pixi-viewport'

interface PixiCanvasProps {
  onZoomChange?: (scale: number) => void
}

export interface PixiCanvasRef {
  zoomIn: () => void
  zoomOut: () => void
  resetZoom: () => void
}

const PixiCanvas = forwardRef<PixiCanvasRef, PixiCanvasProps>(({ onZoomChange }, ref) => {
  const canvasRef = useRef<HTMLDivElement>(null)
  const appRef = useRef<Application | null>(null)
  const viewportRef = useRef<Viewport | null>(null)
  const textRef = useRef<Text | null>(null)

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (viewportRef.current) {
        const newScale = Math.min(viewportRef.current.scale.x + 0.25, 5)
        viewportRef.current.setZoom(newScale, true)
      }
    },
    zoomOut: () => {
      if (viewportRef.current) {
        const newScale = Math.max(viewportRef.current.scale.x - 0.25, 0.25)
        viewportRef.current.setZoom(newScale, true)
      }
    },
    resetZoom: () => {
      if (viewportRef.current && textRef.current) {
        viewportRef.current.setZoom(1, true)
        viewportRef.current.moveCenter(1000, 1000)
        textRef.current.scale.set(1)
      }
    },
  }))

  useEffect(() => {
    if (!canvasRef.current) return

    // Check if canvas already has children (already initialized)
    if (canvasRef.current.children.length > 0) return

    let preventZoomHandler: ((e: WheelEvent) => void) | null = null

    const initPixi = async () => {
      // Create Pixi application
      const app = new Application()
      await app.init({
        width: 500,
        height: 500,
        backgroundColor: 0xeeeeee,
      })

      // Double-check container is still empty after async init
      if (!canvasRef.current || canvasRef.current.children.length > 0) {
        app.destroy(true)
        return
      }

      // Append canvas to container
      canvasRef.current.appendChild(app.canvas)
      appRef.current = app

      // Prevent default touch behaviors on canvas to allow pinch gestures
      app.canvas.style.touchAction = 'none'

      // Prevent browser zoom on wheel/trackpad gestures
      preventZoomHandler = (e: WheelEvent) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault()
        }
      }
      app.canvas.addEventListener('wheel', preventZoomHandler, { passive: false })

      // Create viewport with 2000x2000 world size and 500x500 screen size
      const viewport = new Viewport({
        screenWidth: 500,
        screenHeight: 500,
        worldWidth: 2000,
        worldHeight: 2000,
        events: app.renderer.events,
      })

      app.stage.addChild(viewport)
      viewportRef.current = viewport

      // Enable drag, pinch, and wheel for panning and zooming
      // Set clampWheel to false to allow tracking outside canvas bounds
      // Increase pinch sensitivity with percent parameter (default is 1)
      viewport
          .drag({ clampWheel: true })
          .pinch({ percent: 2 })
          .wheel({ percent: 2 })

      // Center the viewport on the middle of the world
      viewport.moveCenter(1000, 1000)

      // Draw green circle at center of world (1000, 1000)
      const circle = new Graphics()
      circle.circle(1000, 1000, 50)
      circle.fill(0x00ff00)
      viewport.addChild(circle)

      // Create text at center of world
      const text = new Text({
        text: 'Welcome to the canvas',
        style: {
          fontSize: 24,
          fill: 0x000000,
        },
      })

      text.x = 1000
      text.y = 1000
      text.anchor.set(0.5)
      textRef.current = text

      viewport.addChild(text)

      // Handle zoom changes to keep text size constant
      viewport.on('zoomed', () => {
        const scale = viewport.scale.x
        if (textRef.current) {
          textRef.current.scale.set(1 / scale)
        }
        onZoomChange?.(scale)
      })
    }

    initPixi()

    // Cleanup
    return () => {
      if (appRef.current) {
        if (preventZoomHandler) {
          appRef.current.canvas.removeEventListener('wheel', preventZoomHandler)
        }
        appRef.current.destroy(true, { children: true })
        appRef.current = null
      }
    }
  }, [onZoomChange])

  return <div ref={canvasRef} />
})

PixiCanvas.displayName = 'PixiCanvas'

export default PixiCanvas
