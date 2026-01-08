export const streamAskResponse = async (
  url: string,
  body: any,
  token: string | null,
  signal: AbortSignal,
  onEvent: (event: { type: string; data?: any; trip_id?: string }) => void,
  onDone: () => void,
  onError: (err: any) => void,
) => {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', 'application/json');
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    if (signal) {
      signal.addEventListener('abort', () => xhr.abort());
    }

    let lastProcessedIndex = 0;
    let buffer = '';

    xhr.onprogress = () => {
      const allText = xhr.responseText;
      const newChunk = allText.substring(lastProcessedIndex);
      lastProcessedIndex = allText.length;

      buffer += newChunk;
      const parts = buffer.split('\n');
      buffer = parts.pop() || '';

      for (const line of parts) {
        if (line === '') continue;

        try {
          const cleanLine = line.startsWith('data: ')
            ? line.replace('data: ', '')
            : line;
          if (cleanLine.trim() === '[DONE]') continue;

          const parsedEvent = JSON.parse(cleanLine);
          onEvent(parsedEvent);
        } catch (e) {
          console.warn('JSON Parse Error:', line);
        }
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (buffer.trim() && buffer.trim() !== '[DONE]') {
          try {
            const cleanLine = buffer.startsWith('data: ')
              ? buffer.replace('data: ', '')
              : buffer;
            onEvent(JSON.parse(cleanLine));
          } catch (e) {}
        }
        onDone();
        resolve();
      } else {
        onError(new Error(`Status ${xhr.status}`));
        reject();
      }
    };

    xhr.onerror = e => {
      onError(e);
      reject();
    };
    xhr.onabort = () => resolve();
    xhr.send(JSON.stringify(body));
  });
};
