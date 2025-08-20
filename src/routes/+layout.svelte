<script lang="ts">
    import { BASE_PATH } from '$lib/path';
    import { onMount } from 'svelte';
    import '../app.css';
    import { Banner } from '$lib/banner';
    import GitHubCorner from '$lib/components/GitHubCorner.svelte';

    let { children } = $props();

    let loadedPatterns = $state(false);

    onMount(async () => {
        await Banner.load_pattern_images();
        loadedPatterns = true;
    });
</script>

<svelte:head>
    <title>Minecraft Banner List</title>
    <link rel="icon" href="{BASE_PATH}/favicon.png" />
</svelte:head>

<GitHubCorner url="https://github.com/Vulae/minecraft-banner-tool" />

<div class="min-h-screen bg-gray-50">
    {#if loadedPatterns}
        {@render children?.()}
    {/if}
</div>
