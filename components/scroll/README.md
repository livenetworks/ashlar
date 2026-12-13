# scroll

> Binds to `<a>` elements carrying `data-ashlar-scroll` and smoothly scrolls to the target specified by their `href` hash anchor (e.g. `href="#apply"`).
> Supports declarative form field population via `data-ashlar-scroll-set`, post-scroll focus management, and cancelable lifecycle events.

## Markup anatomy

```html
<!-- Basic Smooth Scroll Link -->
<a href="#apply" data-ashlar-scroll>Apply Now</a>

<!-- Smooth Scroll with Form Field Preset -->
<a href="#apply"
   data-ashlar-scroll
   data-ashlar-scroll-set="#opportunity_type:Company Driver">
   Apply as Company Driver
</a>

<!-- Customized Scroll Alignment & Target Focus -->
<a href="#quote"
   data-ashlar-scroll
   data-ashlar-scroll-behavior="smooth"
   data-ashlar-scroll-block="center"
   data-ashlar-scroll-focus="#first_name">
   Get a Quote
</a>
```

## Attribute contract

| Attribute | Role | Default | Description |
|---|---|---|---|
| `data-ashlar-scroll` | Component selector | — | Activates smooth scrolling on `<a>` elements. Target is read from `href`. |
| `href` | Target selector | — | **Required.** Standard anchor reference (e.g. `#apply`). |
| `data-ashlar-scroll-set` | Field preset | — | Optional `selector:value` to populate an input/select element prior to scrolling. |
| `data-ashlar-scroll-behavior` | Scroll behavior | `smooth` | Scroll behavior: `'smooth'` or `'auto'`. |
| `data-ashlar-scroll-block` | Scroll alignment | `start` | Vertical alignment: `'start'`, `'center'`, `'end'`, or `'nearest'`. |
| `data-ashlar-scroll-focus` | Focus target | first input/select/textarea | Focuses matching field in target container. Set to `'false'` to disable. |
| `data-ashlar-scroll-delay` | Focus delay | `450` | Delay in milliseconds before focusing the target field. |
| `data-ashlar-scroll-update-hash` | Hash update | `false` | When `'true'`, updates browser address bar with `href` via `pushState`. |

## Events API

- `ashlar-scroll:before-scroll`: Dispatched before scrolling. Cancelable via `e.preventDefault()`. Detail: `{ target, link, href }`.
- `ashlar-scroll:scrolled`: Dispatched immediately upon initiating scroll. Detail: `{ target, link, href }`.
