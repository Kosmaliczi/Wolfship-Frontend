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
      <Icon n="chevronDown" s={14} cls="select-icon icon-muted" />
    </div>
  );
}