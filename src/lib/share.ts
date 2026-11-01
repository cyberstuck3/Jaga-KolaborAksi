/** Web Share bila tersedia, selain itu salin ke clipboard. */
export async function shareOrCopy(title: string, text: string, url?: string): Promise<'shared' | 'copied' | 'cancelled'> {
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url })
      return 'shared'
    }
    await navigator.clipboard.writeText(url ? `${text} ${url}` : text)
    return 'copied'
  } catch {
    return 'cancelled'
  }
}

/** Tautan undangan tim yang dibuka `/tim/gabung/:kode`. */
export const inviteUrl = (inviteCode: string) => `${window.location.origin}/tim/gabung/${inviteCode}`
