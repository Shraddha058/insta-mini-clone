// Local JSON DB removed. These stubs prevent accidental imports of the temporary
// file-based backend. Use `lib/supabase/*` helpers and Supabase tables instead.

export function readDB(): never {
  throw new Error("readDB is removed. Use Supabase client instead.");
}

export function writeDB(): never {
  throw new Error("writeDB is removed. Use Supabase client instead.");
}

export function nextId(): never {
  throw new Error("nextId is removed.");
}
