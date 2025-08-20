<script lang="ts">
    import { prng } from '$lib';
    import { Banner } from '$lib/banner';
    import DisplayImageData from '$lib/components/DisplayImageData.svelte';
    import { LucideChevronLeft, LucideChevronRight } from '@lucide/svelte';

    const itemsPerPage = 64;
    let currentPage: bigint = $state(0n);
    const maxPage = Banner.max_id(Banner.MAX_LAYERS) / BigInt(itemsPerPage);

    let enableRandomizeId = $state(true);

    let pageInput: HTMLInputElement;

    let {
        onselectbanner = (_: Banner) => {}
    }: {
        onselectbanner?: (banner: Banner) => void;
    } = $props();

    interface LoadedBanner {
        id: bigint;
        banner: Banner;
        imageData: ImageData;
    }

    let banners: LoadedBanner[] = $derived.by(() => {
        const start = currentPage * BigInt(itemsPerPage);
        return Array.from({ length: itemsPerPage }, (_, i) => {
            const id = enableRandomizeId
                ? prng(BigInt(i) + start, Banner.max_id(Banner.MAX_LAYERS))
                : BigInt(i) + start;
            const banner = Banner.from_id(id);
            if (banner) {
                return {
                    id,
                    banner,
                    imageData: banner.generate_image('banner')
                };
            }
            return null;
        }).filter((banner): banner is LoadedBanner => banner !== null);
    });
</script>

<div class="flex max-h-[calc(100vh-1rem)] flex-col gap-2 rounded-lg bg-orange-100 py-2 shadow-lg">
    <div class="px-2">
        <div
            class="flex w-full items-center justify-between gap-2 rounded-lg bg-white px-4 py-2 shadow"
        >
            <div>
                <button
                    class="cursor-pointer rounded bg-blue-500 p-2 text-white hover:bg-blue-600 disabled:cursor-not-allowed"
                    onclick={() => {
                        if (currentPage > 0) {
                            currentPage -= 1n;
                        }
                    }}
                    disabled={currentPage === 0n}
                >
                    <LucideChevronLeft />
                </button>
                <button
                    class="cursor-pointer rounded bg-blue-500 p-2 text-white hover:bg-blue-600 disabled:cursor-not-allowed"
                    onclick={() => {
                        if (currentPage < maxPage) {
                            currentPage += 1n;
                        }
                    }}
                    disabled={currentPage >= maxPage}
                >
                    <LucideChevronRight />
                </button>
            </div>
            <div>
                <label for="randomize_order_checkbox">Randomize Order:</label>
                <input
                    id="randomize_order_checkbox"
                    type="checkbox"
                    bind:checked={enableRandomizeId}
                />
            </div>
            <div>
                <input
                    type="text"
                    value={currentPage.toString()}
                    maxlength={maxPage.toString().length}
                    bind:this={pageInput}
                    class="w-40 text-right"
                    style:appearance="textfield;"
                    onchange={() => {
                        const value = pageInput.value.trim();
                        if (value === '') {
                            currentPage = 0n;
                            pageInput.value = currentPage.toString();
                            return;
                        }
                        if (!/^\d+$/.test(value)) {
                            pageInput.value = currentPage.toString();
                            return;
                        }
                        currentPage = BigInt(value);
                        const min = 0n;
                        const max = Banner.max_id(Banner.MAX_LAYERS) / BigInt(itemsPerPage);
                        if (currentPage < min) currentPage = min;
                        if (currentPage > max) currentPage = max;
                        pageInput.value = currentPage.toString();
                    }}
                />
                / {Banner.max_id(Banner.MAX_LAYERS) / BigInt(itemsPerPage)}
            </div>
        </div>
    </div>
    <div class="overflow-scroll">
        <div
            class="grid gap-2 px-2"
            style:grid-template-columns="repeat(auto-fit, minmax(100px, 1fr))"
        >
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            {#each banners as { id, banner, imageData }}
                <!-- svelte-ignore a11y_click_events_have_key_events -->
                <!-- svelte-ignore event_directive_deprecated -->
                <button
                    class="flex cursor-pointer flex-col items-center rounded-xl bg-white p-2 shadow transition hover:bg-gray-50 hover:shadow-lg"
                    onclick={() => onselectbanner(banner)}
                    title="Banner #{id}"
                >
                    <DisplayImageData {imageData} class="mb-3 h-32" />
                </button>
            {/each}
        </div>
    </div>
</div>
