/**
 * Debug event emitter for the global debug overlay
 * Components can use these functions to broadcast their state to the debug panel
 */

export function emitDebugFormUpdate(data: Record<string, any>) {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    window.dispatchEvent(new CustomEvent('debugFormUpdate', {
      detail: data
    }))
  }
}

export function emitDebugStepChange(stepId: string) {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    window.dispatchEvent(new CustomEvent('debugStepChange', {
      detail: { stepId }
    }))
  }
}

export function emitDebugSelection(label: string, dbField: string, value: any, imagePath?: string) {
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    const debugData: any = { [dbField]: value }
    if (imagePath) {
      debugData[`${dbField}_image`] = imagePath
    }
    
    // Also emit to console for immediate feedback
    console.log(`[Debug] ${label}:`, {
      display: label,
      database: `${dbField}: ${value}`,
      image: imagePath || 'none'
    })
    
    emitDebugFormUpdate(debugData)
  }
}