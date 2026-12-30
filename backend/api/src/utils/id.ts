export function generateId(prefix: string, sliceLength = 5): string {
  return `${prefix}-${Date.now().toString().slice(-sliceLength)}`;
}
