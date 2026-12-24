export function passwordIssues(password: string) {
  const letters = (password.match(/[A-Za-z]/g) || []).length;
  const numbers = (password.match(/[0-9]/g) || []).length;
  if (/\s/.test(password) || /[^A-Za-z0-9]/.test(password)) {
    return "No spaces or symbols in your password";
  }
  if (letters < 6) return "Too short";
  if (numbers < 1) return "You need to include at least 1 number";
  return "";
}

export function passwordStrength(password: string) {
  if (password.length >= 12 && /[0-9]/.test(password) && /[A-Z]/.test(password)) return "Strong";
  if (password.length >= 8 && /[0-9]/.test(password)) return "Normal";
  return "Weak";
}
