<script lang="ts">
    import { Banner } from '$lib/banner';
    import { LucideLink, LucideSquarePen } from '@lucide/svelte';
    import DisplayImageData from './DisplayImageData.svelte';
    import { BASE_PATH } from '$lib/path';

    let {
        banner,
        displayInfo = true
    }: {
        banner: Banner;
        displayInfo?: boolean;
    } = $props();
</script>

<div class="flex flex-col items-center justify-center gap-2">
    <h2 class="text-lg font-bold text-nowrap">
        Banner #{Banner.ID_FORMATTER.format(banner.to_id())}
        <span class="hidden text-xs font-semibold text-gray-500 italic lg:inline">
            / {Banner.ID_FORMATTER.format(Banner.max_id(Banner.MAX_LAYERS))}
        </span>
    </h2>
    <div class="flex flex-wrap items-center justify-center gap-8 p-4">
        <DisplayImageData
            imageData={banner.generate_image('banner')}
            class="mx-auto mb-3 h-128 object-contain"
        />
        {#if displayInfo}
            <div class="text-sm text-gray-700">
                <div><strong>Base Color:</strong> {banner.baseColor}</div>
                <div>
                    <strong>Layers:</strong>
                    {#if banner.layers.length === 0}
                        <span class="text-gray-500 italic">No layers</span>
                    {:else}
                        <span class="text-gray-500 italic">
                            {banner.layers.length} layer(s)
                        </span>
                    {/if}
                    <ol class="ml-4 list-disc">
                        {#each banner.layers as layer, i}
                            <li>Pattern: {layer.pattern}, Color: {layer.color}</li>
                        {/each}
                    </ol>
                </div>
            </div>
        {/if}
    </div>
    <div class="flex w-full flex-wrap items-center justify-center gap-4">
        <button
            class="cursor-pointer rounded-lg bg-purple-200 p-3 hover:bg-purple-300"
            onclick={() => {
                navigator.clipboard.writeText(
                    `https://vulae.github.io/minecraft-banner-tool/editor?id=${banner.to_id().toString()}`
                );
                // TODO: Don't have an alert, have like a popup below the link button for a second.
                alert('Link copied!');
            }}
        >
            <LucideLink />
        </button>
        {#if location.pathname != `${BASE_PATH}/editor`}
            <a
                class="cursor-pointer rounded-lg bg-purple-200 p-3 hover:bg-purple-300"
                href="{BASE_PATH}/editor?id={banner.to_id().toString()}"
            >
                <LucideSquarePen />
            </a>
        {/if}
    </div>
</div>
