import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import { Application, Graphics } from 'pixi.js'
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
      if (viewportRef.current) {
        viewportRef.current.setZoom(1, true)
        viewportRef.current.moveCenter(2500, 250)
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

      // Create viewport with 5000px world width and viewport height
      // Canvas can only pan horizontally
      const viewport = new Viewport({
        screenWidth: 500,
        screenHeight: 500,
        worldWidth: 5000,
        worldHeight: 500,
        events: app.renderer.events,
      })

      app.stage.addChild(viewport)
      viewportRef.current = viewport

      // Enable drag (horizontal only), pinch, and wheel for panning and zooming
      // Set direction to 'x' to only allow horizontal panning
      viewport
        .drag({ direction: 'x', clampWheel: false })
        .pinch({ percent: 2 })
        .wheel({ percent: 2 })

      // Clamp to keep viewport within world boundaries
      viewport.clamp({
        left: 0,
        right: 5000,
        top: 0,
        bottom: 500,
        direction: 'x'
      })

      // Clamp zoom to prevent zooming out beyond world boundaries
      viewport.clampZoom({
        minScale: 0.1,
        maxScale: 1000,
      })

      // Center the viewport on the middle of the world
      viewport.moveCenter(2500, 250)

      // Create timeline layer (6px tall, black line, centered vertically)
      const timelineContainer = new Graphics()
      viewport.addChild(timelineContainer)

      const drawTimeline = () => {
        timelineContainer.clear()

        const scale = viewport.scale.x
        console.log('Scale X', scale);

        // Get the viewport center in world coordinates to always center timeline
        const bounds = viewport.getVisibleBounds()
        const centerY = bounds.y + bounds.height / 2

        // Draw main timeline spanning the full 5000px world (edge to edge)
        // Height adjusted inversely with zoom to always appear 6px
        const timelineHeight = 2 / scale
        timelineContainer.rect(0, centerY - timelineHeight / 2, 5000, timelineHeight)
        timelineContainer.fill(0x000000)

        // Calculate hash interval based on zoom level
        // Goal: hashes should be at least 20px apart in viewport
        const pixelsPerYear = 1 // 5000px / 5000 years
        const scaledPixelsPerYear = pixelsPerYear * scale

        const distanceBetweenHashesToScaleIn = 20;
        let hashInterval = 1 // Default to every year
        if (scaledPixelsPerYear < distanceBetweenHashesToScaleIn / 1000) {
          hashInterval = 1000
        } else if (scaledPixelsPerYear < distanceBetweenHashesToScaleIn/ 100) {
          hashInterval = 100
        } else if (scaledPixelsPerYear < distanceBetweenHashesToScaleIn / 10) {
          hashInterval = 10
        } else {
          hashInterval = 1
        }

        const hashWidth = 2 / scale

        // Calculate fade-in factors for different hash levels
        const threshold1000 = distanceBetweenHashesToScaleIn / 1000
        const threshold100 = distanceBetweenHashesToScaleIn / 100
        const threshold10 = distanceBetweenHashesToScaleIn / 10
        const threshold1 = distanceBetweenHashesToScaleIn / 1

        for (let year = 0; year <= 5000; year += hashInterval) {
          const x = year // 1px = 1 year

          let baseHeight = 10
          let fadeInFactor = 1

          // Determine base height and fade-in factor based on year divisibility
          if (year % 1000 === 0) {
            baseHeight = 20
            fadeInFactor = 1 // Always show 1000-year marks at full height
          } else if (year % 100 === 0) {
            baseHeight = 16
            // Fade in 100-year marks as we zoom from 1000 to 100 interval
            const range = threshold100 - threshold1000
            fadeInFactor = Math.min(1, Math.max(0, (scaledPixelsPerYear - threshold1000) / range))
          } else if (year % 10 === 0) {
            baseHeight = 12
            // Fade in 10-year marks as we zoom from 100 to 10 interval
            const range = threshold10 - threshold100
            fadeInFactor = Math.min(1, Math.max(0, (scaledPixelsPerYear - threshold100) / range))
          } else {
            baseHeight = 10
            // Fade in 1-year marks as we zoom from 10 to 1 interval
            const range = threshold1 - threshold10
            fadeInFactor = Math.min(1, Math.max(0, (scaledPixelsPerYear - threshold10) / range))
          }

          const yearHeight = baseHeight * fadeInFactor
          const viewportHeight = yearHeight / scale

          timelineContainer.rect(
            x - hashWidth / 2,
            centerY - viewportHeight / 2,
            hashWidth,
            viewportHeight
          )
          timelineContainer.fill(0x000000)
        }
      }

      drawTimeline()

      // Redraw timeline when zooming or moving to keep it centered
      viewport.on('zoomed', () => {
        const scale = viewport.scale.x
        drawTimeline()
        onZoomChange?.(scale)
      })

      viewport.on('moved', () => {
        drawTimeline()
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
