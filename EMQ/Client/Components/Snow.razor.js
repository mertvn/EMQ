const random = (min, max) => min + Math.random() * (max - min);

// A soft point of light, with no hard outline even on the closest flakes.
function snowSprite(color) {
    const image = document.createElement("canvas");
    image.width = image.height = 32;
    const ctx = image.getContext("2d");
    const softness = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    softness.addColorStop(0, color);
    softness.addColorStop(.25, color + "da");
    softness.addColorStop(.5, color + "72");
    softness.addColorStop(.75, color + "18");
    softness.addColorStop(1, color + "00");
    ctx.fillStyle = softness;
    ctx.fillRect(0, 0, 32, 32);
    return image;
}

function makeFlake() {
    // Most snow is distant. Flakes passing close by move faster and lose focus.
    const depth = Math.random() ** 1.7;
    const size = (2.4 + depth * 8) * random(.75, 1.2);
    const focus = 1 - Math.abs(depth - .45) * 1.3;
    return {
        x: Math.random(),
        y: Math.random(),
        size,
        opacity: random(.56, .98) * focus,
        speed: (32 + depth * 135) * random(.75, 1.25),
        phase: random(0, Math.PI * 2),
        frequency: random(.7, 2.1)
    };
}

class Snowfall extends HTMLElement {
    connectedCallback() {
        const canvas = document.createElement("canvas");
        this.replaceChildren(canvas);
        const ctx = canvas.getContext("2d");
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        const white = snowSprite("#f8fcff");
        const shaded = snowSprite("#8da2b6");
        const flakes = [];
        let width, height;
        let previous = 0, time = 0;

        const resize = () => {
            if (width === this.clientWidth && height === this.clientHeight) return;
            width = this.clientWidth;
            height = this.clientHeight;
            const area = width * height;
            // Cap the backing buffer on high-DPI and ultrawide displays.
            const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3_500_000 / area));
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.imageSmoothingQuality = "medium";
            const count = Math.max(70, Math.min(1000, Math.round(area / 2400)));
            if (flakes.length > count) flakes.length = count;
            while (flakes.length < count) flakes.push(makeFlake());
        };

        const draw = now => {
            this.frame = requestAnimationFrame(draw);
            const quiet = motion.matches;
            if (!width || !height || now - previous < (quiet ? 40 : 16)) return;
            const dt = Math.min((now - previous) / 1000, .06) * (quiet ? .35 : 1);
            previous = now;
            time += dt;

            const sprite = document.documentElement.dataset.bsTheme === "light" ? shaded : white;
            ctx.clearRect(0, 0, width, height);

            // A shared breeze moves through the scene while each flake flutters independently.
            const wind = .12 + .26 * Math.sin(time * .43) + .14 * Math.sin(time * .91);
            for (const flake of flakes) {
                const { size, speed, phase, frequency } = flake;
                const flutter = Math.sin(time * frequency + phase);
                const gust = Math.sin(time * .8 + flake.y * 5 - flake.x * 3);
                flake.x += speed * (wind + .24 * flutter + .18 * gust) * dt / width;
                flake.y += speed * (1 + .09 * flutter) * dt / height;

                if (flake.y * height > height + size) {
                    flake.y = -size / height;
                    flake.x = Math.random();
                }
                if (flake.x * width < -size) flake.x = 1 + size / width;
                if (flake.x * width > width + size) flake.x = -size / width;

                const length = size + speed * .009;
                ctx.globalAlpha = flake.opacity;
                ctx.drawImage(sprite, flake.x * width - size / 2, flake.y * height - length / 2, size, length);
            }
        };

        this.observer = new ResizeObserver(resize);
        this.observer.observe(this);
        resize();
        this.frame = requestAnimationFrame(draw);
    }

    disconnectedCallback() {
        this.observer.disconnect();
        cancelAnimationFrame(this.frame);
    }
}

customElements.define("emq-snow", Snowfall);
