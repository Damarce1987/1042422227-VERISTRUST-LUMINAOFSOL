/**
 * LuminaX Bio-Quantum Matrix Core
 * Resilient Client-Side Fetch and Incomplete Stream Parser Utility with Content-Type Verification
 * and Exponential Backoff Retries.
 */

export interface FetchJSONOptions extends RequestInit {
  retries?: number;
  initialDelay?: number;
  factor?: number;
  expectedContentType?: string;
}

export async function fetchJSON<T>(url: string, options: FetchJSONOptions = {}): Promise<T> {
  const {
    retries = 3,
    initialDelay = 500,
    factor = 2,
    expectedContentType = 'application/json',
    ...fetchOptions
  } = options;

  let delay = initialDelay;
  
  const headers = new Headers(options.headers || {});
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json, text/plain, */*');
  }
  fetchOptions.headers = headers;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, fetchOptions);

      // Exponential retries for 429 Rate Limit or 5xx server issues
      if ((response.status === 429 || response.status >= 500) && attempt < retries) {
        console.warn(`[LuminaX Gateway] Request to ${url} returned status ${response.status}. Attempt ${attempt + 1}/${retries + 1}. Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= factor;
        continue;
      }

      // Check Content-Type integrity
      const contentType = response.headers.get('content-type') || '';
      if (expectedContentType && !contentType.includes(expectedContentType)) {
        throw new Error(`Content-Type Integrity Violation: Expected ${expectedContentType}, received ${contentType}`);
      }

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
      }

      // Linear reader of stream to avoid duplicate readings and handle chunks safely
      const reader = response.body?.getReader();
      if (!reader) {
        return await response.json() as T;
      }

      const decoder = new TextDecoder("utf-8");
      let streamData = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        streamData += decoder.decode(value, { stream: true });
      }
      streamData += decoder.decode();

      const parsedData = JSON.parse(streamData) as T;
      return parsedData;

    } catch (error: any) {
      if (attempt === retries) {
        console.warn(`[LuminaX Gateway] Final attempt failed to fetch from ${url}:`, error);
        throw error;
      }
      console.warn(`[LuminaX Gateway] Attempt ${attempt + 1} failed. Retrying...`, error);
      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= factor;
    }
  }

  throw new Error('[LuminaX Gateway] Unknown fetch failure');
}
