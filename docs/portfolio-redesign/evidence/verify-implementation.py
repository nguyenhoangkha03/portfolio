"""Verify the live portfolio and Swarm against a local Vite server."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

evidence = Path(os.getenv("PORTFOLIO_QA_EVIDENCE_DIR", Path(__file__).parent))
evidence.mkdir(parents=True, exist_ok=True)
url = os.getenv("PORTFOLIO_QA_URL", "http://127.0.0.1:5188/")
live_url = url + "?swarm=off"
report = {"url": url}
hud_selector = ".swarm-hud"
active_selector = "[data-swarm-active]"
effects_selector = "[data-swarm-preparing],.swarm-canvas,[data-swarm-state],[style*='--swarm-reveal'],[style*='--swarm-media']"


def assert_live(page):
    page.locator(hud_selector).wait_for(state="detached")
    assert not page.locator(f"{active_selector},{effects_selector}").count()


def assert_focused(page, selector):
    page.wait_for_function("(selector) => document.activeElement?.matches(selector)", arg=selector)


def pause_when_building(page, selector, min_media=0):
    page.evaluate("""({selector, minMedia}) => {
      const observer = new MutationObserver(() => {
        const pause = document.querySelector('.swarm-hud button:not([aria-pressed]):not(.swarm-live)');
        const layer = document.querySelector(selector);
        if (!pause || pause.disabled || !layer) return;
        if (minMedia && parseFloat(layer.style.getPropertyValue('--swarm-media')) < minMedia) return;
        observer.disconnect();
        pause.click();
      });
      observer.observe(document.querySelector('main'), {
        attributes: true, subtree: true, attributeFilter: ['data-swarm-state', 'style']
      });
    }""", {"selector": selector, "minMedia": min_media})


def open_studio(page):
    page.goto(url + "#studio")
    page.locator("#studio > button").click()


def verify_email(page):
    mode = {"status": 200, "posts": 0}

    def mock_email(route):
        headers = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "content-type",
        }
        if route.request.method == "OPTIONS":
            route.fulfill(status=204, headers=headers)
        elif route.request.method == "POST":
            mode["posts"] += 1
            route.fulfill(status=mode["status"], headers=headers, body="Mock EmailJS response")
        else:
            route.abort()

    page.route("https://api.emailjs.com/**", mock_email)
    form = page.locator("#contact form")
    for status, outcome in [(200, "success"), (503, "error")]:
        mode["status"] = status
        for field, value in {
            "first_name": "QA", "last_name": "Local", "user_email": "qa@example.test",
            "subject": "Mock submission", "message": "This is a locally intercepted browser test.",
        }.items():
            form.locator(f"#contact-{field}").fill(value)
        form.locator("button[type=submit]").click()
        form.locator(f".form-status.{outcome}").wait_for()
    assert mode["posts"] == 2
    assert form.locator(".form-status.error a[href^='mailto:']").is_visible()
    page.unroute("https://api.emailjs.com/**", mock_email)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    )
    report["browser"] = browser.version
    for width, height in [(1920, 1080), (1440, 900), (1280, 720), (768, 1024), (390, 844), (320, 568)]:
        page = browser.new_page(viewport={"width": width, "height": height}, locale="vi")
        page.goto(live_url, wait_until="networkidle")
        page.locator("h1").wait_for()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), width
        assert not page.locator(".spatial-canvas").count()
        if width in (1920, 1440, 390, 320):
            page.screenshot(path=evidence / f"after-live-{width}.jpg", quality=88)
            if width in (1440, 390):
                page.locator("#projects").evaluate("(section) => section.scrollIntoView({behavior: 'instant'})")
                page.locator(".archive-image img").first.evaluate("(img) => img.decode()")
                page.screenshot(path=evidence / f"after-live-work-{width}.jpg", quality=88)
        page.close()
    report["widths"] = [1920, 1440, 1280, 768, 390, 320]
    page = browser.new_page(viewport={"width": 1440, "height": 900}, locale="en")
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(live_url)
    for i, count in enumerate([9, 5, 1, 3]):
        page.locator(".archive-filters button").nth(i).click()
        assert page.locator(".archive-card").count() == count
    page.locator(".archive-filters button").first.click()
    page.locator(".archive-card").first.click()
    page.locator("dialog[open]").wait_for()
    page.keyboard.press("Escape")
    assert not page.locator("dialog[open]").count()
    page.locator("#contact button[type=submit]").click()
    assert page.locator("#contact .field-error").count() == 5
    assert page.request.get(url + "NguyenHoangKha.pdf").ok
    verify_email(page)
    page.locator(".language-button").click()
    assert page.locator("html").get_attribute("lang") == "vi"
    page.locator(".language-button").click()
    page.locator(".theme-button").click()
    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    page.screenshot(path=evidence / "after-live-light.jpg", quality=88, animations="disabled")
    page.locator(".theme-button").click()
    assert not errors, errors
    report["live"] = "filters 9/5/1/3, dialog Esc, form validation, mocked EmailJS 200/503, CV, language, theme"
    page.goto(url + "#main-content", wait_until="networkidle")
    page.evaluate("""window.swarmLog=[];new MutationObserver(()=>{
      const hud=document.querySelector('.swarm-hud'), bar=hud?.querySelector('[role=progressbar]');
      if(bar)swarmLog.push([hud.dataset.phase,+bar.getAttribute('aria-valuenow'),+bar.getAttribute('aria-valuemax'),scrollY]);
    }).observe(document.querySelector('#root'),{subtree:true,attributes:true,attributeFilter:['aria-valuenow','data-phase']})""")
    hero_layers = page.locator("#home [data-swarm]").count()
    pause_when_building(page, "#home [data-swarm='image'][data-swarm-state='building']", min_media=55)
    page.locator(".editorial-tour-button").click()
    hud = page.locator(hud_selector)
    hud.get_by_role("button", name="Auto-scroll").click()
    hud.get_by_role("button", name="Resume").wait_for()
    page.screenshot(path=evidence / "after-swarm-hero.jpg", quality=90)
    before = hud.get_by_role("progressbar").get_attribute("aria-valuenow")
    page.wait_for_timeout(500)
    assert hud.get_by_role("progressbar").get_attribute("aria-valuenow") == before
    pause_when_building(page, ".archive-image[data-swarm-state=building]")
    hud.locator("select").select_option("3")
    hud.get_by_role("button", name="Resume").click()
    page.wait_for_function("document.querySelector('.archive-image[data-swarm-state=building]') && document.querySelector('.swarm-hud[data-paused=true]')")
    gallery_scroll = page.evaluate("scrollY")
    page.wait_for_timeout(160)
    assert page.evaluate("scrollY") == gallery_scroll
    page.screenshot(path=evidence / "after-swarm-work.jpg", quality=89)
    hud.get_by_role("button", name="Resume").click()
    hud.wait_for(state="detached", timeout=45000)
    assert_live(page)
    assert_focused(page, ".swarm-replay")
    trace = page.evaluate("window.swarmLog")
    assert {"build", "gather", "return", "flock"} <= {entry[0] for entry in trace}, trace[-15:]
    assert any(item[0] == "build" and item[1] == hero_layers and item[3] == 0 for item in trace), trace[:20]
    counts = [e[1] for e in trace]
    assert counts == sorted(counts) and counts[-1] == trace[-1][2], trace[-10:]
    report["full_tour"] = {"layers": counts[-1], "hero_layers_completed_at_scroll_top": hero_layers, "phase_sequence": list(dict.fromkeys(e[0] for e in trace)), "max_scroll": max(x[3] for x in trace), "end_scroll": page.evaluate("scrollY"), "trace": trace}
    for i in range(5):
        page.locator(".swarm-replay").click()
        page.locator("[data-swarm-active]").wait_for(state="attached")
        assert page.locator(".swarm-canvas").count() == 1
        assert hud.get_by_role("progressbar").get_attribute("aria-valuenow") == "0"
        if i == 0:
            page.get_by_role("button", name="Go Live").click()
        else:
            page.keyboard.press("Escape")
        assert_live(page)
        assert_focused(page, ".swarm-replay")
    report["replay"] = "five starts, Go Live and Escape, no overlay or concealment left"
    page.locator(".swarm-replay").click()
    page.locator("[data-swarm-active]").wait_for(state="attached")
    page.set_viewport_size({"width": 1250, "height": 760})
    assert_live(page)
    assert_focused(page, ".swarm-replay")
    report["resize_abort"] = True

    page.locator(".swarm-replay").click()
    page.locator(active_selector).wait_for(state="attached")
    page.emulate_media(reduced_motion="reduce")
    assert_live(page)
    assert not page.locator(".editorial-tour-button,.swarm-replay").count()
    page.emulate_media(reduced_motion="no-preference")
    page.locator(".swarm-replay").wait_for()
    report["runtime_reduced_motion"] = True

    page.goto(url + "?mode-test=scroll")
    page.locator(active_selector).wait_for(state="attached")
    assert_focused(page, "body")
    auto = hud.get_by_role("button", name="Auto-scroll")
    assert auto.get_attribute("aria-pressed") == "false"
    hud.get_by_text("Scroll to build the next section").wait_for()
    assert page.evaluate("scrollY") == 0
    first_count = int(hud.get_by_role("progressbar").get_attribute("aria-valuenow"))
    gallery_scroll = page.locator(".archive-image").first.evaluate(
        "(layer) => Math.round(layer.getBoundingClientRect().top + scrollY - 200)"
    )
    page.mouse.move(640, 350)
    page.mouse.wheel(0, gallery_scroll)
    page.wait_for_function("(target) => Math.abs(scrollY - target) <= 2", arg=gallery_scroll)
    page.locator(".archive-image[data-swarm-state=building]").first.wait_for(state="attached")
    page.wait_for_function(
        "(count) => +document.querySelector('.swarm-progress')?.getAttribute('aria-valuenow') > count",
        arg=first_count,
    )
    assert abs(page.evaluate("scrollY") - gallery_scroll) <= 2
    page.keyboard.press("End")
    page.locator("#studio [data-swarm-state=building]").first.wait_for(state="attached")
    page.locator(".swarm-replay").wait_for()
    assert_live(page)
    assert page.evaluate("Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight) < 2")
    page.reload()
    page.locator(active_selector).wait_for(state="attached")
    page.get_by_role("button", name="Go Live").click()
    assert_live(page)
    report["manual_scroll"] = "starts on entry and reload without moving focus or auto-scrolling; wheel builds Gallery; End restores skipped content and builds Studio at the bottom"

    page.goto(url + "?mode-test=interruption")
    page.locator(active_selector).wait_for(state="attached")
    auto.click()
    assert auto.get_attribute("aria-pressed") == "true"
    page.mouse.move(640, 350)
    page.mouse.wheel(0, gallery_scroll)
    page.wait_for_function("scrollY > 600")
    assert auto.get_attribute("aria-pressed") == "false"
    assert page.locator(active_selector).count() == 1
    page.keyboard.press("Escape")
    assert_live(page)
    report["scroll_handoff"] = "wheel switches auto-scroll back to manual without closing Swarm"
    assert not errors, errors
    page.close()
    for version, opts in [("motion", {"reduced_motion": "reduce"}), ("no_js", {"java_script_enabled": False}), ("off", {})]:
        page = browser.new_page(**opts)
        page.goto(url + ("?swarm=off" if version == "off" else ""))
        assert page.locator("h1").count() == 1
        assert not page.locator(".editorial-tour-button").count()
        if version == "no_js":
            assert page.locator("noscript a[href^='mailto:']").is_visible()
            assert page.locator("noscript a[href$='.pdf']").is_visible()
        page.close()
    report["fallbacks"] = "reduced motion, swarm=off, HTML without JavaScript"
    mobile = browser.new_page(
        viewport={"width": 390, "height": 844}, locale="vi", has_touch=True, is_mobile=True, device_scale_factor=2,
    )
    mobile.goto(live_url)
    trigger = mobile.locator(".mobile-menu-trigger")
    trigger.focus()
    mobile.keyboard.press("Enter")
    menu = mobile.locator("#mobile-navigation")
    menu.wait_for()
    assert mobile.locator("#main-content").evaluate("(main) => main.inert")
    assert_focused(mobile, "#mobile-navigation button")
    mobile.keyboard.press("Shift+Tab")
    assert_focused(mobile, "#mobile-navigation nav a:last-child")
    mobile.keyboard.press("Tab")
    assert_focused(mobile, "#mobile-navigation button")
    mobile.keyboard.press("Escape")
    menu.wait_for(state="detached")
    assert_focused(mobile, ".mobile-menu-trigger")
    trigger.tap()
    menu.locator('a[href="#projects"]').tap()
    mobile.wait_for_function("location.hash === '#projects' && scrollY > 500")
    assert not mobile.locator("#main-content").evaluate("(main) => main.inert")
    mobile.goto(url)
    mobile.locator(active_selector).wait_for(state="attached")
    mobile.locator(".swarm-hud[data-phase=build]").wait_for()
    assert mobile.locator(".swarm-count").inner_text().split("/")[-1].strip() == "5 cursor"
    touch = mobile.context.new_cdp_session(mobile)
    for event_type, y in [("touchStart", 570), ("touchMove", 460), ("touchMove", 240), ("touchMove", 110), ("touchEnd", 0)]:
        touch.send("Input.dispatchTouchEvent", {
            "type": event_type, "touchPoints": [] if event_type == "touchEnd" else [{"x": 180, "y": y}],
        })
    mobile.wait_for_function("scrollY > 150")
    mobile.set_viewport_size({"width": 390, "height": 780})
    mobile.wait_for_function("innerHeight === 780")
    assert mobile.locator(active_selector).count() == 1
    mobile.screenshot(path=evidence / "after-swarm-mobile.jpg", quality=89)
    mobile.locator(".swarm-live").tap()
    assert_live(mobile)
    trigger.tap()
    assert mobile.locator(".swarm-replay").evaluate("(button) => button.inert")
    mobile.keyboard.press("Escape")
    mobile.close()
    report["mobile"] = "390 × 844 DPR 2 touch emulation, menu focus loop, Escape, anchor, 5-cursor Swarm"

    studio = browser.new_page(viewport={"width": 1280, "height": 800}, locale="en")
    open_studio(studio)
    studio.locator("html[data-webgl=ready]").wait_for(state="attached", timeout=45000)
    assert studio.locator("#studio .tour-stop").count() == 3
    studio.locator("#studio > button").click()
    studio.locator(".spatial-canvas").wait_for(state="detached")
    studio.close()

    fallback = browser.new_page(locale="en")
    fallback.route("**/SpatialScene*", lambda route: route.abort())
    open_studio(fallback)
    fallback.locator(".scene-fallback").wait_for()
    assert fallback.locator("#studio .tour-stop").count() == 3
    fallback.locator("#studio > button").click()
    fallback.locator(".scene-fallback").wait_for(state="detached")
    fallback.close()
    report["studio"] = "lazy-load/ready/close with Chrome SwiftShader, unavailable chunk shows fallback and three notes"

    fallback = browser.new_page(locale="en")
    fallback.add_init_script("""
      const acquire = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...options) {
        if (type === '2d' && this.matches('.swarm-canvas')) return null;
        return acquire.call(this, type, ...options);
      };
    """)
    fallback.goto(url)
    fallback.locator(".swarm-replay").wait_for()
    assert_live(fallback)
    fallback.locator("#home h1").wait_for()
    fallback.close()
    report["canvas_unavailable"] = "Live page remains available after 2D context failure"
    slow = browser.new_page(locale="en")
    slow.add_init_script("""
      const decode = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = function() {
        return this.closest('.editorial-portrait') ? new Promise(() => {}) : decode.call(this);
      };
    """)
    slow.goto(url)
    slow.locator(".swarm-hud[data-phase=preparing] .swarm-live").click()
    assert_live(slow)
    slow.locator(".swarm-replay").click()
    slow.locator(active_selector).wait_for(state="attached", timeout=4000)
    assert slow.locator(".swarm-canvas").count() == 1
    slow.keyboard.press("Escape")
    assert_live(slow)
    slow.close()
    report["slow_resource"] = "skip while preparing, replay after decode deadline, single canvas"
    deep_link = browser.new_page(viewport={"width": 1440, "height": 900})
    for section in ("projects", "contact", "studio"):
        deep_link.goto(url + "?direct=" + section + "#" + section)
        deep_link.wait_for_function("scrollY > 100")
        assert_live(deep_link)
        assert deep_link.locator(f"#{section}").evaluate(
            "(section) => Math.abs(section.getBoundingClientRect().top) < innerHeight / 2"
        )
    deep_link.reload()
    deep_link.wait_for_function("scrollY > 100")
    cdp = deep_link.context.new_cdp_session(deep_link)
    cdp.send("Emulation.setDeviceMetricsOverride", {
        "width": 720, "height": 450, "deviceScaleFactor": 2, "mobile": False,
        "screenWidth": 1440, "screenHeight": 900,
    })
    deep_link.goto(live_url)
    assert deep_link.evaluate("document.documentElement.scrollWidth === innerWidth")
    deep_link.locator(".mobile-menu-trigger").wait_for()
    deep_link.close()
    report["direct_links"] = "projects/contact/studio deep links and reload; 720 CSS px at DPR 2"
    browser.close()

(evidence / "implementation-browser.json").write_text(json.dumps(report, indent=2), encoding="utf8")
print(json.dumps({**report, "full_tour": {k: v for k, v in report["full_tour"].items() if k != "trace"}}, indent=2))

