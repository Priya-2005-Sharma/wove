const TYPES = /^image\/(jpeg|png|webp|avif|gif)$/
const MAX_MEGABYTES = 12
const MIN_PIXELS = 300

const DAMAGED = {
  title: 'That file didn’t open.',
  text: 'It may be damaged. Try another photo.',
}

// What is wrong with a file before it is opened: { title, text }, or null.
export function checkFile({ type, name, size }) {
  if (!TYPES.test(type)) {
    return {
      title: /hei[cf]/i.test(type + name)
        ? 'This browser can’t open HEIC.'
        : 'That isn’t a photo.',
      text: 'Choose a JPG, PNG or WebP.',
    }
  }
  if (size > MAX_MEGABYTES * 1e6) {
    return {
      title: `That photo is ${Math.ceil(size / 1e6)} MB.`,
      text: `Choose one under ${MAX_MEGABYTES} MB.`,
    }
  }
  return null
}

// The same, once the size of the picture is known.
export function checkSize(width, height) {
  if (Math.min(width, height) >= MIN_PIXELS) return null
  return {
    title: `That photo is only ${width} × ${height}.`,
    text: `It needs at least ${MIN_PIXELS} pixels each way.`,
  }
}

/*
  Opens a photo, without sending it anywhere or changing it. Gives { photo } or
  { problem }. The photo is an address that only works in this browser tab,
  until the page reloads or forgetPhoto is called.
*/
export async function readPhoto(file) {
  const problem = checkFile(file)
  if (problem) return { problem }

  const photo = URL.createObjectURL(file)
  const image = new Image()
  image.src = photo
  try {
    await image.decode()
  } catch {
    forgetPhoto(photo)
    return { problem: DAMAGED }
  }
  const tooSmall = checkSize(image.naturalWidth, image.naturalHeight)
  if (tooSmall) {
    forgetPhoto(photo)
    return { problem: tooSmall }
  }
  return { photo }
}

// Frees the memory of a photo that is not kept.
export function forgetPhoto(photo) {
  if (photo) URL.revokeObjectURL(photo)
}
