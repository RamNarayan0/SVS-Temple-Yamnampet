/**
 * Official YouTube Devotional Soundtrack Controller
 * Embedded Track: "OM Namo Venkatesaya Chanting" (ID: j7ZShX2P9ew)
 * URL: https://www.youtube.com/watch?v=j7ZShX2P9ew
 */

type AudioListener = (isPlaying: boolean) => void;

class YouTubeAudioController {
  private videoId: string = 'j7ZShX2P9ew';
  private isPlayingState: boolean = false;
  private isMutedState: boolean = false;
  private listeners: Set<AudioListener> = new Set();
  private iframeElement: HTMLIFrameElement | null = null;

  public registerIFrame(iframe: HTMLIFrameElement | null) {
    this.iframeElement = iframe;
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.isPlayingState);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(fn => fn(this.isPlayingState));
    window.dispatchEvent(new CustomEvent('temple-audio-change', { detail: { isPlaying: this.isPlayingState } }));
  }

  public isPlaying(): boolean {
    return this.isPlayingState;
  }

  public isMuted(): boolean {
    return this.isMutedState;
  }

  public play() {
    this.isPlayingState = true;
    this.notify();
    if (this.iframeElement?.contentWindow) {
      this.iframeElement.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
    }
  }

  public pause() {
    this.isPlayingState = false;
    this.notify();
    if (this.iframeElement?.contentWindow) {
      this.iframeElement.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
    }
  }

  public toggle() {
    if (this.isPlayingState) {
      this.pause();
    } else {
      this.play();
    }
  }

  public toggleMute() {
    this.isMutedState = !this.isMutedState;
    if (this.iframeElement?.contentWindow) {
      const command = this.isMutedState ? 'mute' : 'unMute';
      this.iframeElement.contentWindow.postMessage(`{"event":"command","func":"${command}","args":""}`, '*');
    }
    this.notify();
  }

  public getVideoId(): string {
    return this.videoId;
  }
}

export const youtubeAudio = new YouTubeAudioController();
