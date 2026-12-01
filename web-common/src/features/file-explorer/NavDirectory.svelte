<script lang="ts">
  import NavDirectoryEntry from "@statsparrot/web-common/features/file-explorer/NavDirectoryEntry.svelte";
  import {
    navEntryDragDropStore,
    type NavDragData,
  } from "@statsparrot/web-common/features/file-explorer/nav-entry-drag-drop-store";
  import NavFile from "./NavFile.svelte";
  import { directoryState } from "./directory-store";
  import type { Directory } from "./transform-file-list";

  export let directory: Directory;
  export let onRename: (filePath: string, isDir: boolean) => void;
  export let onDuplicate: (filePath: string, isDir: boolean) => void;
  export let onDelete: (filePath: string, isDir: boolean) => void;
  export let onMouseDown: (e: MouseEvent, dragData: NavDragData) => void;
  export let hrefBase: string | undefined = undefined;
  export let readOnly = false;

  // Directories are expanded by default; only explicitly collapsed ones are false.
  $: expanded = $directoryState[directory.path] ?? true;
  const { dragData, dropDirs } = navEntryDragDropStore;
  $: isDragDropHover =
    $dragData && $dropDirs[$dropDirs.length - 1] === directory.path;
</script>

<ul
  id={`nav-${directory.path}`}
  aria-label={directory.path}
  role="directory"
  class="w-full"
  class:bg-gray-100={isDragDropHover}
  onmouseenter={() => navEntryDragDropStore.onMouseEnter(directory.path)}
  onmouseleave={() => navEntryDragDropStore.onMouseLeave()}
  oncontextmenu={() => navEntryDragDropStore.resetDrag()}
>
  {#if directory.path !== "/"}
    <NavDirectoryEntry
      dir={directory}
      {onRename}
      {onDelete}
      {onMouseDown}
      {readOnly}
    />
  {/if}

  {#if expanded}
    {#if directory?.directories}
      {#each directory.directories as dir (dir.path)}
        <!-- Recursive call to display subdirectories -->
        <svelte:self
          directory={dir}
          {onRename}
          {onDuplicate}
          {onDelete}
          {onMouseDown}
          {hrefBase}
          {readOnly}
        />
      {/each}
    {/if}

    {#each directory.files as file (file)}
      {@const filePath =
        directory.path === "/" ? `/${file}` : `${directory.path}/${file}`}
      <NavFile
        {filePath}
        {onRename}
        {onDuplicate}
        {onDelete}
        {onMouseDown}
        {hrefBase}
        {readOnly}
      />
    {/each}
  {/if}
</ul>
