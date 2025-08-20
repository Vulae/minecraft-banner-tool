<script lang="ts">
    import type { ArrayValue } from '$lib';
    import { Banner } from '$lib/banner';

    let {
        color = $bindable()
    }: {
        color: ArrayValue<typeof Banner.COLORS>;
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

{#snippet colorSpan(color: ArrayValue<typeof Banner.COLORS>)}
    {@const val = Banner.getColor(color)}
    {@const [r, g, b] = [(val & 0xff0000) >> 16, (val & 0x00ff00) >> 8, val & 0x0000ff]}
    <span class="flex items-center gap-2" title={color}>
        <div
            class="inline-block aspect-square h-6"
            style:background-color="rgb({r}, {g}, {b})"
        ></div>
        {color}
    </span>
{/snippet}

<div bind:this={container}>
    <button
        onclick={() => {
            menuVisible = true;
        }}
        class="cursor-pointer rounded-lg bg-green-50 px-4 py-2 transition hover:bg-green-100"
    >
        {@render colorSpan(color)}
    </button>

    {#if menuVisible}
        <div class="absolute pt-2">
            <div class="grid grid-cols-4 gap-2 rounded-lg bg-red-50 p-2 shadow-md">
                {#each Banner.COLORS as selectColor}
                    <button
                        onclick={() => {
                            menuVisible = false;
                            color = selectColor;
                        }}
                        class="cursor-pointer rounded-lg bg-green-50 px-4 py-2 text-left shadow transition hover:bg-green-100"
                    >
                        {@render colorSpan(selectColor)}
                    </button>
                {/each}
            </div>
        </div>
    {/if}
</div>
