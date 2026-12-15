import React, { ChangeEventHandler } from "react";
interface props {
  type?: string;
  placeHolder: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  value?: string;
  disabled?: boolean;
  className?: string;
  name?: string;
  defaultValue?: string | number;
  required?: boolean;
}
const Input = React.forwardRef<HTMLInputElement, props>(function Input(
  {
    type = "text",
    placeHolder,
    onChange,
    value,
    disabled = false,
    className = 'p-4',
    name,
    defaultValue,
    ...props
  }: props,
  ref
) {
  return (
    <input
      type={type}
      className={`rounded-md border border-stone-300 bg-white text-stone-900 placeholder:text-stone-400 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500 dark:border-stone-600 dark:bg-natural-cream dark:text-stone-100 dark:placeholder:text-stone-400 dark:focus:border-accent dark:focus:ring-accent/25 dark:disabled:bg-stone-800/60 dark:disabled:text-stone-400 ${className}`}
      placeholder={placeHolder}
      onChange={onChange}
      value={value}
      name={name}
      defaultValue={defaultValue}
      disabled={disabled}
      ref={ref}
      autoComplete="true"
      {...props}
      // required
    />
  );
});

export default Input;
