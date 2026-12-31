import { createRoot } from "react-dom/client";
import { FrostedFolderLookbook, type FolderSheet } from "@/components/ui/frosted-folder-lookbook";

export function mountLookbook(
  node: HTMLElement,
  sheets: FolderSheet[],
  open: boolean,
  onOpenChange: (value: boolean) => void,
  showProduct: (id: string) => void,
) {
  const root = createRoot(node);
  root.render(
    <FrostedFolderLookbook
      title="Lookbook"
      subtitle="ZOO Clothing"
      line="Wear your vibe"
      footer="Studio edit"
      wordmark="ZOO"
      background="#101010"
      tint="var(--olive)"
      paper="#f7f7f3"
      height="var(--lookbook-height)"
      defaultOpen={open}
      onOpenChange={onOpenChange}
      onSelect={sheet => { if (sheet.productId) showProduct(sheet.productId); }}
      sheets={sheets}
    />
  );
  return () => root.unmount();
}
