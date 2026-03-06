export class AudioEngine {
	private context: AudioContext | null = null;
	private gainNode: GainNode | null = null;
	private buffers: Map<string, AudioBuffer> = new Map();

	private ensureContext(): AudioContext {
		if (!this.context) {
			this.context = new AudioContext();
			this.gainNode = this.context.createGain();
			this.gainNode.connect(this.context.destination);
		}
		return this.context;
	}

	async loadClip(id: string, blob: Blob): Promise<void> {
		const ctx = this.ensureContext();
		const arrayBuffer = await blob.arrayBuffer();
		const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
		this.buffers.set(id, audioBuffer);
	}

	play(id: string, onEnded?: () => void): void {
		const buffer = this.buffers.get(id);
		if (!buffer) return;

		const ctx = this.ensureContext();
		if (ctx.state === 'suspended') {
			ctx.resume();
		}

		const source = ctx.createBufferSource();
		source.buffer = buffer;
		source.connect(this.gainNode!);
		source.start(0);

		if (onEnded) {
			source.onended = onEnded;
		}
	}

	hasClip(id: string): boolean {
		return this.buffers.has(id);
	}

	setVolume(value: number): void {
		if (this.gainNode && this.context) {
			this.gainNode.gain.setValueAtTime(value, this.context.currentTime);
		}
	}

	unloadClip(id: string): void {
		this.buffers.delete(id);
	}

	dispose(): void {
		this.context?.close();
		this.context = null;
		this.gainNode = null;
		this.buffers.clear();
	}
}
