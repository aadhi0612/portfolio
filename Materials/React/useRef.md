# useRef

![Ref concept](useRef.jpg)

A ref holds a value between renders. Changing `ref.current` does **not** by itself trigger a render.

```tsx
const inputRef = useRef<HTMLInputElement>(null);
inputRef.current?.focus();
```

Use refs for DOM elements or mutable values that do not need to update the UI. Use state when a change must be shown on screen.
