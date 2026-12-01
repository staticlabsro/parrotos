<script lang="ts">
  export let borderBottom: boolean = false;
  // "background" is the page's own surface: inside the shell the header is the
  // page's top band, not a separate panel.
  export let surface: "base" | "background" = "base";
</script>

<header
  class="flex items-center w-full pr-4 pl-2 py-1 border-b"
  class:bg-surface-base={surface === "base"}
  class:bg-surface-background={surface === "background"}
  class:border-transparent={!borderBottom}
>
  <slot />
</header>
