// A local game gate, not server-side authentication. Never persist the input.
const encoder = new TextEncoder();
const salt = encoder.encode('de1075636deec835adb6bcb7a32ec098');
const expected = 'a68c0d0088d59fdf466c5f9fd791013186c6a9287dbe384ea179016fbb727ba5';

export async function validSkipPassword(value) {
  if (!value) return false;
  const key = await crypto.subtle.importKey('raw', encoder.encode(value), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 180000, hash: 'SHA-256' },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('') === expected;
}
