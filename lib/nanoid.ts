import { customAlphabet } from "nanoid";

const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ";

export const genTabId = customAlphabet(ALPHABET, 10);
export const genShareId = customAlphabet(ALPHABET, 8);
