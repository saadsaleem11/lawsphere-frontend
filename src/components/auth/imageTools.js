// Shrinks a photo so it fits in browser storage.
export function shrinkImage(file, max = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read the image'))
    }
    img.src = url
  })
}

export function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = () => reject(new Error('Could not read the file'))
    r.readAsDataURL(file)
  })
}

// Prepares a licence card upload (image or PDF, up to 2 MB).
export async function prepareLicenceFile(file) {
  if (!file) throw new Error('Choose a file.')
  const isImage = file.type.startsWith('image/')
  const isPdf = file.type === 'application/pdf'
  if (!isImage && !isPdf) throw new Error('Upload a JPG, PNG or PDF file.')
  if (file.size > 2 * 1024 * 1024) throw new Error('The file must be 2 MB or smaller.')
  if (isImage) return { fileName: file.name, fileType: 'image', file: await shrinkImage(file) }
  // Small PDFs are kept; large ones keep only their name in this demo.
  const data = file.size <= 300 * 1024 ? await readAsDataUrl(file) : null
  return { fileName: file.name, fileType: 'pdf', file: data }
}
