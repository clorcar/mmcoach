/**
 * Editor preview: Contentful's "Content preview URL" opens a page with `?preview=<token>`.
 * The token is kept for the tab session and removed from the URL; every page then refetches
 * its data from the Preview API, so drafts replace the prerendered content.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const isPreview = useIsPreview()

  // The router has not resolved the first route yet while plugins run, so read the real URL
  const url = new URL(window.location.href)
  const urlToken = url.searchParams.get('preview')
  if (urlToken) setPreviewToken(urlToken)

  if (!getPreviewToken()) return

  isPreview.value = true

  // Not awaited: refreshNuxtData waits for hydration, and hydration waits for these hooks
  const refreshData = () => {
    void nuxtApp.runWithContext(() => refreshNuxtData())
  }

  onNuxtReady(() => {
    if (urlToken) {
      // Not router.replace: a navigation would trigger a second refresh
      url.searchParams.delete('preview')
      window.history.replaceState(window.history.state, '', url)
    }
    refreshData()
    nuxtApp.hook('page:finish', refreshData)
  })
})
