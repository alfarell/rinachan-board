import React, { forwardRef, useMemo } from 'react'
import styles from './Pixels.module.css'

const templateColumnNumber = [
  0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19,
  20, 21, 22, 23, 24, 25, 34, 35, 36, 37, 38, 39,
  40, 41, 42, 43, 44, 45, 54, 55, 56, 57, 58, 59,
  60, 61, 62, 63, 64, 65, 74, 75, 76, 77, 78, 79,
  80, 81, 82, 83, 84, 85, 94, 95, 96, 97, 98, 99,
  100, 101, 102, 103, 104, 105, 114, 115, 116, 117, 118, 119,
  120, 121, 122, 123, 124, 125, 134, 135, 136, 137, 138, 139,
  140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159,
  165, 166, 167, 168, 169, 170, 171, 172, 173, 174,
  185, 186, 187, 188, 189, 190, 191, 192, 193, 194,
  205, 206, 207, 208, 209, 210, 211, 212, 213, 214,
  225, 226, 227, 228, 229, 230, 231, 232, 233, 234,
  245, 246, 247, 248, 249, 250, 251, 252, 253, 254
]
const templatePixelNumber = [
  142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153,
  141, 140, 139, 138, 137, 136, 135, 134, 133, 132, 131, 130,
  118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129,
  117, 116, 115, 114, 113, 112, 111, 110, 109, 108, 107, 106,
  94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105,
  93, 92, 91, 90, 89, 88, 87, 86, 85, 84, 83, 82,
  70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81,
  69, 68, 67, 66, 65, 64, 63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50,
  40, 41, 42, 43, 44, 45, 46, 47, 48, 49,
  39, 38, 37, 36, 35, 34, 33, 32, 31, 30,
  20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
  19, 18, 17, 16, 15, 14, 13, 12, 11, 10,
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9
]
const template2PixelNumber = [
  106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 
  105, 104, 103, 102, 101, 100, 123, 122, 121, 120, 119, 118, 
  94, 95, 96, 97, 98, 99, 124, 125, 126, 127, 128, 129, 
  93, 92, 91, 90, 89, 88, 135, 134, 133, 132, 131, 130, 
  82, 83, 84, 85, 86, 87, 136, 137, 138, 139, 140, 141, 
  81, 80, 79, 78, 77, 76, 147, 146, 145, 144, 143, 142,
  70, 71, 72, 73, 74, 75, 148, 149, 150, 151, 152, 153,
  69, 68, 67, 66, 65, 64, 63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50,
  40, 41, 42, 43, 44, 45, 46, 47, 48, 49,
  39, 38, 37, 36, 35, 34, 33, 32, 31, 30,
  20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
  19, 18, 17, 16, 15, 14, 13, 12, 11, 10,
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9
]

const maxRow = 13
const maxColumn = 20

const generatePixels = () => {
  const pixels = []
  for (let i = 0; i < maxRow; i++) {

    for (let j = 0; j < maxColumn; j++) {
      let num

      i % 2 === 0
        ? num = maxColumn * i + j
        : num = (maxColumn * i - 1) + (maxColumn - j)

      pixels.push(num)
    }
  }

  return pixels
}

const Pixels = ({
  presetPixels,
  handleSelectPixel,
  showNumber,
  selectable,
  showBackgroundColor,
  fullSize,
  thumbnailMode,
}, ref) => {
  const pixels = useMemo(() => generatePixels(), [])

  const renderPixel = () => {
    let col = 0

    return pixels.map(pixel => {
      let templateNum = ''

      if (templateColumnNumber.includes(pixel)) {
        templateNum = template2PixelNumber[col]

        col++
      }

      const checkSelected = fullSize
        ? presetPixels.includes(pixel)
        : presetPixels.includes(templateNum)

      return (
        <div
          key={pixel}
          className={`
            ${styles.pixel} 
            ${checkSelected ? styles.activePixel : ''}
            ${showBackgroundColor && !checkSelected ? styles.inactivePixel : ''} 
            `}
          style={{
            cursor: selectable
              ? (fullSize ? 'pointer' : (templateNum !== '' ? 'pointer' : ''))
              : '',
            opacity: thumbnailMode ? 1 : (!fullSize && templateNum === '' ? 0.3 : 1)
          }}
          onClick={!selectable || (!fullSize && templateNum === '')
            ? null
            : () => handleSelectPixel(fullSize ? pixel : templateNum)
          }
        >
          {showNumber && (fullSize ? pixel : templateNum)}
        </div>
      )
    })
  }

  return (
    <div
      ref={ref}
      className={styles.pixelContainer}
    >
      {renderPixel()}
    </div>
  )
}

export default forwardRef(Pixels)