import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import { Application, Text, Graphics, Container } from 'pixi.js'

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
  const contentRef = useRef<Container | null>(null)
  const textRef = useRef<Text | null>(null)

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (contentRef.current) {
        const newScale = Math.min(contentRef.current.scale.x + 0.25, 5)
        contentRef.current.scale.set(newScale)
        if (textRef.current) {
          textRef.current.scale.set(1 / newScale)
        }
        onZoomChange?.(newScale)
      }
    },
    zoomOut: () => {
      if (contentRef.current) {
        const newScale = Math.max(contentRef.current.scale.x - 0.25, 0.25)
        contentRef.current.scale.set(newScale)
        if (textRef.current) {
          textRef.current.scale.set(1 / newScale)
        }
        onZoomChange?.(newScale)
      }
    },
    resetZoom: () => {
      if (contentRef.current) {
        contentRef.current.scale.set(1)
        if (textRef.current) {
          textRef.current.scale.set(1)
        }
        onZoomChange?.(1)
      }
    },
  }))

  useEffect(() => {
    if (!canvasRef.current) return

    // Check if canvas already has children (already initialized)
    if (canvasRef.current.children.length > 0) return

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

      // Create content container
      const content = new Container()
      content.x = 250
      content.y = 250
      app.stage.addChild(content)
      contentRef.current = content

      // Draw green circle
      const circle = new Graphics()
      circle.circle(0, 0, 50)
      circle.fill(0x00ff00)
      content.addChild(circle)

      // Create centered text
      const text = new Text({
        text: 'Welcome to the canvas',
        style: {
          fontSize: 24,
          fill: 0x000000,
        },
      })

      text.x = 0
      text.y = 0
      text.anchor.set(0.5)
      textRef.current = text

      content.addChild(text)
    }

    initPixi()

    // Cleanup
    return () => {
      if (appRef.current) {
        appRef.current.destroy(true, { children: true })
        appRef.current = null
      }
    }
  }, [onZoomChange])

  return <div ref={canvasRef} />
})

PixiCanvas.displayName = 'PixiCanvas'

export default PixiCanvas
