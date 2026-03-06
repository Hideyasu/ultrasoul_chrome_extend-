<script lang="ts">
	import { BUTTON_CONFIGS, type ButtonId } from '$lib/types';
	import { closeModal, saveClip } from '$lib/stores/audioStore.svelte';
	import { AudioRecorder } from '$lib/services/recorder';
	import AudioWaveform from './AudioWaveform.svelte';
	import { fly } from 'svelte/transition';

	let { targetId }: { targetId: ButtonId } = $props();

	const config = $derived(BUTTON_CONFIGS.find((c) => c.id === targetId)!);

	let mode = $state<'idle' | 'recording' | 'preview'>('idle');
	let tab = $state<'record' | 'upload'>('record');
	let recorder = $state<AudioRecorder | null>(null);
	let analyser = $state<AnalyserNode | null>(null);
	let recordedBlob = $state<Blob | null>(null);
	let previewUrl = $state<string | null>(null);
	let previewAudio = $state<HTMLAudioElement | null>(null);
	let elapsed = $state(0);
	let timer: ReturnType<typeof setInterval> | null = null;
	let error = $state<string | null>(null);

	function cleanup() {
		if (previewUrl) {
			URL.revokeObjectURL(previewUrl);
			previewUrl = null;
		}
		if (previewAudio) {
			previewAudio.pause();
			previewAudio = null;
		}
		if (timer) {
			clearInterval(timer);
			timer = null;
		}
		recorder?.cancel();
		recorder = null;
		analyser = null;
	}

	async function startRecording() {
		error = null;
		try {
			recorder = new AudioRecorder();
			analyser = await recorder.start();
			mode = 'recording';
			elapsed = 0;
			timer = setInterval(() => {
				elapsed += 0.1;
				if (elapsed >= 5) {
					stopRecording();
				}
			}, 100);
		} catch {
			error = 'マイクのアクセスが拒否されました。ファイルアップロードをお試しください。';
			tab = 'upload';
		}
	}

	async function stopRecording() {
		if (!recorder) return;
		if (timer) {
			clearInterval(timer);
			timer = null;
		}
		try {
			recordedBlob = await recorder.stop();
			previewUrl = URL.createObjectURL(recordedBlob);
			mode = 'preview';
		} catch {
			mode = 'idle';
		}
		recorder = null;
		analyser = null;
	}

	function playPreview() {
		if (!previewUrl) return;
		if (previewAudio) previewAudio.pause();
		previewAudio = new Audio(previewUrl);
		previewAudio.play();
	}

	async function save() {
		if (!recordedBlob) return;
		await saveClip(targetId, recordedBlob);
		cleanup();
		closeModal();
	}

	function reRecord() {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		previewUrl = null;
		recordedBlob = null;
		mode = 'idle';
	}

	async function handleFileUpload(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		recordedBlob = file;
		previewUrl = URL.createObjectURL(file);
		mode = 'preview';
	}

	function handleClose() {
		cleanup();
		closeModal();
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="overlay" onclick={handleClose} transition:fly={{ duration: 200 }}>
	<div
		class="modal"
		style:--btn-color={config.color}
		style:--btn-rgb={config.colorRgb}
		onclick={(e) => e.stopPropagation()}
		transition:fly={{ y: 300, duration: 300 }}
	>
		<div class="header">
			<button class="close-btn" onclick={handleClose}>✕</button>
			<span class="target-label">{config.label}</span>
		</div>

		<div class="tabs">
			<button
				class="tab"
				class:active={tab === 'record'}
				onclick={() => { tab = 'record'; reRecord(); }}
			>録音</button>
			<button
				class="tab"
				class:active={tab === 'upload'}
				onclick={() => { tab = 'upload'; reRecord(); }}
			>アップロード</button>
		</div>

		{#if error}
			<div class="error">{error}</div>
		{/if}

		{#if tab === 'record'}
			<div class="record-area">
				<AudioWaveform {analyser} color={config.color} />

				{#if mode === 'idle'}
					<button class="rec-btn" onclick={startRecording}>
						<span class="rec-icon"></span>
						REC
					</button>
					<p class="rec-hint">最大5秒</p>
				{:else if mode === 'recording'}
					<p class="timer">{elapsed.toFixed(1)}s</p>
					<button class="stop-btn" onclick={stopRecording}>STOP</button>
				{:else if mode === 'preview'}
					<div class="preview-actions">
						<button class="action-btn play" onclick={playPreview}>▶ 再生</button>
						<button class="action-btn redo" onclick={reRecord}>↻ やり直し</button>
						<button class="action-btn save" onclick={save}>✓ 保存</button>
					</div>
				{/if}
			</div>
		{:else}
			<div class="upload-area">
				<label class="upload-label">
					<input type="file" accept="audio/*" onchange={handleFileUpload} />
					ファイルを選択
				</label>

				{#if mode === 'preview'}
					<div class="preview-actions">
						<button class="action-btn play" onclick={playPreview}>▶ 再生</button>
						<button class="action-btn save" onclick={save}>✓ 保存</button>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>

<style>
	.overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.8);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 100;
		padding: 16px;
	}

	.modal {
		background: #1a1a2e;
		border: 1px solid rgba(var(--btn-rgb), 0.3);
		border-radius: 24px 24px 16px 16px;
		width: 100%;
		max-width: 420px;
		padding: 24px;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.close-btn {
		background: none;
		border: none;
		color: var(--text-secondary, #8888aa);
		font-size: 1.2rem;
		cursor: pointer;
		padding: 4px 8px;
	}

	.target-label {
		font-size: 1.5rem;
		font-weight: 900;
		color: var(--btn-color);
		text-shadow: 0 0 15px rgba(var(--btn-rgb), 0.5);
	}

	.tabs {
		display: flex;
		gap: 8px;
	}

	.tab {
		flex: 1;
		padding: 10px;
		border: 1px solid rgba(var(--btn-rgb), 0.3);
		border-radius: 10px;
		background: transparent;
		color: var(--text-secondary, #8888aa);
		font-family: var(--font-display, sans-serif);
		font-size: 0.9rem;
		font-weight: 700;
		cursor: pointer;
		transition: all 0.2s;
	}

	.tab.active {
		background: rgba(var(--btn-rgb), 0.15);
		color: var(--btn-color);
		border-color: var(--btn-color);
	}

	.error {
		color: #ff6b6b;
		font-size: 0.85rem;
		text-align: center;
	}

	.record-area,
	.upload-area {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	.rec-btn {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 14px 32px;
		border: 2px solid var(--btn-color);
		border-radius: 50px;
		background: rgba(var(--btn-rgb), 0.15);
		color: var(--btn-color);
		font-size: 1.1rem;
		font-weight: 900;
		font-family: var(--font-display, sans-serif);
		cursor: pointer;
		transition: all 0.2s;
	}

	.rec-btn:hover {
		background: rgba(var(--btn-rgb), 0.3);
	}

	.rec-icon {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: #ff3333;
		animation: rec-blink 1s ease-in-out infinite;
	}

	.rec-hint {
		color: var(--text-secondary, #8888aa);
		font-size: 0.8rem;
	}

	.timer {
		font-size: 2rem;
		font-weight: 900;
		color: var(--btn-color);
		font-variant-numeric: tabular-nums;
	}

	.stop-btn {
		padding: 14px 32px;
		border: 2px solid #ff3333;
		border-radius: 50px;
		background: rgba(255, 51, 51, 0.15);
		color: #ff3333;
		font-size: 1.1rem;
		font-weight: 900;
		font-family: var(--font-display, sans-serif);
		cursor: pointer;
	}

	.preview-actions {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		justify-content: center;
	}

	.action-btn {
		padding: 10px 20px;
		border: 1px solid rgba(255, 255, 255, 0.2);
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.05);
		color: #fff;
		font-size: 0.9rem;
		font-weight: 700;
		font-family: var(--font-display, sans-serif);
		cursor: pointer;
		transition: all 0.2s;
	}

	.action-btn:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	.action-btn.save {
		background: rgba(var(--btn-rgb), 0.2);
		border-color: var(--btn-color);
		color: var(--btn-color);
	}

	.upload-label {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
		border: 2px dashed rgba(var(--btn-rgb), 0.4);
		border-radius: 12px;
		color: var(--btn-color);
		font-weight: 700;
		cursor: pointer;
		width: 100%;
		transition: all 0.2s;
	}

	.upload-label:hover {
		background: rgba(var(--btn-rgb), 0.1);
		border-color: var(--btn-color);
	}

	.upload-label input {
		display: none;
	}

	@keyframes rec-blink {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.3; }
	}
</style>
