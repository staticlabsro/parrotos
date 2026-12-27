<script lang="ts">
  import StatsparrotLogo from "./StatsparrotLogo.svelte";

  export let width = "28";
  export let height = "28";
  // Kept for callers that render the mark in both theme previews. The mark is
  // the same in every theme.
  export let mode: "light" | "dark" | "adapt" = "adapt";
</script>

<StatsparrotLogo {width} {height} />
