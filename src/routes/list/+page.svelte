<script lang="ts">
    import { Banner } from '$lib/banner';
    import BannerListView from './BannerListView.svelte';
    import BigBannerView from '$lib/components/BigBannerView.svelte';

    let selectedBanner: Banner | null = $state(null);
</script>

<svelte:head>
    <title>Minecraft Banner List</title>
</svelte:head>

<div class="grid grid-cols-[1fr_auto] gap-2 p-2">
    <BannerListView
        onselectbanner={(banner) => {
            selectedBanner = banner;
        }}
    />
    <div class="rounded-lg border border-gray-200 bg-blue-100 p-6 shadow-lg">
        {#if selectedBanner}
            <BigBannerView banner={selectedBanner} />
        {:else}
            <div class="p-4 text-gray-500">
                <p>Select a banner to see details</p>
            </div>
        {/if}
    </div>
</div>
