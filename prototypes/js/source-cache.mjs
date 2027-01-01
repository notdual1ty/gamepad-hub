const sources = new Map();

export function readSource(path) {
  const url = new URL(path, document.baseURI).href;
  if (!sources.has(url)) {
    sources.set(url, fetch(url).then(response => {
      if (!response.ok) throw new Error("Source unavailable: " + url);
      return response.text();
    }));
  }
  return sources.get(url);
}
