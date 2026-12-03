import { cn } from "@/lib/utils";

/** A plain `<select>` styled like `Input`; works with react-hook-form's `register`. */
export function NativeSelect({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30",
        className,
      )}
      {...props}
    />
  );
}

export function SelectOption(props: React.ComponentProps<"option">) {
  return <option className="bg-popover text-popover-foreground" {...props} />;
}

/** A heading over its options; the heading itself can't be picked. */
export function SelectOptionGroup(props: React.ComponentProps<"optgroup">) {
  return <optgroup className="bg-popover text-popover-foreground" {...props} />;
}
