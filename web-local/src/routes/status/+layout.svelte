<script lang="ts">
  import ContentContainer from "@statsparrot/web-common/components/layout/ContentContainer.svelte";
  import SectionTabs from "@statsparrot/web-common/components/nav/SectionTabs.svelte";

  const navItems = [
    { label: "Overview", route: "/status" },
    { label: "Resources", route: "/status/resources" },
    { label: "Tables", route: "/status/tables" },
  ];
</script>

<ContentContainer title="Status" maxWidth={1100}>
  <div class="flex flex-col gap-y-6 pt-4">
    <SectionTabs basePage="" baseRoute="" {navItems} />
    <div class="flex flex-col gap-y-6 w-full overflow-hidden">
      <slot />
    </div>
  </div>
</ContentContainer>
