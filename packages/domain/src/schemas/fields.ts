import { z } from 'zod';

/** Turns form input ('' / undefined / null) into null, and numeric strings into numbers. */
const toNullableNumber = (value: unknown): unknown => {
  if (value === '' || value === undefined || value === null) return null;
  return typeof value === 'string' ? Number(value) : value;
};

const toNullableString = (value: unknown): unknown => {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
};

export const optionalInt = (min: number, max: number) =>
  z.preprocess(toNullableNumber, z.number().int().min(min).max(max).nullable());

export const optionalDecimal = (min: number, max: number) =>
  z.preprocess(toNullableNumber, z.number().min(min).max(max).nullable());

export const requiredInt = (min: number, max: number) =>
  z.preprocess(toNullableNumber, z.number().int().min(min).max(max));

export const requiredDecimal = (min: number, max: number) =>
  z.preprocess(toNullableNumber, z.number().min(min).max(max));

export const optionalText = (max: number) =>
  z.preprocess(toNullableString, z.string().max(max).nullable());

export const requiredText = (max: number) => z.string().trim().min(1).max(max);

/** ISO date (YYYY-MM-DD), or null when empty. */
export const optionalIsoDate = z.preprocess(toNullableString, z.iso.date().nullable());
