import { getFile } from "../../../api/client";
import type { Cue } from "./timeline";

/**
 * The voices of one film. They lie in one sound file, one line after the other, and each line
 * is played when it is time for it. The sound goes straight to the speakers, so the page needs
 * no right to play files from anywhere.
 */
export class Voice {
  private readonly film: string;
  private readonly context = new AudioContext();
  private sound: Promise<AudioBuffer> | undefined;
  private playing: AudioBufferSourceNode[] = [];
  /** Counts how often it was asked to speak or to stop. Only the newest wish counts. */
  private order = 0;

  constructor(film: string) {
    this.film = film;
  }

  /** Reads the file once. It fails when the browser doesn't understand it. */
  private load(): Promise<AudioBuffer> {
    this.sound ??= getFile(`/learn/films/${this.film}/voice`)
      .then((file) => file.arrayBuffer())
      .then((data) => this.context.decodeAudioData(data));
    return this.sound;
  }

  /** Speaks everything that comes from this moment on. */
  async speak(cues: readonly Cue[], now: () => number): Promise<void> {
    this.stop();
    const { order } = this;
    const [sound] = await Promise.all([this.load(), this.context.resume()]);
    // Somebody may have stopped it again while the file was read.
    if (order !== this.order) {
      return;
    }
    const begins = now();
    for (const { at, line } of cues) {
      if (!line) {
        continue;
      }
      const length = (line.to - line.from) / 1000;
      const missed = Math.max(0, begins - at);
      if (missed < length) {
        const source = new AudioBufferSourceNode(this.context, { buffer: sound });
        source.connect(this.context.destination);
        const start = this.context.currentTime + Math.max(0, at - begins);
        source.start(start, line.from / 1000 + missed, length - missed);
        this.playing.push(source);
      }
    }
  }

  /** Falls silent, and gives the speakers back. */
  stop(): void {
    this.order += 1;
    for (const source of this.playing) {
      source.stop();
    }
    this.playing = [];
    void this.context.suspend();
  }

  close(): void {
    this.order += 1;
    void this.context.close();
  }
}
