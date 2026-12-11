/** Valeur différée (recherche avec délai de 300 ms, RECH-03). */
export function useDebouncedRef<T>(source: Ref<T>, delay = 300) {
  const out = ref(source.value) as Ref<T>
  let t: ReturnType<typeof setTimeout>
  watch(source, (v) => {
    clearTimeout(t)
    t = setTimeout(() => { out.value = v }, delay)
  })
  return out
}
