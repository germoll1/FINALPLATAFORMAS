import { useState } from "react";
export function useModal() {
  const [value, setValue] = useState(null);
  return {
    value,
    show: value !== null,
    open: (item = true) => setValue(item),
    close: () => setValue(null),
  };
}
