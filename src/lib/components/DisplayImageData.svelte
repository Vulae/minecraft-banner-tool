<script lang="ts">
    let {
        class: _class = '',
        imageData,
        rendering = 'auto'
    }: {
        class?: string;
        imageData?: ImageData;
        rendering?: 'auto' | 'smoothed' | 'pixelated';
    } = $props();

    let pixelated = $state(false);

    $effect(() => {
        if (imageData && canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                canvas.width = imageData.width;
                canvas.height = imageData.height;
                ctx.putImageData(imageData, 0, 0);
                switch (rendering) {
                    case 'smoothed': {
                        pixelated = false;
                        break;
                    }
                    case 'pixelated': {
                        pixelated = true;
                        break;
                    }
                    case 'auto':
                    default: {
                        pixelated = imageData.width * imageData.height < 128 * 128;
                    }
                }
            }
        }
    });

    let canvas: HTMLCanvasElement;
</script>

<canvas bind:this={canvas} class={_class} style:image-rendering={pixelated ? 'pixelated' : 'auto'}
></canvas>
