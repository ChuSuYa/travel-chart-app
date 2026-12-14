import { ref } from 'vue'

const PAGE_SIZE = 20

export function useTripList(listPlans) {
  const list = ref([])
  const loading = ref(false)
  const loadingMore = ref(false)
  const hasMore = ref(false)
  const refresherTriggered = ref(false)
  const initialError = ref(false)
  const loadMoreError = ref(false)

  let nextPage = 1
  let activeRequest = 0

  async function request(status, { reset, refresh = false }) {
    if (!reset && (loading.value || loadingMore.value || !hasMore.value)) return

    // A tab change or refresh supersedes both a top-level load and an append.
    const requestId = ++activeRequest
    if (reset) {
      nextPage = 1
      list.value = []
      hasMore.value = false
      initialError.value = false
    }
    loadMoreError.value = false
    loading.value = reset
    loadingMore.value = !reset
    refresherTriggered.value = refresh
    const page = nextPage

    try {
      const data = await listPlans({ status, page, size: PAGE_SIZE })
      if (requestId !== activeRequest) return

      const records = data?.records ?? data ?? []
      if (!Array.isArray(records)) throw new Error('Invalid trip list response')

      list.value = reset ? records : [...list.value, ...records]
      const total = data?.total
      hasMore.value = Number.isFinite(total) && total >= 0
        ? records.length > 0 && page * PAGE_SIZE < total
        : records.length >= PAGE_SIZE
      nextPage = page + 1
    } catch {
      if (requestId !== activeRequest) return
      if (reset) initialError.value = true
      else loadMoreError.value = true
    } finally {
      if (requestId === activeRequest) {
        loading.value = false
        loadingMore.value = false
        refresherTriggered.value = false
      }
    }
  }

  return {
    list, loading, loadingMore, hasMore, refresherTriggered, initialError, loadMoreError,
    reload: (status, { refresh = false } = {}) => request(status, { reset: true, refresh }),
    loadMore: (status) => request(status, { reset: false })
  }
}
