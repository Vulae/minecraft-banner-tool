<script lang="ts">
    import { Banner } from '$lib/banner';
    import DisplayImageData from '$lib/components/DisplayImageData.svelte';
    import { BASE_PATH } from '$lib/path';

    const EXAMPLE_BANNERS_IDS: { [key: string]: bigint } = {
        trans_heart: 1460279421074984176n,
        trans_flag: 70268890830197503n,
        bi_flag: 1967167156500517n,
        hacked_globe: 1103467622159827n,
        unnamed_1: 585926884936030380n,
        rainbow: 732176979391443n,
        fox: 327545674478910048n,
        nether_portal: 2980345183229n,
        aether_portal: 2776112257660n,
        globe: 880823220709804759n,
        ender_orb: 110437937102499n,
        angel: 1135804546202167947n,
        bunny: 282889878921603728n,
        fire: 599008421576909555n,
        dragon: 289495791267682608n,
        pirate: 79309632893571n,
        night_skeleton: 331517774646505835n,
        gay_bricks: 683131112403038245n,
        dark_angel: 325351252130675n,
        end_crystal: 1426917865171n,
        pheonix: 289855982759822967n,
        mirror: 74047183833051771n,
        cool_bunny: 6617084736246398n,
        navi: 17016488554483n,
        wither: 488628705669804067n,
        bee: 331212030597724871n,
        mojang: 555754301513043n,
        warden: 976721661852671011n,
        panda: 548315070493168n,
        wolf: 1092418428283736161n,
        steel_door: 1678017n,
        ps: 357933362445177760n,
        pineapple: 650447526530840742n,
        wither_rose: 856292543312920224n,
        rose: 856294787134023563n,
        diamond_sword: 999134775015331n,
        flower: 827826055284312729n,
        crying_creeper: 1590797176383848n,
        blue_bricks: 7966804904811011n,
        technoblade: 728744439426596911n,
        earth_from_moon: 1151669289957581977n,
        fancy_heart: 1138104947216928879n,
        herobrine: 360105204695397456n
    };

    const EXAMPLE_BANNERS = Object.values(EXAMPLE_BANNERS_IDS).map((id) => Banner.from_id(id));

    function shuffleArray<T>(arr: T[]): T[] {
        let newArray = [...arr];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = newArray[i];
            newArray[i] = newArray[j];
            newArray[j] = temp;
        }
        return newArray;
    }
</script>

<svelte:head>
    <title>Minecraft Banner Tool</title>
</svelte:head>

{#snippet bannerSidebarPreview(banners: Banner[], direction: 'down' | 'up')}
    {@const bannersRandomized = shuffleArray(banners)}

    <div class="relative h-full max-h-screen overflow-hidden">
        <div
            class="flex h-full flex-col"
            style="animation: {direction === 'down'
                ? 'slide-down 120s linear infinite'
                : 'slide-up 120s linear infinite'}"
        >
            {#each bannersRandomized as banner}
                <a href="{BASE_PATH}/editor?id={banner.to_id()}">
                    <DisplayImageData imageData={banner.generate_image('banner')} class="w-32" />
                </a>
            {/each}
            {#each bannersRandomized as banner}
                <a href="{BASE_PATH}/editor?id={banner.to_id()}">
                    <DisplayImageData imageData={banner.generate_image('banner')} class="w-32" />
                </a>
            {/each}
        </div>
    </div>

    <style>
        @keyframes slide-down {
            0% {
                transform: translateY(0%);
            }
            100% {
                transform: translateY(-50%);
            }
        }
        @keyframes slide-up {
            0% {
                transform: translateY(-50%);
            }
            100% {
                transform: translateY(0%);
            }
        }
    </style>
{/snippet}

<div
    class="flex h-full items-center justify-between bg-gradient-to-b from-cyan-300 via-white to-red-300"
>
    <div class="flex h-full">
        {@render bannerSidebarPreview(EXAMPLE_BANNERS, 'down')}
        {@render bannerSidebarPreview(EXAMPLE_BANNERS, 'up')}
    </div>
    <div class="flex flex-col items-center gap-10">
        <a
            href="{BASE_PATH}/editor"
            class="flex aspect-square max-w-48 items-center justify-center rounded-lg bg-amber-200 text-center text-4xl font-bold shadow-xl transition hover:bg-amber-300"
        >
            Create New Banner
        </a>
        <a
            href="{BASE_PATH}/list"
            class="flex aspect-square max-w-48 items-center justify-center rounded-lg bg-blue-200 text-center text-4xl font-bold shadow-xl transition hover:bg-blue-300"
        >
            View All Banners
        </a>
    </div>
    <div class="flex h-full">
        {@render bannerSidebarPreview(EXAMPLE_BANNERS, 'up')}
        {@render bannerSidebarPreview(EXAMPLE_BANNERS, 'down')}
    </div>
</div>
