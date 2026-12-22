export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadMarkdown(markdownReport: string, treeId: string): void {
  downloadFile(markdownReport, `BakauRadar_${treeId}_Assessment.md`, "text/markdown");
}

export function downloadJson(jsonData: unknown, treeId: string): void {
  const jsonString = JSON.stringify(jsonData, null, 2);
  downloadFile(jsonString, `BakauRadar_${treeId}_Data.json`, "application/json");
}
