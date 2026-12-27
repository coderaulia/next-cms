import { describe, expect, it } from 'vitest';

import { boothPart } from '@/features/invitations/booth';
import { noAlbum, type Guest, type Page } from '@/features/invitations/page';
import { emptyInvitation, type InvitationData } from '@/features/invitations/types';

const hostile = '"><img src=x onerror=alert(1)>';
const person = (short: string) => ({ short, full: short, parents: '', photo: '' });
const data: InvitationData = { ...emptyInvitation, bride: person(hostile), groom: person("Raka '&' <b>"), city: hostile, booth: { on: true, shared: true } };
const guest: Guest = { key: 'k', name: 'Budi', seats: 1, groupName: '', reply: null, coming: 0, wish: '', arrivedAt: null };
const photo = { id: 'p', url: '/media/invitations/a.jpg', name: hostile, kind: 'strip' as const, hidden: false, createdAt: '' };
const part = (over: Partial<Page> = {}, album = { photos: [photo], mine: [photo], left: 3 }) => {
  const root = document.createElement('div');
  root.innerHTML = boothPart({ data, plan: 'essential', ...over }, guest, null, album);
  return root;
};
const config = (root: Element) => JSON.parse(root.querySelector('.pb')!.getAttribute('data-booth')!);

describe('photobooth', () => {
  it('is nothing when the couple switched it off', () => {
    expect(boothPart({ data: { ...data, booth: { on: false, shared: false } }, plan: 'essential' }, guest, null, noAlbum)).toBe('');
  });

  it('escapes what people typed and hands it to the script whole', () => {
    const root = part();
    expect(root.querySelector('img, b:not(.pb-choice b), script')).toBeNull();
    expect(config(root).names).toEqual([hostile, "Raka '&' <b>"]);
    expect(config(root).photos[0].name).toBe(hostile);
  });

  it('offers sending with a package that has an album, and says who sees it', () => {
    const root = part();
    expect(root.querySelector('[data-act=send]')).not.toBeNull();
    expect(root.querySelector('.pb-send')!.textContent).toContain('semua tamu');
    expect(root.querySelector('.pb-send a')!.getAttribute('href')).toBe('/id/privacy-policy');
    const own = part({ data: { ...data, language: 'en', booth: { on: true, shared: false } } });
    expect(own.querySelector('.pb-send')!.textContent).toContain('Only the couple');
    expect(own.querySelector('.pb-album')).toBeNull();
    expect(config(own).photos).toEqual([]);
  });

  it('only makes and downloads with the Mini package', () => {
    const root = part({ plan: 'mini' });
    expect(root.querySelector('[data-act=send], [data-act=earlier], [data-file=earlier], .pb-mine, .pb-album')).toBeNull();
    expect(root.querySelector('[data-act=download]')).not.toBeNull();
    expect(config(root)).toMatchObject({ sends: false, mine: [], photos: [] });
  });

  it('has room in the example, where nothing is kept', () => {
    const root = document.createElement('div');
    root.innerHTML = boothPart({ data, plan: 'signature' }, guest, 'closed', noAlbum);
    expect(config(root)).toMatchObject({ preview: true, left: 5 });
  });
});
