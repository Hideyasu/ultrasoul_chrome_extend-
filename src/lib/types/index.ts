export type ButtonId = 'uru' | 'tora' | 'souru' | 'hai';

export interface ButtonConfig {
	id: ButtonId;
	label: string;
	color: string;
	colorRgb: string;
	presetSrc: string;
}

export interface AudioData {
	blob: Blob;
	duration: number;
	mimeType: string;
}

export const BUTTON_CONFIGS: ButtonConfig[] = [
	{ id: 'uru', label: 'ウル', color: '#ff2d7b', colorRgb: '255, 45, 123', presetSrc: '/music/1ultra.wav' },
	{ id: 'tora', label: 'トラ', color: '#00b4ff', colorRgb: '0, 180, 255', presetSrc: '/music/2ultra.wav' },
	{ id: 'souru', label: 'ソウル', color: '#ffd700', colorRgb: '255, 215, 0', presetSrc: '/music/3ultra.wav' },
	{ id: 'hai', label: 'ハイ!', color: '#00ff88', colorRgb: '0, 255, 136', presetSrc: '/music/4ultra.wav' }
];
