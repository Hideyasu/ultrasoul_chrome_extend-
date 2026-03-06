<script lang="ts">
	import type { ButtonConfig } from '$lib/types';
	import { audioState, playSound, openModal } from '$lib/stores/audioStore.svelte';

	let { config }: { config: ButtonConfig } = $props();

	let isPressed = $state(false);
	let longPressTimer: ReturnType<typeof setTimeout> | null = null;
	let didLongPress = false;
	let ripples = $state<{ id: number; x: number; y: number }[]>([]);
	let rippleId = 0;

	let hasAudio = $derived(audioState.clips[config.id]);

	function spawnRipple(e: PointerEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;
		const id = rippleId++;
		ripples = [...ripples, { id, x, y }];
		setTimeout(() => {
			ripples = ripples.filter((r) => r.id !== id);
		}, 500);
	}

	function handlePointerDown(e: PointerEvent) {
		isPressed = true;
		didLongPress = false;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

		longPressTimer = setTimeout(() => {
			didLongPress = true;
			openModal(config.id);
			isPressed = false;
		}, 500);

		if (hasAudio) {
			playSound(config.id);
			spawnRipple(e);
			if (navigator.vibrate) navigator.vibrate(30);
		}
	}

	function handlePointerUp() {
		isPressed = false;
		if (longPressTimer) {
			clearTimeout(longPressTimer);
			longPressTimer = null;
		}

		if (!hasAudio && !didLongPress) {
			openModal(config.id);
		}
	}

	function handlePointerLeave() {
		isPressed = false;
		if (longPressTimer) {
			clearTimeout(longPressTimer);
			longPressTimer = null;
		}
	}
</script>

<button
	class="sound-button"
	class:pressed={isPressed && hasAudio}
	class:playing={audioState.playing[config.id]}
	class:empty={!hasAudio}
	style:--btn-color={config.color}
	style:--btn-rgb={config.colorRgb}
	onpointerdown={handlePointerDown}
	onpointerup={handlePointerUp}
	onpointerleave={handlePointerLeave}
	onpointercancel={handlePointerLeave}
>
	{#each ripples as ripple (ripple.id)}
		<span
			class="ripple"
			style="left: {ripple.x}px; top: {ripple.y}px"
		></span>
	{/each}

	<span class="label">{config.label}</span>

	{#if !hasAudio}
		<span class="hint">tap to record</span>
	{/if}
</button>

<style>
	.sound-button {
		position: relative;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 40px 16px;
		border-radius: 20px;
		border: 2px solid var(--btn-color);
		background: rgba(var(--btn-rgb), 0.1);
		cursor: pointer;
		touch-action: manipulation;
		transition: transform 0.15s ease-out, box-shadow 0.15s ease-out, background 0.15s ease-out;
		box-shadow: 0 0 20px rgba(var(--btn-rgb), 0.3);
		outline: none;
		-webkit-appearance: none;
	}

	.sound-button:focus-visible {
		outline: 2px solid var(--btn-color);
		outline-offset: 4px;
	}

	.sound-button.empty {
		border-style: dashed;
		box-shadow: none;
		animation: pulse 2s ease-in-out infinite;
	}

	.sound-button.pressed,
	.sound-button.playing {
		transform: scale(0.92);
		background: rgba(var(--btn-rgb), 0.3);
		box-shadow:
			0 0 40px rgba(var(--btn-rgb), 0.8),
			0 0 80px rgba(var(--btn-rgb), 0.3),
			inset 0 0 30px rgba(var(--btn-rgb), 0.2);
	}

	.label {
		font-size: clamp(1.5rem, 5vw, 3.5rem);
		font-weight: 900;
		color: #fff;
		text-shadow: 0 0 20px rgba(var(--btn-rgb), 0.8);
		pointer-events: none;
		z-index: 1;
		white-space: nowrap;
	}

	.hint {
		font-size: 0.75rem;
		color: rgba(var(--btn-rgb), 0.7);
		font-weight: 700;
		pointer-events: none;
		z-index: 1;
	}

	.ripple {
		position: absolute;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: rgba(var(--btn-rgb), 0.4);
		transform: translate(-50%, -50%) scale(0);
		animation: ripple-expand 0.5s ease-out forwards;
		pointer-events: none;
	}

	@keyframes ripple-expand {
		to {
			transform: translate(-50%, -50%) scale(30);
			opacity: 0;
		}
	}

	@keyframes pulse {
		0%, 100% {
			border-color: rgba(var(--btn-rgb), 0.3);
		}
		50% {
			border-color: rgba(var(--btn-rgb), 0.8);
		}
	}
</style>
