<script lang="ts">
    import type { ArrayValue } from '$lib';
    import { Banner } from '$lib/banner';
    import DisplayImageData from '$lib/components/DisplayImageData.svelte';
    import ColorSelect from './ColorSelect.svelte';

    let {
        color = 'white',
        pattern = $bindable()
    }: {
        color?: ArrayValue<typeof Banner.COLORS>;
        pattern: ArrayValue<typeof Banner.PATTERNS>;
    } = $props();

    let container: HTMLDivElement;
    let menuVisible = $state(false);
</script>

<svelte:body
    onclick={(ev) => {
        if (!menuVisible) return;
        if (ev.composedPath().includes(container)) return;
        menuVisible = false;
    }}
/>

{#snippet patternSpan(
    pattern: ArrayValue<typeof Banner.PATTERNS>,
    color: ArrayValue<typeof Banner.COLORS>,
    name: boolean = true
)}
    {@const img = Banner.getPattern(pattern, color, 'banner')}
    <span class="flex items-center gap-2" title={pattern}>
        <DisplayImageData imageData={img} class="inline-block h-6" rendering="smoothed" />
        {#if name}
            {pattern}
        {/if}
    </span>
{/snippet}

<div bind:this={container}>
    <button
        onclick={() => {
            menuVisible = true;
        }}
        class="cursor-pointer rounded-lg bg-green-50 px-4 py-2 transition hover:bg-green-100"
    >
        {@render patternSpan(pattern, color)}
    </button>

    {#if menuVisible}
        <div class="absolute pt-2">
            <div class="grid grid-cols-6 gap-2 rounded-lg bg-red-50 p-2 shadow-md">
                {#each Banner.PATTERNS as selectPattern}
                    <button
                        onclick={() => {
                            menuVisible = false;
                            pattern = selectPattern;
                        }}
                        class="cursor-pointer rounded-lg bg-green-50 px-4 py-2 text-left shadow transition hover:bg-green-100"
                    >
                        {@render patternSpan(selectPattern, color, false)}
                    </button>
                {/each}
            </div>
        </div>
    {/if}
</div>
