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
    setActiveSetting
  } = pixelTool
  const [savedPresets, setSavedPresets] = useState(() => {
    const savedPreset = localStorage.getItem('saved-presets')

    return savedPreset ? JSON.parse(savedPreset) : []
  })

  useState(() => {
    setActiveSetting(['show-number', 'show-background'])
  }, [])

  useEffect(() => {
    localStorage.setItem('saved-presets', JSON.stringify(savedPresets))
  }, [savedPresets])

  const selectPixel = num => {
    const check = result.includes(num)

    if (check) setResult(val => val.filter(item => item !== num))
    else setResult(val => [...val, num].sort((x, y) => x - y))
  }

  const checkPreset = useCallback(async inPreset => {
    let checkPreset

    checkPreset = await lodash.find(savedPresets, inPreset)
    if (checkPreset) return {
      message: 'Preset with current configuration is already exist',
      code: 'configuration'
    }

    checkPreset = await lodash.find(savedPresets, (preset) => {
      const savedPixel = preset.pixelNumbers.sort((x, y) => x - y).join(',')
      const newPixel = inPreset.pixelNumbers.sort((x, y) => x - y).join(',')

      return savedPixel === newPixel
    })
    if (checkPreset) return {
      message: `Preset with current pixel numbers is already exist, preset name "${checkPreset.presetName}"`,
      code: 'pixel',
    }

    checkPreset = await lodash.find(savedPresets, (item) => item.presetName === inPreset.presetName)
    if (checkPreset) return {
      message: `Preset with name "${checkPreset.presetName}" already exist`,
      code: 'name',
      preset: inPreset
    }

    return inPreset
  }, [savedPresets])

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
      const check = await checkPreset(newPreset)

      if (check && check.message) {
        const error = new Error()
        error.message = check.message
        error.code = check.code
        throw error
      }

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
      checkPreset,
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
