export async function readJsonResponse(response) {
  const text = await response.text()
  if (!text.trim()) {
    throw new Error(`The server returned an empty response (HTTP ${response.status}). Please retry.`)
  }

  try {
    return JSON.parse(text)
  } catch {
    if (!response.ok) throw new Error(`The request failed (HTTP ${response.status}). Please retry.`)
    throw new Error('The server returned an invalid response. Please retry.')
  }
}
