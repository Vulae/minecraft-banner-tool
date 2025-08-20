<script lang="ts">
    import type { ArrayValue } from '$lib';
    import { Banner, type BannerLayer } from '$lib/banner';
    import BigBannerView from '$lib/components/BigBannerView.svelte';
    import { onMount } from 'svelte';
    import ColorSelect from './ColorSelect.svelte';
    import PatternSelect from './PatternSelect.svelte';
    import { replaceState } from '$app/navigation';
    import { LucideX, LucidePlus, LucideChevronUp, LucideChevronDown } from '@lucide/svelte';

    let baseColor: ArrayValue<typeof Banner.COLORS> = $state('white');
    let layers: BannerLayer[] = $state([]);

    let generatedBanner = $derived(new Banner(baseColor, layers));

    function setHrefToBanner(banner: Banner) {
        const id = banner.to_id();
        const url = new URL(location.href);
        if (id !== 0n) {
            if (url.searchParams.get('id') == id.toString()) {
                return;
            }
            url.searchParams.set('id', id.toString());
        } else {
            if (url.searchParams.get('id') == null) {
                return;
            }
            url.searchParams.delete('id');
        }
        replaceState(url, {});
    }

    let hasLoadedSearchParams = $state(false);

    $effect(() => {
        if (hasLoadedSearchParams) {
            setHrefToBanner(generatedBanner);
        }
    });

    onMount(() => {
        const url = new URL(location.href);
        const paramBannerId = url.searchParams.get('id');
        if (paramBannerId !== null && /^\d+$/.test(paramBannerId)) {
            const parsedParamBannerId = BigInt(paramBannerId);
            if (parsedParamBannerId <= Banner.max_id(Banner.MAX_LAYERS)) {
                const paramBanner = Banner.from_id(parsedParamBannerId);
                baseColor = paramBanner.baseColor;
                layers = paramBanner.layers;
            }
        }
        hasLoadedSearchParams = true;
    });
</script>

<svelte:head>
    <title>Minecraft Banner Editor</title>
</svelte:head>

<div class="grid h-screen grid-cols-[1fr_1fr] gap-2 p-2">
    <div class="flex flex-col gap-2 rounded-lg bg-orange-100 p-2 shadow-lg">
        <div class="flex flex-col gap-2">
            <label for="color" class="font-medium text-gray-600">Base Color:</label>
            <ColorSelect bind:color={baseColor} />
        </div>
        <div class="flex flex-col items-center gap-2">
            <span class="text-xl font-medium text-gray-600">Layers</span>
            {#if layers.length == 0}
                <span
                    class="w-full rounded border border-gray-200 bg-white p-2 text-center text-sm font-medium text-gray-400 italic shadow-sm"
                >
                    No banner layers.<br />Click the button below to add a new layer.
                </span>
            {/if}
            {#each layers as layer, index (index)}
                <div
                    class="flex w-full items-center justify-between gap-2 rounded border border-gray-200 bg-white px-4 py-2 shadow-sm"
                >
                    <div class="flex items-center gap-6">
                        <div class="flex flex-col gap-2">
                            <button
                                class="flex w-12 cursor-pointer items-center justify-center rounded bg-blue-100 transition hover:bg-blue-200 disabled:cursor-not-allowed"
                                disabled={index == 0}
                                onclick={() => {
                                    if (index == 0) {
                                        return;
                                    }
                                    const swapIndex = index - 1;
                                    const temp = layers[swapIndex];
                                    layers[swapIndex] = layers[index];
                                    layers[index] = temp;
                                }}
                            >
                                <LucideChevronUp />
                            </button>
                            <button
                                class="flex w-12 cursor-pointer items-center justify-center rounded bg-blue-100 transition hover:bg-blue-200 disabled:cursor-not-allowed"
                                disabled={index >= layers.length - 1}
                                onclick={() => {
                                    if (index >= layers.length - 1) {
                                        return;
                                    }
                                    const swapIndex = index + 1;
                                    const temp = layers[swapIndex];
                                    layers[swapIndex] = layers[index];
                                    layers[index] = temp;
                                }}
                            >
                                <LucideChevronDown />
                            </button>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="flex flex-col gap-1">
                                <label for="layer{index}_color" class="text-xs text-gray-500"
                                    >Color:</label
                                >
                                <ColorSelect bind:color={layer.color} />
                            </div>
                            <div class="flex flex-col gap-1">
                                <label for="layer{index}_pattern" class="text-xs text-gray-500">
                                    Pattern:
                                </label>
                                <PatternSelect color={layer.color} bind:pattern={layer.pattern} />
                            </div>
                        </div>
                    </div>
                    <button
                        class="flex aspect-square h-10 cursor-pointer items-center justify-center rounded bg-red-100 text-2xl text-red-700 transition hover:bg-red-200"
                        onclick={() => (layers = layers.filter((_, i) => i !== index))}
                    >
                        <LucideX />
                    </button>
                </div>
            {/each}
            {#if layers.length < Banner.MAX_LAYERS}
                <div>
                    <button
                        class="flex cursor-pointer items-center justify-center self-start rounded bg-blue-100 px-4 py-2 transition hover:bg-blue-200"
                        onclick={() => {
                            layers = [...layers, { color: 'white', pattern: 'border' }];
                        }}
                    >
                        New Layer
                        <LucidePlus />
                    </button>
                </div>
            {/if}
        </div>
    </div>
    <div class="rounded-lg border border-gray-200 bg-blue-100 p-6 shadow-lg">
        <BigBannerView banner={generatedBanner} />
    </div>
</div>
