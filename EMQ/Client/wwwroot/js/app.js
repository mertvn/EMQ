    /*!
     * Color mode toggler for Bootstrap's docs (https://getbootstrap.com/)
     * Copyright 2011-2023 The Bootstrap Authors
     * Licensed under the Creative Commons Attribution 3.0 Unported License.
     */

    (async function ThemeStuff() {
        'use strict'

        const getStoredTheme = () => localStorage.getItem('theme')
        const setStoredTheme = theme => localStorage.setItem('theme', theme)

        const getPreferredTheme = () => {
            const storedTheme = getStoredTheme()
            if (storedTheme) {
                return storedTheme
            }

            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        }

        const setTheme = theme => {
            // console.log("setTheme " + theme)
            if (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                document.documentElement.setAttribute('data-bs-theme', 'dark')
            } else {
                document.documentElement.setAttribute('data-bs-theme', theme)
            }
        }

        setTheme(getPreferredTheme())

        const showActiveTheme = async (theme, focus = false) => {
            // console.log("showActiveTheme " + theme)
            let themeSwitcher;
            while (true) {
                themeSwitcher = document.querySelector('#bd-theme')
                if (!themeSwitcher) {
                    console.log("themeSwitcher was not found")
                    await new Promise(r => setTimeout(r, 2000));
                } else {
                    console.log("themeSwitcher was found")
                    break;
                }
            }

            // const isCustomTheme = theme === 'wuffles'; // convert to array includes check when necessary
            // if (isCustomTheme){
            //     const link = document.createElement('link');
            //     link.id = 'customTheme';
            //     link.rel = 'stylesheet';
            //     link.href = `css/${theme}.css`;
            //     document.head.appendChild(link);
            // }
            // else {
            //     const customTheme = document.head.querySelector('link#customTheme');
            //     if (customTheme){
            //         document.head.removeChild(customTheme)
            //     }
            // }

            const themeSwitcherText = document.querySelector('#bd-theme-text')
            // const activeThemeIcon = document.querySelector('.theme-icon-active use')
            const btnToActive = document.querySelector(`[data-bs-theme-value="${theme}"]`)
            // const svgOfActiveBtn = btnToActive.querySelector('svg use').getAttribute('href')

            document.querySelectorAll('[data-bs-theme-value]').forEach(element => {
                element.classList.remove('active')
                element.setAttribute('aria-pressed', 'false')
            })

            btnToActive.classList.add('active')
            btnToActive.setAttribute('aria-pressed', 'true')
            // activeThemeIcon.setAttribute('href', svgOfActiveBtn)
            const themeSwitcherLabel = `${themeSwitcherText.textContent} (${btnToActive.dataset.bsThemeValue})`
            themeSwitcher.setAttribute('aria-label', themeSwitcherLabel)

            if (focus) {
                themeSwitcher.focus()
            }
        }

        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            const storedTheme = getStoredTheme()
            if (storedTheme !== 'light' && storedTheme !== 'dark') {
                setTheme(getPreferredTheme())
            }
        })

        window.addEventListener('DOMContentLoaded', async () => {
            // console.log("DOMContentLoaded fired")
            await showActiveTheme(getPreferredTheme())

            document.querySelectorAll('[data-bs-theme-value]')
                .forEach(toggle => {
                    // console.log("found toggle")
                    toggle.addEventListener('click', async () => {
                        // console.log("clicked")
                        const theme = toggle.getAttribute('data-bs-theme-value')
                        setStoredTheme(theme)
                        setTheme(theme)
                        await showActiveTheme(theme, true)
                    })
                })
        })
    })();

    const beforeUnloadEvent = function (event) {
        event.preventDefault();
    };

    window.nekobakoClipboard = {
        pasteHandler: null,

        initialize(dropZone) {
            this.dispose();

            this.pasteHandler = event => {
                if (!dropZone.isConnected || dropZone.offsetParent === null || event.clipboardData.files.length === 0) {
                    return;
                }

                const input = dropZone.querySelector(".drop-zone-input");
                if (!input) {
                    return;
                }

                const clipboardFiles = new DataTransfer();
                for (const file of event.clipboardData.files) {
                    clipboardFiles.items.add(file);
                }

                input.files = clipboardFiles.files;
                input.dispatchEvent(new Event("change", {bubbles: true}));
                event.preventDefault();
            };

            document.addEventListener("paste", this.pasteHandler);
        },

        dispose() {
            if (!this.pasteHandler) {
                return;
            }

            document.removeEventListener("paste", this.pasteHandler);
            this.pasteHandler = null;
        }
    };

    function positionQuizSpotlight(stage) {
        const card = stage?.closest(".spotlighted-player");
        const roster = card?.closest("#playersDiv");
        const guess = card?.querySelector(".playerGuessDiv");
        const reveal = stage?.getAnimations()[0];
        if (!roster || !guess || !reveal) return;

        // Reveal the whole card, including multi-line guesses above the avatar.
        const originalLeft = roster.scrollLeft;
        const originalTop = window.scrollY;
        card.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        const shownLeft = roster.scrollLeft;
        const shownTop = window.scrollY;

        function aim() {
            const rect = card.getBoundingClientRect();
            const answer = guess.getBoundingClientRect();
            stage.style.setProperty("--x", rect.left + rect.width / 2 + "px");
            stage.style.setProperty("--y", rect.top + rect.height / 2 + "px");
            stage.style.setProperty("--bottom", rect.bottom + "px");
            stage.style.setProperty("--guess-origin", `${answer.left}px ${answer.top}px`);
            stage.style.setProperty("--guess-width", answer.width + "px");
            stage.style.setProperty("--guess-height", answer.height + "px");
        }

        function finish() {
            window.removeEventListener("scroll", aim, true);
            window.removeEventListener("resize", aim);
            // A skipped round can shrink the roster or page and clamp its scroll position.
            // Restore the previous view unless the user has scrolled it themselves.
            const maxLeft = roster.scrollWidth - roster.clientWidth;
            const maxTop = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            if (shownLeft !== originalLeft && roster.scrollLeft === Math.min(shownLeft, maxLeft)) {
                roster.scrollLeft = originalLeft;
            }
            if (shownTop !== originalTop && window.scrollY === Math.min(shownTop, maxTop)) {
                window.scrollTo({ top: originalTop, behavior: "instant" });
            }
        }

        aim();
        window.addEventListener("scroll", aim, true);
        window.addEventListener("resize", aim);
        reveal.finished.then(finish, finish);
    }

    function addQuizPageEventListeners() {
        addBeforeUnload();

        // necessary to prevent autofill popup on chromium, but only because we auto-focus after each song it seems
        let inputs = document.querySelectorAll('input[placeholder^="Enter "]');
        for (const input of inputs) {
            if (input) {
                // console.log(input)
                input.autocomplete = "off";
            }
        }
    }

    function removeQuizPageEventListeners() {
        removeBeforeUnload();
    }

    function addBeforeUnload() {
        addEventListener('beforeunload', beforeUnloadEvent);
    }

    function removeBeforeUnload() {
        removeEventListener('beforeunload', beforeUnloadEvent);
    }

    function scrollToEnd(element) {
        if (element) {
            element.scrollTop = element.scrollHeight;
        }
    }

    function isScrolledToEnd(element) {
        return !!element && element.scrollHeight - element.scrollTop - element.clientHeight <= 1;
    }

    function changeLocation(input) {
        window.location.href = input;
    }

    async function setVideoVolume(id, volume) {
        try {
            const video = document.getElementById(id);
            if (video) {
                video.volume = volume;
                // console.log("set video volume to " + volume)
            }
        } catch (err) {
            console.log(err)
        }
    }

    async function reloadVideo(id, startTime) {
        // console.log("here")
        try {
            const video = document.getElementById(id);
            if (video) {
                // console.log(video)
                console.log("seeking to startTime " + startTime)
                video.currentTime = startTime;
            }
        } catch (err) {
            console.log(err)
        }
    }

    async function getVideoPlaying(id) {
        try {
            const video = document.getElementById(id);
            if (video) {
                return !!(video.currentTime > 0 && !video.paused && !video.ended && video.readyState > 2);
            }
            return false;
        } catch (err) {
            console.log(err)
            return false;
        }
    }

    async function playVideo(id) {
        try {
            const video = document.getElementById(id);
            if (video) {
                video.play();
            }
        } catch (err) {
            console.log(err)
        }
    }

    async function resetVideo(id, startTime) {
        // console.log("here")
        try {
            const video = document.getElementById(id);
            if (video) {
                console.log(video);
                // return;

                // idk just do everything and hope it works
                // console.log("reset " + id)
                const parent = video.parentNode;
                parent.removeChild(video);
                parent.appendChild(video);
                console.log(video)
                video.load();
                video.currentTime = startTime;
                video.pause();
                video.play();
            }
        } catch (err) {
            console.log(err)
        }
    }

    async function getVideoBuffered(id) {
        try {
            const video = document.getElementById(id);
            if (video) {
                const ret = [];
                for (let index = 0; index < video.buffered.length; index++) {
                    const start = Math.round(video.buffered.start(index));
                    const end = Math.round(video.buffered.end(index));
                    ret[index] = {
                        index,
                        start,
                        end,
                    }
                }

                // console.log(JSON.stringify(ret))
                return ret;
            }
        } catch (err) {
            console.log(err)
        }
    }

    async function setVideoMuted(id, muted) {
        try {
            // console.log(`setVideoMuted ${id} ${muted}`)
            const video = document.getElementById(id);
            if (video !== null) {
                video.muted = muted;
            }
        } catch (err) {
            console.log(err)
        }
    }

    function downloadFile(filename, contentType, content) {
        const file = new File([content], filename, {type: contentType});
        const exportUrl = URL.createObjectURL(file);

        const a = document.createElement("a");
        document.body.appendChild(a);
        a.href = exportUrl;
        a.download = filename;
        a.target = "_self";
        a.click();

        URL.revokeObjectURL(exportUrl);
    }

    function getActiveElementName() {
        let ret = "";
        if (document !== null && document.activeElement !== null) {
            if (document.activeElement.id !== null) {
                ret = document.activeElement.id;
            } else if (document.activeElement.className !== null) {
                ret = document.activeElement.className;
            }
        }
        return ret;
    }

    function scrollElementIntoView(elementId, smooth) {
        const element = document.getElementById(elementId);
        if (element) {
            let top;
            if (element.offsetTop < element.parentElement.scrollTop || element.clientHeight > element.parentElement.clientHeight) {
                top = element.offsetTop;
            } else if (element.offsetTop + element.offsetHeight > element.parentElement.scrollTop + element.parentElement.clientHeight) {
                top = element.offsetTop + element.offsetHeight - element.parentElement.clientHeight;
            }

            const scrollableParent = getScrollableParent(element);
            if (scrollableParent) {
                const behavior = smooth ? "smooth" : "instant";
                scrollableParent.scrollTo({top: top, behavior: behavior});
            }
        }
    }

    function getScrollableParent(el) {
        // noinspection StatementWithEmptyBodyJS
        while ((el = el.parentElement) && window.getComputedStyle(el).overflowY.indexOf('scroll') === -1) ;
        return el;
    }

    function setFocus(selector) {
        let element = document.querySelector(selector);
        if (element !== null) element.focus();
    }

    function initAutoResize(elementId, containerSelector, minFontSize, maxFontSize) {
        const element = document.getElementById(elementId);
        if (!element) return;

        // Find the container if a selector is provided, otherwise use the element's parent
        const container = containerSelector
            ? element.closest(containerSelector)
            : element.parentElement;

        if (!container) return;

        // Find all related elements that should resize together
        const getRelatedElements = () => {
            // If element is in a list, get all auto-resize elements in that list
            const ul = element.closest('ul');
            if (ul) {
                return {
                    elements: ul.querySelectorAll('[id^="auto-resize-"]'),
                    list: ul
                };
            }
            // If standalone element with no container selector, just return the element itself
            if (!containerSelector) {
                return {
                    elements: [element],
                    list: null
                };
            }
            // If element is in a container, get all auto-resize elements in that container
            // TODO: UNTESTED!
            return {
                elements: container.querySelectorAll('[id^="auto-resize-"]'),
                list: null
            };
        };

        const checkFit = (elements, list) => {
            if (list) {
                // For list items, check the entire list's dimensions
                return list.scrollHeight <= container.clientHeight &&
                    list.scrollWidth <= container.clientWidth;
            } else {
                // For non-list elements, check each element individually
                return Array.from(elements).every(el => {
                    const parent = el.parentElement;
                    return parent.scrollHeight <= parent.clientHeight &&
                        parent.scrollWidth <= parent.clientWidth;
                });
            }
        };

        const resizeAll = () => {
            // A queued resize can outlive the guess when the next round replaces it.
            if (!element.isConnected) return;
            const { elements, list } = getRelatedElements();
            let low = minFontSize;
            let high = maxFontSize;
            let bestSize = minFontSize;

            while (low <= high) {
                const mid = Math.floor((low + high) / 2);

                // Apply size to all related elements
                elements.forEach(el => {
                    el.style.fontSize = `${mid}px`;
                });

                // Check if all content fits
                const contentFits = checkFit(elements, list);
                if (contentFits) {
                    bestSize = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }

            // Apply the best size to all elements
            elements.forEach(el => {
                el.style.fontSize = `${bestSize}px`;
            });
        };

        const observer = new ResizeObserver(resizeAll);

        // todo: might be a little overkill
        // Observe the container and all related elements
        observer.observe(container);
        const { elements, list } = getRelatedElements();
        if (list) {
            observer.observe(list); // Observe the list element if it exists
        }
        elements.forEach(el => {
            observer.observe(el);
        });

        // Initial resize
        resizeAll();

        return () => observer.disconnect();
    }

    window.keyCapture = {
        dotNetHelper: null,
        boundKeydownHandler: null,

        keydownHandler: function (e) {
            const targetTagName = e.target.tagName;
            if (targetTagName === 'INPUT' || targetTagName === 'TEXTAREA' || e.target.isContentEditable) {
                return;
            }

            // if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(e.code)) {
            //     e.preventDefault();
            // }

            if (this.dotNetHelper) {
                this.dotNetHelper.invokeMethodAsync('OnKeyDownFromJS', e.key, e.code, e.ctrlKey, e.shiftKey, e.altKey);
            }
        },

        initialize: function (dotNetHelper) {
            this.dotNetHelper = dotNetHelper;
            this.boundKeydownHandler = this.keydownHandler.bind(this);
            document.addEventListener('keydown', this.boundKeydownHandler);
        },

        dispose: function () {
            if (this.boundKeydownHandler) {
                document.removeEventListener('keydown', this.boundKeydownHandler);
                this.boundKeydownHandler = null;
            }

            if (this.dotNetHelper) {
                this.dotNetHelper.dispose();
                this.dotNetHelper = null;
            }
        }
    };

