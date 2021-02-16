import React, { useCallback, useEffect, useRef, useState } from 'react'
import { appColors } from '../../utils'
import styles from './Pixels.module.css'

const leftPixel = [142, 143, 144, 145, 146, 147, 141, 140, 139, 138, 137, 136, 118, 119, 120, 121, 122, 123, 117, 116, 115, 114, 113, 112, 94, 95, 96, 97, 98, 99, 93, 92, 91, 90, 89, 88, 70, 71, 72, 73, 74, 75]
const rightPixel = [148, 149, 150, 151, 152, 153, 135, 134, 133, 132, 131, 130, 124, 125, 126, 127, 128, 129, 111, 110, 109, 108, 107, 106, 100, 101, 102, 103, 104, 105, 87, 86, 85, 84, 83, 82, 76, 77, 78, 79, 80, 81,]
const centerLine = [69, 68, 67, 66, 65, 64, 63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50]
const bottomPixel = [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

const FreeModePixels = ({
  presetPixels,
  handleSelectPixel,
  showNumber,
  selectable,
  pixelSize,
  showBackgroundColor
}) => {
  const inactiveBgColor = showBackgroundColor ? 'aliceblue' : 'transparent'
  const pixelRef = useRef()
  const pixelCallBack = useCallback((e) => {

  })

  const RenderPixel = ({ data }) => {
    return data.map((num, i) => {
      const activePixel = presetPixels.includes(num)

      return (
        <div
          key={i}
          ref={pixelCallBack}
          className={styles.pixel}
          style={{
            background: activePixel ? appColors.pink : inactiveBgColor,
            color: activePixel ? '#fff' : '',
            width: pixelSize,
            height: pixelSize,
            cursor: selectable ? 'pointer' : 'default'
          }}
          onClick={selectable ? () => handleSelectPixel(num) : null}
        >
          {showNumber && <p>{num}</p>}
        </div>
      )
    })
  }

  return (
    // <div className={styles.overlay}>
    <div className={styles.pixelContainer}>
      <div className={styles.topPixelContainer}>
        <div className={styles.leftPixel}>
          <RenderPixel data={leftPixel} />
        </div>

        <div className={styles.rightPixel}>
          <RenderPixel data={rightPixel} />
        </div>
      </div>

      <div className={styles.centerLine}>
        <RenderPixel data={centerLine} />
      </div>

      <div className={styles.bottomPixelContainer}>
        <div className={styles.bottomPixel}>
          <RenderPixel data={bottomPixel} />
        </div>
      </div>
    </div>
    // </div>
  )
}

export default FreeModePixels
