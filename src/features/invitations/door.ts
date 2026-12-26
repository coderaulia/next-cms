import { serializeJsonForScript } from '@/services/requestSecurity';

import { esc, invitationAsset } from './renda';

/** The guest book for the people at the door: scan a guest's code, or find the name in the list. */
export function renderDoor(title: string, door: string) {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Buku tamu ${esc(title)}</title><link rel="stylesheet" href="${invitationAsset('door.css')}"></head><body>
<header><h1>${esc(title)}</h1><p id="sum">Memuat daftar tamu…</p></header>
<main><button id="scan" class="main" type="button">Pindai kode tamu</button>
<div id="cam" hidden><video playsinline muted></video><button type="button" id="stop">Tutup kamera</button></div>
<div id="card" role="status" aria-live="polite" hidden></div>
<label for="find">Cari nama</label><input id="find" type="search" autocomplete="off" placeholder="Nama tamu atau kelompok"><ul id="list"></ul></main>
<script type="application/json" id="door">${serializeJsonForScript({ door })}</script><script src="${invitationAsset('jsqr.js')}"></script><script src="${invitationAsset('door.js')}"></script></body></html>`;
}
