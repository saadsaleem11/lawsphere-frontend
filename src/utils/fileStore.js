// Files picked in this browser session, kept so they can be opened again without a backend.
// Only the file's name and size are saved in the case file; the file itself lives here until the page reloads.
const store = new Map()

export const keepFile = (key, file) => {
  if (!file || typeof URL === 'undefined' || !URL.createObjectURL) return
  const old = store.get(key)
  if (old) URL.revokeObjectURL(old.url)
  store.set(key, { url: URL.createObjectURL(file), type: file.type || '' })
}
export const fileFor = (key) => store.get(key) || null
