export async function listAudioDevices() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices.filter(d => d.kind === 'audioinput').map(d => ({
      deviceId: d.deviceId,
      label: d.label || `Micrófono ${d.deviceId.slice(0, 8)}...`,
      groupId: d.groupId
    }))
  } catch {
    return []
  }
}

export async function getMicStream(deviceId, channelCount = 2) {
  const constraints = {
    audio: {
      echoCancellation: { exact: false },
      noiseSuppression: { exact: false },
      autoGainControl: { exact: false },
      channelCount: { ideal: channelCount }
    },
    video: false
  }

  if (deviceId && deviceId !== 'default') {
    constraints.audio.deviceId = { exact: deviceId }
  }

  const stream = await navigator.mediaDevices.getUserMedia(constraints)
  return stream
}

export async function getSystemAudioStream() {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    audio: true,
    video: { width: 1, height: 1, frameRate: 1 }
  })

  stream.getVideoTracks().forEach(t => t.stop())

  const audioTrack = stream.getAudioTracks()[0]
  if (!audioTrack) {
    throw new Error('No se capturó audio de la fuente seleccionada')
  }

  return new MediaStream([audioTrack])
}
