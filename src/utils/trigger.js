export function findTriggerPoint(data, level, slope) {
  if (!data || data.length < 2) return -1

  const threshold = level

  if (slope === 'rising') {
    for (let i = 1; i < data.length; i++) {
      if (data[i - 1] <= threshold && data[i] >= threshold) {
        return i
      }
    }
  } else {
    for (let i = 1; i < data.length; i++) {
      if (data[i - 1] >= threshold && data[i] <= threshold) {
        return i
      }
    }
  }

  return -1
}
