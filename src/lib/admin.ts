export function isHeadAdmin(email: string | null | undefined, headAdmin: string | undefined): boolean {
  return Boolean(email && headAdmin && email.toLowerCase() === headAdmin.trim().toLowerCase());
}
