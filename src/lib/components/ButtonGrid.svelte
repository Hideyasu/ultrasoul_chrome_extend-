<script lang="ts">
	import { BUTTON_CONFIGS } from '$lib/types';
	import SoundButton from './SoundButton.svelte';
</script>

<div class="grid">
	{#each BUTTON_CONFIGS as config (config.id)}
		<SoundButton {config} />
	{/each}
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 14px;
		width: 100%;
	}

	@media (max-width: 500px) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
