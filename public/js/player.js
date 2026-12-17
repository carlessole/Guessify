// The music player: one module per service, all with the same interface
// (mount, loadApi, load, play, pause, showTrack, destroy, playback).
// This one picks the right player for each song and keeps only one of them
// on the page at a time (they share the same element).
import * as spotify from './spotify-player.js';
import * as youtube from './youtube-player.js';

const players = { spotify, youtube };
let active = spotify;

/** Element where the players are created. Call once before load(). */
export function mount(element) {
  for (const player of Object.values(players)) player.mount(element);
}

/** Loads the players' scripts ahead, so the first song doesn't wait. */
export function preload() {
  for (const player of Object.values(players)) player.loadApi().catch(() => {});
}

/**
 * Playback state of the current player: { position, duration, isPaused } in seconds,
 * and `error` when the song can't be played (YouTube only).
 */
export const playback = () => active.playback;

/**
 * Loads a song in its player (without playing it).
 * @param {import('./links.js').Song} song
 * @param {{ previewOnly: boolean }} options
 */
export async function load(song, options) {
  const next = players[song.provider];
  if (next !== active) {
    active.destroy();
    active = next;
  }
  await active.load(song.id, { ...options, start: song.start });
}

export const play = () => active.play();
export const pause = () => active.pause();

/** Shows the song in the player again, without playing it (see Reveal). */
export const showTrack = (song) => active.showTrack(song.id, { start: song.start });
