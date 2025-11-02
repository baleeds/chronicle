import { useRef, useState } from 'react'
import PixiCanvas, { PixiCanvasRef } from '../components/PixiCanvas'

function Home() {
  const [zoomLevel, setZoomLevel] = useState(1)
  const canvasRef = useRef<PixiCanvasRef>(null)

  const handleZoomIn = () => {
    canvasRef.current?.zoomIn()
  }

  const handleZoomOut = () => {
    canvasRef.current?.zoomOut()
  }

  const handleZoomReset = () => {
    canvasRef.current?.resetZoom()
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Chronicle</h1>
      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        <PixiCanvas ref={canvasRef} onZoomChange={setZoomLevel} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button onClick={handleZoomIn} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            Zoom In (+)
          </button>
          <button onClick={handleZoomOut} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            Zoom Out (-)
          </button>
          <button onClick={handleZoomReset} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            Reset
          </button>
          <div style={{ marginTop: '10px', fontSize: '14px' }}>
            Zoom: {zoomLevel.toFixed(2)}x
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
