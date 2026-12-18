import { hookstate, useHookstate } from '@hookstate/core';
import { useEffect } from 'react';
import { useMedia } from 'react-use';

import type { State } from '@hookstate/core';

import type { Settings } from '~/types';

const DEFAULT_STATE = hookstate<Settings>({
	animations: null,
	sound: true,
});

export const STATE_KEY = 'settings';

let hydrated = false;

function hydrate(): void {
	if (hydrated || typeof window === 'undefined') return;
	hydrated = true;

	try {
		const stored = window.localStorage.getItem(STATE_KEY);
		if (stored) DEFAULT_STATE.merge(JSON.parse(stored) as Partial<Settings>);
	} catch {
		// Ignore unavailable or corrupted storage
	}
}

export function usePersistantState(): State<Settings> {
	const noMotionPreference = useMedia('(prefers-reduced-motion: no-preference)', true);

	const state = useHookstate<Settings>(DEFAULT_STATE);
	const value = state.get({ noproxy: true });

	useEffect(() => {
		hydrate();

		// @TODO Add event listener to handle switching dynamically
		if (DEFAULT_STATE.get().animations === null)
			DEFAULT_STATE.merge({ animations: noMotionPreference });
	}, [noMotionPreference]);

	useEffect(() => {
		if (!hydrated) return;
		try {
			window.localStorage.setItem(STATE_KEY, JSON.stringify(value));
		} catch {
			// Ignore unavailable storage
		}
	}, [value]);

	return state;
}
