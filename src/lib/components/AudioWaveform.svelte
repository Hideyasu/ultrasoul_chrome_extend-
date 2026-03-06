<script lang="ts">
	import { onMount } from 'svelte';

	let { analyser, color = '#00ff88' }: { analyser: AnalyserNode | null; color?: string } = $props();

	let canvas: HTMLCanvasElement;

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		let animId: number;

		function draw() {
			animId = requestAnimationFrame(draw);

			if (!analyser) {
				ctx.clearRect(0, 0, canvas.width, canvas.height);
				return;
			}

			const bufferLength = analyser.frequencyBinCount;
			const dataArray = new Uint8Array(bufferLength);
			analyser.getByteFrequencyData(dataArray);

			ctx.clearRect(0, 0, canvas.width, canvas.height);

			const barWidth = (canvas.width / bufferLength) * 2.5;
			let x = 0;

			for (let i = 0; i < bufferLength; i++) {
				const barHeight = (dataArray[i] / 255) * canvas.height * 0.9;

				ctx.fillStyle = color;
				ctx.globalAlpha = 0.6 + (dataArray[i] / 255) * 0.4;
				ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

				x += barWidth;
				if (x > canvas.width) break;
			}
			ctx.globalAlpha = 1;
		}

		draw();

		return () => cancelAnimationFrame(animId);
	});
</script>

<canvas bind:this={canvas} width="300" height="80" class="waveform"></canvas>

<style>
	.waveform {
		width: 100%;
		height: 80px;
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.05);
	}
</style>
