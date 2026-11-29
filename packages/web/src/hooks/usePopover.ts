import { useId } from "react";

export function usePopover() {
  const id = useId();

  function getElement() {
    return document.getElementById(id);
  }

  function show() {
    getElement()?.showPopover();
  }

  function hide() {
    getElement()?.hidePopover();
  }

  function toggle() {
    getElement()?.togglePopover();
  }

  return { id, getElement, show, hide, toggle };
}
