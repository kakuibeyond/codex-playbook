export function downloadCsv(text, {
  Blob: BlobType = globalThis.Blob,
  document: doc = globalThis.document,
  URL: urls = globalThis.URL,
  defer = (callback) => setTimeout(callback, 0),
} = {}) {
  let url;
  let link;
  try {
    const blob = new BlobType([text], { type: 'text/csv;charset=utf-8' });
    url = urls.createObjectURL(blob);
    link = doc.createElement('a');
    link.href = url;
    link.download = 'places.csv';
    doc.body.append(link);
    link.click();
    link.remove();
    // Keep the URL alive until the browser has consumed the click.
    defer(() => urls.revokeObjectURL(url));
  } catch (error) {
    try { link?.remove(); } catch { /* Preserve the original failure. */ }
    try { if (url !== undefined) urls.revokeObjectURL(url); } catch { /* Preserve the original failure. */ }
    throw error;
  }
}
