// Films on YouTube without the ads before and in them. They come from the same servers as the film, so no list can leave them out. But the player only
// shows those that its data tells of: we take them out of that before it looks. This is a plugin because it is about one website, and it stops working
// whenever that changes how it does this. Ads that the server puts into the film itself stay.
{
    const told = ['adPlacements', 'adSlots', 'playerAds', 'adBreakHeartbeatParams']
    const clean = x => {
        if (x === null || typeof x !== 'object') return x
        for (const y of [x, x.playerResponse]) if (y !== null && typeof y === 'object') for (const name of told) if (name in y) delete y[name]
        return x
    }

    // The first film stands in the page.
    let first
    Object.defineProperty(window, 'ytInitialPlayerResponse', { configurable: true, enumerable: true, get: () => first, set(x) { first = clean(x) } })
    // Those after that are fetched.
    JSON.parse = new Proxy(JSON.parse, { apply: (f, self, words) => clean(Reflect.apply(f, self, words)) })
    Response.prototype.json = new Proxy(Response.prototype.json, { apply: (f, self, words) => Reflect.apply(f, self, words).then(clean) })

    // One that plays all the same goes to its end.
    const skip = ({ target }) => {
        const player = target instanceof HTMLVideoElement && target.closest('.html5-video-player')
        if (!player || !player.classList.contains('ad-showing')) return
        player.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button')?.click()
        if (Number.isFinite(target.duration) && target.currentTime < target.duration - 0.1) target.currentTime = target.duration
    }
    for (const name of ['loadedmetadata', 'playing', 'timeupdate']) document.addEventListener(name, skip, true)
}
