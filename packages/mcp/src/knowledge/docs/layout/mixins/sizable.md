# The sizable() mixin

Defines size state flags used by `sizable()` and `pad()`:
- --is-small
- --is-medium
- --is-large

With `$size`, it also declares `--component-size: var(--ig-size, $size)`, so the element has a size of its own that --ig-size overrides. `$size` is a size step (1, 2 or 3), a CSS value such as `var(--ig-size-large)`, or a component theme, whose `default-size` is used.

## Sass example
```scss
.my-component {
  @include sizable();
}

// Medium unless --ig-size is set
.my-element {
  @include sizable(2);
}
```

## Notes
- Required for components to react to --ig-size changes.
