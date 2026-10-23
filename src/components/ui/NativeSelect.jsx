import { Children, isValidElement } from "react";
import SelectionSheet from "@/components/ui/SelectionSheet";

const textOf = (node) => Children.toArray(node).map(n => (typeof n === "string" || typeof n === "number") ? String(n) : isValidElement(n) ? textOf(n.props.children) : "").join("");

/** Reads <option>/<optgroup> children (including mapped arrays and fragments) into sheet options. */
function readOptions(children, group) {
  const out = [];
  Children.toArray(children).forEach(child => {
    if (!isValidElement(child)) return;
    if (child.type === "optgroup") out.push(...readOptions(child.props.children, child.props.label));
    else if (child.type === "option") {
      const label = textOf(child.props.children);
      out.push({ value: String(child.props.value ?? label), label, group, disabled: child.props.disabled || child.props.hidden });
    } else out.push(...readOptions(child.props.children, group));
  });
  return out;
}

/**
 * Drop-in replacement for a native <select>: same value/onChange(event)/<option> API,
 * but opens the branded bottom sheet picker instead of the system wheel.
 */
export default function NativeSelect({ value, onChange, children, className = "", name, disabled, required, placeholder, ...rest }) {
  const all = readOptions(children);
  const current = value == null ? "" : String(value);
  const placeholderOption = all.find(o => o.disabled && o.value === current);
  const options = all.filter(o => !o.disabled);
  const ariaLabel = rest["aria-label"] || placeholder || options.find(o => o.value === "")?.label || "Seleccionar";
  // Sizing/spacing classes belong on the wrapper; visual classes stay on the tap target.
  const classes = className.split(/\s+/).filter(Boolean);
  const isLayout = c => /^([a-z]+:)?(flex-1|flex-none|shrink-0|col-span-\S+|w-\S+|max-w-\S+|min-w-\S+|-?m[tblrxy]?-\S+)$/.test(c);
  const layout = classes.filter(isLayout);
  const look = classes.filter(c => !isLayout(c));
  const handleChange = (next) => onChange?.({ target: { value: next, name }, currentTarget: { value: next, name } });
  return (
    <>
    {/* Mirror input keeps native form behavior: `required` validation and `name` in form submissions. */}
    {(required || name) && <input type="text" className="sr-only" tabIndex={-1} aria-hidden="true" name={name} required={required} value={current} onChange={() => {}} />}
    <SelectionSheet
      {...rest}
      label={ariaLabel}
      hideLabel
      value={current}
      onChange={handleChange}
      options={options}
      placeholder={placeholderOption?.label || placeholder || "Seleccionar"}
      disabled={disabled}
      className={layout.join(" ")}
      triggerClassName={`w-full ${look.join(" ") || "px-4 py-3 bg-calm-paper border border-calm-line rounded-xl text-calm-ink font-body text-sm"}`}
    />
    </>
  );
}