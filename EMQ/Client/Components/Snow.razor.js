const random = (min, max) => min + Math.random() * (max - min);

function makeFlake() {
    // Most snow is distant. Nearby flakes are larger, faster and less in focus.
    const depth = Math.random() ** 1.7;
    const size = (2.4 + depth * 8) * random(.75, 1.2);
    const focus = 1 - Math.abs(depth - .45) * 1.3;
    const speed = (32 + depth * 135) * random(.75, 1.25);
    const flake = document.createElement("span");
    const style = flake.style;
    style.left = random(-4, 104) + "%";
    style.width = size + "px";
    style.height = (size + speed * .009) + "px";
    style.opacity = random(.56, .98) * focus;
    style.setProperty("--speed", speed);
    style.setProperty("--sway", speed * random(.09, .26) + "px");
    style.setProperty("--period", random(1.5, 4) + "s");
    style.setProperty("--phase", -Math.random());
    return flake;
}

class Snowfall extends HTMLElement {
    connectedCallback() {
        this.observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            if (!width || !height) return;
            this.style.setProperty("--height", height);
            const count = Math.max(70, Math.min(1000, Math.round(width * height / 2400)));
            while (this.childElementCount > count) this.lastElementChild.remove();
            while (this.childElementCount < count) this.append(makeFlake());
        });
        this.observer.observe(this);
    }

    disconnectedCallback() {
        this.observer.disconnect();
    }
}

customElements.define("emq-snow", Snowfall);
