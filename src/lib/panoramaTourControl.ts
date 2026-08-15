type PanoramaTourApi = {
  nudge: () => Promise<void>
}

let api: PanoramaTourApi | null = null

export function registerPanoramaTourControl(next: PanoramaTourApi | null) {
  api = next
}

/** Gira un poco la vista 360 durante el tour de Julia. */
export async function nudgePanoramaForTour() {
  if (!api) return false
  try {
    await Promise.race([
      api.nudge(),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 2500)
      }),
    ])
    return true
  } catch {
    return false
  }
}
