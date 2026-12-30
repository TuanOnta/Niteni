/** Saves data in the browser's download folder. */
export function saveFile(data: Blob, name: string): void {
  const link = document.createElement("a");
  const url = URL.createObjectURL(data);
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
