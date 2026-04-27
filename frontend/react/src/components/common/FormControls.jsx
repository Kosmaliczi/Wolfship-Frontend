import { Children, cloneElement, isValidElement } from "react";
import { Icon } from "@/components/common/Icon";
import { UI_INPUT, UI_LABEL, UI_SELECT, UI_SELECT_OPTION } from "@/components/common/uiFragments";

export function TextInput(props) {
  return (
    <input {...props} className={UI_INPUT} />
  );
}

export function FieldLabel({ children }) {
  return (
    <label className={UI_LABEL}>
      {children}
    </label>
  );
}

export function SelectInput({ children, className = "", ...props }) {
  const themedChildren = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;

    return cloneElement(child, {
      className: `${child.props.className || ""} ${UI_SELECT_OPTION}`,
    });
  });

  return (
    <div className={`relative inline-flex ${className}`}>
      <select
        {...props}
        className={UI_SELECT}
      >
        {themedChildren}
      </select>
      <Icon n="chevronDown" s={14} cls="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors peer-hover:text-slate-300 peer-focus:text-slate-300" />
    </div>
  );
}