import { AudioEngine } from '$lib/services/audioEngine';
import { saveAudioBlob, loadAllAudio, deleteAudioBlob, deleteAllAudio } from '$lib/services/storage';
import { BUTTON_CONFIGS, type ButtonId } from '$lib/types';

const buttonIds = BUTTON_CONFIGS.map((c) => c.id);

let engine: AudioEngine | null = null;

export const audioState = $state({
	clips: {
		uru: false,
		tora: false,
		souru: false,
		hai: false
	} as Record<ButtonId, boolean>,
	playing: {
		uru: false,
		tora: false,
		souru: false,
		hai: false
	} as Record<ButtonId, boolean>,
	modalTarget: null as ButtonId | null,
	volume: 0.8
});

export async function initAudio(): Promise<void> {
	engine = new AudioEngine();
	engine.setVolume(audioState.volume);

	// Load user-saved clips from IndexedDB
	const blobs = await loadAllAudio(buttonIds);
	for (const [id, blob] of Object.entries(blobs)) {
		if (blob) {
			await engine.loadClip(id, blob);
			audioState.clips[id as ButtonId] = true;
		}
	}

	// Load preset audio for any buttons without user-saved clips
	await Promise.all(
		BUTTON_CONFIGS.filter((c) => !audioState.clips[c.id]).map(async (c) => {
			try {
				const res = await fetch(c.presetSrc);
				if (!res.ok) return;
				const blob = await res.blob();
				await engine!.loadClip(c.id, blob);
				audioState.clips[c.id] = true;
			} catch {
				// Preset not available, user can record later
			}
		})
	);
}

export function playSound(id: ButtonId): void {
	if (!engine || !audioState.clips[id]) return;

	audioState.playing[id] = true;
	engine.play(id, () => {
		audioState.playing[id] = false;
	});
}

export async function saveClip(id: ButtonId, blob: Blob): Promise<void> {
	await saveAudioBlob(id, blob);
	if (engine) {
		await engine.loadClip(id, blob);
	}
	audioState.clips[id] = true;
}

export async function removeClip(id: ButtonId): Promise<void> {
	await deleteAudioBlob(id);
	engine?.unloadClip(id);
	audioState.clips[id] = false;
}

export async function clearAll(): Promise<void> {
	await deleteAllAudio(buttonIds);
	for (const id of buttonIds) {
		engine?.unloadClip(id);
		audioState.clips[id] = false;
	}
}

export function openModal(id: ButtonId): void {
	audioState.modalTarget = id;
}

export function closeModal(): void {
	audioState.modalTarget = null;
}

export function setVolume(value: number): void {
	audioState.volume = value;
	engine?.setVolume(value);
}

export function disposeAudio(): void {
	engine?.dispose();
	engine = null;
}
