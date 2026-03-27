export function formatPhone(phone: string): string {
  return phone.replace(/(\d{5})(\d{5})/, ' ');
}
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
