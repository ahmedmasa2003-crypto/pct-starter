// Pulls the public video id out of a YouTube link (we only ever store the link).
export function youtubeId(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return match ? match[1] : null;
}

export interface VideoPlayerProps {
  videoId: string;
  title: string;
  // Share of the video really played so far (0-100). Only the web player can
  // report it; the phone player cannot, so there the button is not gated.
  onProgress?: (percent: number) => void;
  // Web only: the video played to its end.
  onEnded?: () => void;
  // Phone only: the video was opened and the viewer came back from it.
  onOpened?: () => void;
}
