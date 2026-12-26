import { randomBytes } from 'node:crypto';

/**
 * The key in a guest's link: 144 random bits. It says nothing about the guest, so there is nothing in it to change,
 * and a changed or guessed key does not exist in the database.
 */
export const newKey = () => randomBytes(18).toString('base64url');

export const isKey = (value: string) => /^[A-Za-z0-9_-]{24}$/.test(value);

/** The name of a photo's file. Small letters and digits only: the media storage changes other characters. */
export const newPhotoName = () => randomBytes(16).toString('hex');

export const isPhotoName = (value: string) => /^[0-9a-f]{32}$/.test(value);
