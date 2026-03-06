import { get, set, del } from 'idb-keyval';
import type { ButtonId } from '$lib/types';

const KEY_PREFIX = 'ultrasoul-audio-';

function key(id: ButtonId): string {
	return `${KEY_PREFIX}${id}`;
}

export async function saveAudioBlob(id: ButtonId, blob: Blob): Promise<void> {
	await set(key(id), blob);
}

export async function loadAudioBlob(id: ButtonId): Promise<Blob | undefined> {
	return get<Blob>(key(id));
}

export async function deleteAudioBlob(id: ButtonId): Promise<void> {
	await del(key(id));
}

export async function deleteAllAudio(ids: ButtonId[]): Promise<void> {
	await Promise.all(ids.map((id) => del(key(id))));
}

export async function loadAllAudio(
	ids: ButtonId[]
): Promise<Partial<Record<ButtonId, Blob>>> {
	const result: Partial<Record<ButtonId, Blob>> = {};
	await Promise.all(
		ids.map(async (id) => {
			const blob = await get<Blob>(key(id));
			if (blob) result[id] = blob;
		})
	);
	return result;
}
