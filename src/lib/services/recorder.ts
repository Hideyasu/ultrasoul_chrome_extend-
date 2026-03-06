function getSupportedMimeType(): string {
	const types = [
		'audio/webm;codecs=opus',
		'audio/webm',
		'audio/mp4',
		'audio/ogg;codecs=opus'
	];
	for (const type of types) {
		if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
			return type;
		}
	}
	return '';
}

export class AudioRecorder {
	private mediaRecorder: MediaRecorder | null = null;
	private chunks: Blob[] = [];
	private stream: MediaStream | null = null;
	private audioContext: AudioContext | null = null;
	analyserNode: AnalyserNode | null = null;

	async start(): Promise<AnalyserNode> {
		this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

		this.audioContext = new AudioContext();
		const source = this.audioContext.createMediaStreamSource(this.stream);
		this.analyserNode = this.audioContext.createAnalyser();
		this.analyserNode.fftSize = 256;
		source.connect(this.analyserNode);

		const mimeType = getSupportedMimeType();
		const options: MediaRecorderOptions = mimeType ? { mimeType } : {};
		this.mediaRecorder = new MediaRecorder(this.stream, options);
		this.chunks = [];

		this.mediaRecorder.ondataavailable = (e) => {
			if (e.data.size > 0) this.chunks.push(e.data);
		};

		this.mediaRecorder.start(100);
		return this.analyserNode;
	}

	stop(): Promise<Blob> {
		return new Promise((resolve, reject) => {
			if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
				reject(new Error('Not recording'));
				return;
			}

			this.mediaRecorder.onstop = () => {
				const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
				const blob = new Blob(this.chunks, { type: mimeType });
				this.cleanup();
				resolve(blob);
			};

			this.mediaRecorder.stop();
		});
	}

	cancel(): void {
		if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
			this.mediaRecorder.stop();
		}
		this.cleanup();
	}

	private cleanup(): void {
		this.stream?.getTracks().forEach((t) => t.stop());
		this.audioContext?.close();
		this.stream = null;
		this.audioContext = null;
		this.analyserNode = null;
		this.mediaRecorder = null;
		this.chunks = [];
	}
}
