import type { File } from "@formatarr/contract";
import { Panel, PanelBody, PanelHeader } from "@/components/Panel";
import { usePopover } from "@/hooks/usePopover";
import { getFileName } from "@/lib/file";
import { FileDetails } from "./FileDetails";
import { FileIgnoreField } from "./FileIgnoreField";

export function FileDetailsButton({
  file,
  libraryName,
}: {
  file: File;
  libraryName: string;
}) {
  const popover = usePopover();
  const name = getFileName(file);

  return (
    <>
      <button
        type="button"
        popoverTarget={popover.id}
        className="flex min-h-11 max-w-full cursor-pointer items-center font-mono text-data font-semibold"
      >
        <span className="truncate">{name}</span>
      </button>
      <Panel id={popover.id}>
        <PanelHeader>{name}</PanelHeader>
        <FileIgnoreField file={file} />
        <PanelBody>
          <FileDetails file={file} libraryName={libraryName} />
        </PanelBody>
      </Panel>
    </>
  );
}
