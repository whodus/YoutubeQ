import { useState, useEffect } from 'preact/hooks';
import { onYouTubeNavigate } from '@/lib/youtube/navigation';

export function useYouTubeNavigation(): string {
  const [url, setUrl] = useState(location.href);

  useEffect(() => {
    const cleanup = onYouTubeNavigate((newUrl) => {
      setUrl(newUrl);
    });
    return cleanup;
  }, []);

  return url;
}
