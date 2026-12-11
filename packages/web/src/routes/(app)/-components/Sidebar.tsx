import { getRouteApi } from "@tanstack/react-router";
import {
  FileIcon,
  FolderIcon,
  ListIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  XIcon,
} from "lucide-react";
import { type ComponentProps, createContext, use } from "react";
import { Button } from "@/components/Button";
import { Mire } from "@/components/Mire";
import { useAuthStore } from "@/hooks/useAuthStore";
import { usePopover } from "@/hooks/usePopover";
import { m } from "@/paraglide/messages.js";
import { SidebarVersion } from "./SidebarVersion";
import { SidebarWorkers } from "./SidebarWorkers";

const Route = getRouteApi("/(app)");

const SidebarContext = createContext<ReturnType<typeof usePopover>>(
  null as never,
);

export function Sidebar() {
  const popover = usePopover();

  return (
    <div className="group sticky top-0 z-10 flex flex-col gap-2 border-r border-line bg-surface max-desktop:pb-2 desktop:fixed desktop:bottom-0 desktop:left-0 desktop:w-(--sidebar-w) desktop:gap-4">
      <Mire />
      <div className="flex-row items-center justify-between px-4 max-desktop:flex">
        <Route.Link to="/" className="font-display text-title">
          Formatarr
        </Route.Link>
        <Button
          popoverTarget={popover.id}
          aria-label={m.navMenu()}
          className="desktop:hidden"
        >
          <MenuIcon className="group-has-[:popover-open]:hidden" />
          <XIcon className="hidden group-has-[:popover-open]:block" />
        </Button>
      </div>
      <nav
        id={popover.id}
        popover="auto"
        className="inset-x-0 top-16.5 w-auto flex-col gap-1 border-b border-line bg-surface p-2 text-fg open:flex desktop:static desktop:flex desktop:grow desktop:border-b-0 desktop:pt-0"
      >
        <SidebarContext value={popover}>
          <SidebarLink to="/">
            <ListIcon />
            {m.navQueue()}
          </SidebarLink>
          <SidebarLink to="/libraries">
            <FolderIcon />
            {m.navLibraries()}
          </SidebarLink>
          <SidebarLink to="/files">
            <FileIcon />
            {m.navFiles()}
          </SidebarLink>
          <SidebarLink to="/settings">
            <SettingsIcon />
            {m.navSettings()}
          </SidebarLink>
        </SidebarContext>
        <div className="flex flex-row items-center justify-between gap-4 px-2 max-desktop:-mx-2 max-desktop:mt-1 max-desktop:border-t max-desktop:border-line max-desktop:px-4 max-desktop:pt-2 desktop:mt-auto desktop:flex-col desktop:items-stretch desktop:p-2">
          <SidebarWorkers onNavigate={popover.hide} />
          <Button onClick={() => useAuthStore.getState().clear()}>
            <LogOutIcon />
            {m.navLogout()}
          </Button>
          <SidebarVersion />
        </div>
      </nav>
    </div>
  );
}

function SidebarLink(props: ComponentProps<typeof Route.Link>) {
  const popover = use(SidebarContext);

  return (
    <Route.Link
      className="flex h-11 flex-row items-center gap-2 rounded-md px-2 text-body data-[status=active]:bg-canvas *:[svg]:size-4"
      onClick={popover.hide}
      {...props}
    />
  );
}
