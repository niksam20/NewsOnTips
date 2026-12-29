const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

export function timeAgo(date) {
  const minutes = Math.round((new Date(date) - Date.now()) / 60000)
  if (Number.isNaN(minutes)) return ''
  if (minutes > -60) return relative.format(Math.min(minutes, 0), 'minute')
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), 'hour')
  return relative.format(Math.round(minutes / 60 / 24), 'day')
}

// The provider adds the source to the end of titles: "Headline - CNN".
export function cleanTitle(title, source) {
  const ending = ` - ${source}`
  return source && title.endsWith(ending) ? title.slice(0, -ending.length) : title
}
