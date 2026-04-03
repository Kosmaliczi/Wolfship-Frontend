import { UI_BUTTON_DANGER, UI_BUTTON_GHOST, UI_BUTTON_PRIMARY, UI_BUTTON_PRIMARY_HOVER } from "@/components/common/uiFragments";

export function BtnPrimary({ children, onClick, disabled }) {
  return (
    <button 
  disabled={disabled} 
  onClick={onClick} 
  className={`${UI_BUTTON_PRIMARY} ${UI_BUTTON_PRIMARY_HOVER}`}
>
  <span className="relative z-10 flex items-center gap-2">
    {children}
  </span>
</button>
  );
}

export function BtnGhost({ children, onClick, small, disabled }) {
  return (
    <button disabled={disabled} onClick={onClick} className={`${UI_BUTTON_GHOST} ${small ? "px-2 py-2 text-[12px]" : "px-4 py-2.5 text-[13px]"}`}>
      {children}
    </button>
  );
}

export function BtnDanger({ children, onClick, disabled }) {
  return (
    <button disabled={disabled} onClick={onClick} className={UI_BUTTON_DANGER}>
      {children}
    </button>
  );
}