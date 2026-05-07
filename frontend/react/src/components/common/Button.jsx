import { UI_BUTTON_DANGER, UI_BUTTON_GHOST, UI_BUTTON_PRIMARY, UI_BUTTON_PRIMARY_HOVER } from "@/components/common/uiFragments";

export function BtnPrimary({ children, onClick, disabled }) {
  return (
    <button 
  disabled={disabled} 
  onClick={onClick} 
  className={`${UI_BUTTON_PRIMARY} ${UI_BUTTON_PRIMARY_HOVER}`}
>
  <span className="btn-content">
    {children}
  </span>
</button>
  );
}

export function BtnGhost({ children, onClick, small, disabled }) {
  return (
    <button disabled={disabled} onClick={onClick} className={`${UI_BUTTON_GHOST} ${small ? 'btn-small' : ''}`}>
      <span className="btn-content">{children}</span>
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
