import { useState } from 'react'

const usePixelTool = () => {
  const [activeSetting, setActiveSetting] = useState([])
  const [showPreview, setShowPreview] = useState(false)
  const [showActionPixel, setShowActionPixel] = useState(false)
  const [result, setResult] = useState([])
  const [showNumber, setShowNumber] = useState(true)

  return {
    activeSetting,
    setActiveSetting,
    showPreview,
    setShowPreview,
    showActionPixel,
    setShowActionPixel,
    result,
    setResult,
    showNumber,
    setShowNumber
  }
}

export default usePixelTool
