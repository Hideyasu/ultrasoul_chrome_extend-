<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import ButtonGrid from '$lib/components/ButtonGrid.svelte';
	import RecordModal from '$lib/components/RecordModal.svelte';
	import { audioState, initAudio, disposeAudio, clearAll } from '$lib/stores/audioStore.svelte';

	onMount(() => {
		initAudio();
		return () => disposeAudio();
	});
</script>

<header>
	<h1 class="title">ULTRA SOUL</h1>
	<p class="subtitle">ウルトラソウル</p>
</header>

<main>
	<ButtonGrid />
</main>

<footer>
	<button class="clear-btn" onclick={() => { if (confirm('全ての音声データを削除しますか？')) clearAll(); }}>
		リセット
	</button>
</footer>

{#if audioState.modalTarget}
	<RecordModal targetId={audioState.modalTarget} />
{/if}

<style>
	header {
		text-align: center;
		margin-bottom: 24px;
	}

	.title {
		font-size: clamp(2rem, 10vw, 3.5rem);
		font-weight: 900;
		letter-spacing: 0.1em;
		background: linear-gradient(90deg, #ff2d7b, #00b4ff, #ffd700, #00ff88);
		background-size: 300% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
		animation: shimmer 3s ease-in-out infinite;
	}

	.subtitle {
		font-size: 1rem;
		color: var(--text-secondary);
		font-weight: 700;
		letter-spacing: 0.3em;
		margin-top: 4px;
	}

	main {
		width: 100%;
	}

	footer {
		margin-top: 24px;
	}

	.clear-btn {
		padding: 8px 20px;
		border: 1px solid rgba(255, 255, 255, 0.15);
		border-radius: 8px;
		background: transparent;
		color: var(--text-secondary);
		font-family: var(--font-display);
		font-size: 0.8rem;
		font-weight: 700;
		cursor: pointer;
		transition: all 0.2s;
	}

	.clear-btn:hover {
		border-color: rgba(255, 100, 100, 0.5);
		color: #ff6b6b;
	}

	@keyframes shimmer {
		0%, 100% { background-position: 0% 50%; }
		50% { background-position: 100% 50%; }
	}
</style>
