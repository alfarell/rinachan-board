import React, { createContext, useCallback, useEffect, useState } from 'react'
import lodash from 'lodash'
import { v4 as uuidv4 } from 'uuid'
import { usePixelTool } from '../../hooks'
import { logEvent } from '../../services/analytics'

export const PixelContext = createContext()

const PixelProvider = ({ children }) => {
  const pixelTool = usePixelTool()
  const {
    result,
    setResult,
  } = pixelTool
  const [savedPresets, setSavedPresets] = useState(() => {
    const savedPreset = localStorage.getItem('saved-presets')

    return savedPreset ? JSON.parse(savedPreset) : []
  })

  useEffect(() => {
    localStorage.setItem('saved-presets', JSON.stringify(savedPresets))
  }, [savedPresets])

  const selectPixel = num => {
    const check = result.includes(num)

    if (check) setResult(val => val.filter(item => item !== num))
    else setResult(val => [...val, num].sort((x, y) => x - y))
  }

  const addPreset = async (presetName, mode) => {
    if (!presetName) throw Error('Please fill the preset name')

    const newPreset = {
      id: uuidv4(),
      presetName,
      fullSizeMode: mode,
      pixelNumbers: result,
      presetLength: result.length
    }

    if (savedPresets) {
      let checkPreset

      checkPreset = await lodash.find(savedPresets, newPreset)
      if (checkPreset) throw Error(`Preset with current configuration is already exist`)

      checkPreset = await lodash.find(savedPresets, (preset) => {
        const savedPixel = preset.pixelNumbers.sort((x, y) => x - y).join(',')
        const newPixel = newPreset.pixelNumbers.sort((x, y) => x - y).join(',')

        return savedPixel === newPixel
      })
      if (checkPreset) throw Error(`Preset with current pixel numbers is already exist, preset name "${checkPreset.presetName}"`)

      checkPreset = await lodash.find(savedPresets, (preset) => preset.presetName === newPreset.presetName)
      if (checkPreset) throw Error(`Preset with name "${checkPreset.presetName}" already exist`)

      setSavedPresets([...savedPresets, newPreset])
      return newPreset
    }

    setSavedPresets([newPreset])
    return newPreset
  }

  const loadPreset = useCallback(presetIndex => {
    setResult(savedPresets[presetIndex].pixelNumbers)
  }, [savedPresets, setResult])

  const editPreset = (presetIndex, newPreset) => {
    const newPresets = savedPresets
    newPreset[presetIndex] = newPreset
    setSavedPresets(newPresets)

    logEvent('edit_preset', {
      presetName: newPreset.presetName,
      fullSizeMode: newPreset.fullSizeMode,
      presetLength: newPreset.presetLength
    })
  }

  const deletePreset = presetId => {
    setSavedPresets(presets => presets.filter(({ id }) => id !== presetId))

    logEvent('delete_preset')
    return 'deleted'
  }

  const deleteAllPreset = () => {
    setSavedPresets([])

    logEvent('delete_all_preset')
  }

  return (
    <PixelContext.Provider value={{
      pixelTool,
      savedPresets,
      setSavedPresets,
      selectPixel,
      addPreset,
      loadPreset,
      editPreset,
      deletePreset,
      deleteAllPreset,
    }}>
      {children}
    </PixelContext.Provider>
  )
}

export default PixelProvider
