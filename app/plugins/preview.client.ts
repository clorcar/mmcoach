/**
 * Editor preview: Contentful's "Content preview URL" opens a page with `?preview=<token>`.
 * The token is kept for the tab session and removed from the URL; every page then refetches
 * its data from the Preview API, so drafts replace the prerendered content.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const isPreview = useIsPreview()

  // The router has not resolved the first route yet while plugins run, so read the real URL
  const urlToken = new URLSearchParams(window.location.search).get('preview')
  if (urlToken) setPreviewToken(urlToken)

  if (!getPreviewToken()) return

  isPreview.value = true

  // Not awaited: refreshNuxtData waits for hydration, and hydration waits for these hooks
  const refreshData = () => {
    void nuxtApp.runWithContext(() => refreshNuxtData())
  }

  onNuxtReady(() => {
    if (urlToken) {
      const query = { ...router.currentRoute.value.query }
      delete query.preview
      void router.replace({ query })
    }
    refreshData()
  })
  nuxtApp.hook('page:finish', refreshData)
})
