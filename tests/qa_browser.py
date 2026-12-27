#!/usr/bin/env python3
"""
Black-box end-to-end browser & offline QA suite using Playwright.
Note: Tracked in public Git; contains zero literal PII or local absolute paths.
Pass paths via CLI arguments or environment variables.
"""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import socketserver
import sys
import threading
from pathlib import Path
from typing import TYPE_CHECKING, Any
from urllib.parse import urlparse

if TYPE_CHECKING:
    from playwright.sync_api import Page

VIEWPORTS: list[tuple[int, int]] = [
    (1920, 1080),
    (1440, 900),
    (1366, 768),
    (1024, 768),
    (390, 844),
]

CORE_ROUTES: list[str] = [
    "/",
    "/about/",
    "/coursework/",
    "/projects/anime-popularity-lab/",
    "/reflection/",
    "/github/",
    "/presentation/",
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def start_static_server(directory: Path) -> tuple[ThreadedHTTPServer, str]:
    handler = functools.partial(QuietHandler, directory=str(directory))
    server = ThreadedHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, f"http://127.0.0.1:{port}"


def scroll_page_for_lazy_images(page: Page) -> None:
    page.evaluate(
        """async () => {
            const imgs = Array.from(document.querySelectorAll('img'));
            for (const img of imgs) {
                img.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
                await new Promise(r => setTimeout(r, 40));
            }
            window.scrollTo(0, 0);
        }"""
    )
    page.wait_for_timeout(200)


def check_page_geometry_and_assets(page: Page, route: str, vw: int, vh: int) -> list[str]:
    issues: list[str] = []
    scroll_page_for_lazy_images(page)

    result = page.evaluate(
        """() => {
            const docEl = document.documentElement;
            const overflow = docEl.scrollWidth > docEl.clientWidth + 1;
            const clientWidth = docEl.clientWidth;
            const scrollWidth = docEl.scrollWidth;

            const brokenImages = [];
            for (const img of document.querySelectorAll('img')) {
                const style = window.getComputedStyle(img);
                if (style.display === 'none' || style.visibility === 'hidden') continue;
                if (!img.complete || img.naturalWidth === 0) {
                    brokenImages.push(img.getAttribute('src') || '(no src)');
                }
            }

            // Check header navigation items for pairwise overlap
            const navOverlaps = [];
            const headerItems = Array.from(
                document.querySelectorAll('header a, header button')
            ).filter((el) => {
                const r = el.getBoundingClientRect();
                const s = window.getComputedStyle(el);
                return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
            });
            for (let i = 0; i < headerItems.length; i++) {
                const a = headerItems[i].getBoundingClientRect();
                for (let j = i + 1; j < headerItems.length; j++) {
                    const b = headerItems[j].getBoundingClientRect();
                    const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
                    const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
                    if (ix * iy > 4) {
                        navOverlaps.push(
                            `${headerItems[i].textContent?.trim()} <-> ${headerItems[j].textContent?.trim()}`
                        );
                    }
                }
            }

            // Check visible header & main elements for horizontal clipping beyond viewport
            const clippedEls = [];
            for (const el of document.querySelectorAll('header a, header button, main h1, main h2, main h3, main p, main a, main button, main table, main figure')) {
                const s = window.getComputedStyle(el);
                if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;
                if (el.closest('[aria-hidden="true"]')) continue;
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.right > clientWidth + 2 && !el.closest('.table-wrap, .code-scroll, pre')) {
                    clippedEls.push(`${el.tagName.toLowerCase()}(${Math.round(r.right)}>${clientWidth})`);
                    if (clippedEls.length >= 5) break;
                }
            }

            // Check text elements overflowing outside their containing .card
            const cardOverflows = [];
            for (const card of document.querySelectorAll('.card')) {
                const cs = window.getComputedStyle(card);
                if (cs.display === 'none' || cs.visibility === 'hidden') continue;
                const cr = card.getBoundingClientRect();
                if (cr.width === 0 || cr.height === 0) continue;
                for (const child of card.querySelectorAll('h1, h2, h3, h4, p')) {
                    const s = window.getComputedStyle(child);
                    if (s.display === 'none' || s.visibility === 'hidden') continue;
                    const r = child.getBoundingClientRect();
                    if (r.width > 0 && (r.right > cr.right + 2 || r.left < cr.left - 2)) {
                        cardOverflows.push(`${child.tagName.toLowerCase()}(${child.textContent?.trim().slice(0, 24)})`);
                        if (cardOverflows.length >= 5) break;
                    }
                }
                if (cardOverflows.length >= 5) break;
            }

            return {
                overflow,
                clientWidth,
                scrollWidth,
                brokenImages,
                navOverlaps,
                clippedEls,
                cardOverflows,
            };
        }"""
    )

    if result["overflow"]:
        issues.append(
            f"[{route} @ {vw}x{vh}] Horizontal overflow: scrollWidth={result['scrollWidth']} > clientWidth={result['clientWidth']}"
        )
    if result["brokenImages"]:
        issues.append(f"[{route} @ {vw}x{vh}] Broken images: {', '.join(result['brokenImages'])}")
    if result["navOverlaps"]:
        issues.append(f"[{route} @ {vw}x{vh}] Header nav overlaps: {', '.join(result['navOverlaps'])}")
    if result["clippedEls"]:
        issues.append(f"[{route} @ {vw}x{vh}] Clipped elements: {', '.join(result['clippedEls'])}")
    if result["cardOverflows"]:
        issues.append(f"[{route} @ {vw}x{vh}] Card text overflow: {', '.join(result['cardOverflows'])}")
    return issues


def attach_network_and_error_guards(
    page: Page, allowed_origin: str
) -> tuple[list[str], list[str], list[str], list[str]]:
    console_errors: list[str] = []
    page_errors: list[str] = []
    failed_requests: list[str] = []
    external_requests: list[str] = []

    def handle_route(route_obj: Any) -> None:
        url = route_obj.request.url
        parsed = urlparse(url)
        if parsed.scheme in ("data", "blob", "about"):
            route_obj.continue_()
            return
        req_origin = f"{parsed.scheme}://{parsed.netloc}"
        if req_origin == allowed_origin:
            route_obj.continue_()
        else:
            external_requests.append(url)
            route_obj.abort()

    page.route("**/*", handle_route)
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on(
        "response",
        lambda resp: failed_requests.append(f"{resp.status} {resp.url}")
        if resp.status >= 400 and resp.url.startswith(allowed_origin)
        else None,
    )
    return console_errors, page_errors, failed_requests, external_requests


def discover_coursework_routes(page: Page, base_url: str, timeout_ms: int) -> list[str]:
    page.goto(f"{base_url}/coursework/", wait_until="networkidle", timeout=timeout_ms)
    links = page.evaluate(
        """() => {
            const out = [];
            for (const a of document.querySelectorAll('main a[href^="/coursework/"]')) {
                const href = a.getAttribute('href') || '';
                const clean = href.split('#')[0].split('?')[0];
                if (clean && clean !== '/coursework/' && !out.includes(clean)) {
                    out.push(clean);
                }
            }
            return out;
        }"""
    )
    return links


def test_mobile_nav_toggle(page: Page, base_url: str, timeout_ms: int) -> list[str]:
    issues: list[str] = []
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(f"{base_url}/", wait_until="networkidle", timeout=timeout_ms)
    toggle = page.locator(".nav-toggle")
    if toggle.count() == 0:
        return ["[mobile nav] .nav-toggle button not found at 390x844"]
    if toggle.get_attribute("aria-expanded") != "false":
        issues.append("[mobile nav] expected aria-expanded='false' initially")
    toggle.click()
    if toggle.get_attribute("aria-expanded") != "true":
        issues.append("[mobile nav] clicking .nav-toggle did not set aria-expanded='true'")
    toggle.click()
    if toggle.get_attribute("aria-expanded") != "false":
        issues.append("[mobile nav] second click did not collapse menu")
    return issues


def test_coursework_filter(page: Page, base_url: str, timeout_ms: int) -> list[str]:
    issues: list[str] = []
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{base_url}/coursework/", wait_until="networkidle", timeout=timeout_ms)

    card_selector = "[data-coursework-card], [data-coursework-item], article[data-instructor]"
    card_locator = page.locator(card_selector)
    if card_locator.count() == 0:
        return ["[coursework filter] No coursework item cards found on /coursework/"]

    def count_visible_cards() -> int:
        return page.evaluate(
            """(sel) => Array.from(document.querySelectorAll(sel))
                .filter(el => window.getComputedStyle(el).display !== 'none' && !el.hidden).length""",
            card_selector,
        )

    total_visible = count_visible_cards()

    # 1. Test instructor <select id="filter-instructor"> if present
    select_loc = page.locator("#filter-instructor")
    if select_loc.count() > 0:
        option_vals = page.evaluate(
            """() => Array.from(document.querySelectorAll('#filter-instructor option'))
                .map(o => o.value).filter(v => v && v !== 'all')"""
        )
        if len(option_vals) < 5:
            issues.append(f"[coursework filter] Expected >=5 instructor options, got {len(option_vals)}")
        for val in option_vals[:3]:
            select_loc.select_option(val)
            page.wait_for_timeout(80)
            now = count_visible_cards()
            if not (0 < now < total_visible):
                issues.append(
                    f"[coursework filter] Instructor select '{val}' yielded {now}/{total_visible} visible cards"
                )
        select_loc.select_option("all")
        page.wait_for_timeout(80)
        if count_visible_cards() != total_visible:
            issues.append("[coursework filter] Resetting instructor select to 'all' did not restore card count")
    else:
        issues.append("[coursework filter] Missing #filter-instructor select element")

    # 2. Test category filter pills [data-status-filter] and reset [data-filter-reset]
    status_btns = page.locator("[data-status-filter]")
    if status_btns.count() >= 2:
        status_a = page.locator("[data-status-filter='classwork']")
        if status_a.count() > 0:
            status_a.first.click()
            page.wait_for_timeout(80)
            now_a = count_visible_cards()
            if not (0 < now_a < total_visible):
                issues.append(f"[coursework filter] Category filter yielded {now_a}/{total_visible} visible cards")
        reset_btn = page.locator("[data-filter-reset]")
        if reset_btn.count() > 0:
            reset_btn.first.click()
            page.wait_for_timeout(80)
            if count_visible_cards() != total_visible:
                issues.append("[coursework filter] Reset button did not restore full coursework count")
    else:
        issues.append("[coursework filter] Missing [data-status-filter] buttons")

    return issues


def test_apl_scenario_switcher(page: Page, base_url: str, timeout_ms: int) -> list[str]:
    issues: list[str] = []
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{base_url}/projects/anime-popularity-lab/", wait_until="networkidle", timeout=timeout_ms)

    tab_locator = page.locator("[data-case-tab], [data-scenario-tab], [role='tab']")
    if tab_locator.count() < 2:
        return ["[APL scenario] Fewer than 2 scenario switcher buttons/tabs found"]

    panel_texts: list[str] = []
    for idx in range(tab_locator.count()):
        tab = tab_locator.nth(idx)
        tab.scroll_into_view_if_needed()
        tab.click()
        page.wait_for_timeout(80)
        aria_sel = tab.get_attribute("aria-selected")
        if aria_sel != "true":
            issues.append(f"[APL scenario] Tab #{idx} did not set aria-selected='true' after click")
        visible_panel = page.locator("[role='tabpanel']:not(.is-hidden), [data-case-panel]:not(.is-hidden)")
        if visible_panel.count() != 1:
            issues.append(f"[APL scenario] Expected 1 visible panel after clicking tab #{idx}, got {visible_panel.count()}")
        else:
            panel_texts.append(visible_panel.first.inner_text().strip())

            # Test variant switcher inside active panel if present
            variant_btns = visible_panel.first.locator("[data-variant-btn]")
            if variant_btns.count() >= 2:
                before_var = visible_panel.first.inner_text().strip()
                variant_btns.nth(1).click()
                page.wait_for_timeout(60)
                after_var = visible_panel.first.inner_text().strip()
                if after_var == before_var:
                    issues.append(f"[APL scenario] Variant switch inside tab #{idx} did not change panel content")
                variant_btns.nth(0).click()
                page.wait_for_timeout(60)

    if panel_texts and len(set(panel_texts)) < 2:
        issues.append("[APL scenario] Switching scenario tabs did not change visible scenario panel content")
    return issues


def get_active_slide_index(page: Page) -> int:
    return page.evaluate(
        """() => {
            const slides = Array.from(document.querySelectorAll('[data-pres-slide], [data-slide], .pres-slide'));
            for (let i = 0; i < slides.length; i++) {
                const s = slides[i];
                const style = window.getComputedStyle(s);
                const hidden = s.hasAttribute('hidden') || s.getAttribute('aria-hidden') === 'true' || style.display === 'none';
                if (!hidden) return i + 1;
            }
            return -1;
        }"""
    )


def test_presentation_mode(
    page: Page, base_url: str, screenshots_dir: Path | None, timeout_ms: int
) -> list[str]:
    issues: list[str] = []
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{base_url}/presentation/", wait_until="networkidle", timeout=timeout_ms)

    slide_count = page.locator("[data-pres-slide], [data-slide], .pres-slide").count()
    if slide_count != 5:
        issues.append(f"[presentation] Expected 5 slides, found {slide_count}")
        return issues

    if get_active_slide_index(page) != 1:
        issues.append(f"[presentation] Expected initial slide 1, got {get_active_slide_index(page)}")

    # Keyboard navigation checks
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(80)
    if get_active_slide_index(page) != 2:
        issues.append(f"[presentation] ArrowRight expected slide 2, got {get_active_slide_index(page)}")

    page.keyboard.press("ArrowLeft")
    page.wait_for_timeout(80)
    if get_active_slide_index(page) != 1:
        issues.append(f"[presentation] ArrowLeft expected slide 1, got {get_active_slide_index(page)}")

    page.keyboard.press("End")
    page.wait_for_timeout(80)
    if get_active_slide_index(page) != 5:
        issues.append(f"[presentation] End expected slide 5, got {get_active_slide_index(page)}")

    page.keyboard.press("Home")
    page.wait_for_timeout(80)
    if get_active_slide_index(page) != 1:
        issues.append(f"[presentation] Home expected slide 1, got {get_active_slide_index(page)}")

    for n in range(1, 6):
        page.keyboard.press(str(n))
        page.wait_for_timeout(60)
        idx = get_active_slide_index(page)
        if idx != n:
            issues.append(f"[presentation] Key '{n}' expected slide {n}, got {idx}")
        if screenshots_dir and n in (4, 5):
            page.screenshot(path=str(screenshots_dir / f"presentation_slide{n}_1440.png"), full_page=False)

    # UI Next / Prev buttons and slide dot
    page.keyboard.press("1")
    page.wait_for_timeout(60)
    next_btn = page.locator("[data-pres-next], [data-slide-next], [data-action='next']")
    prev_btn = page.locator("[data-pres-prev], [data-slide-prev], [data-action='prev']")
    dots = page.locator("[data-pres-dot]")
    if next_btn.count() == 0 or prev_btn.count() == 0:
        issues.append("[presentation] Missing UI Next or Prev slide buttons")
    else:
        next_btn.first.click()
        page.wait_for_timeout(80)
        if get_active_slide_index(page) != 2:
            issues.append("[presentation] UI Next button did not advance to slide 2")
        prev_btn.first.click()
        page.wait_for_timeout(80)
        if get_active_slide_index(page) != 1:
            issues.append("[presentation] UI Prev button did not return to slide 1")

    if dots.count() == 5:
        dots.nth(3).click()
        page.wait_for_timeout(60)
        if get_active_slide_index(page) != 4:
            issues.append("[presentation] Slide dot #4 did not jump to slide 4")

    if screenshots_dir:
        page.set_viewport_size({"width": 1920, "height": 1080})
        page.keyboard.press("1")
        page.wait_for_timeout(80)
        page.screenshot(path=str(screenshots_dir / "presentation_slide1_1920.png"), full_page=False)

        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(80)
        page.screenshot(path=str(screenshots_dir / "presentation_390.png"), full_page=True)

    return issues


def run_suite_against_url(
    browser: Any,
    base_url: str,
    screenshots_dir: Path | None,
    skip_presentation: bool,
    timeout_ms: int,
    full_matrix: bool = True,
) -> dict[str, Any]:
    parsed = urlparse(base_url)
    allowed_origin = f"{parsed.scheme}://{parsed.netloc}"

    context = browser.new_context()
    page = context.new_page()
    console_errors, page_errors, failed_requests, external_requests = attach_network_and_error_guards(
        page, allowed_origin
    )

    issues: list[str] = []
    discovered_details = discover_coursework_routes(page, base_url, timeout_ms)
    if not discovered_details:
        issues.append("No coursework detail routes discovered from /coursework/")

    routes = [r for r in CORE_ROUTES if not (skip_presentation and r == "/presentation/")]
    for d in discovered_details:
        if d not in routes:
            routes.append(d)

    viewports_to_test = VIEWPORTS if full_matrix else [(1440, 900), (390, 844)]

    screenshot_targets = {
        ("/", 1920): "home_1920.png",
        ("/", 1440): "home_1440.png",
        ("/", 390): "home_390.png",
        ("/about/", 1440): "about_1440.png",
        ("/about/", 390): "about_390.png",
        ("/coursework/", 1440): "coursework_1440.png",
        ("/coursework/", 390): "coursework_390.png",
        ("/projects/anime-popularity-lab/", 1440): "apl_1440.png",
        ("/projects/anime-popularity-lab/", 390): "apl_390.png",
        ("/reflection/", 1440): "reflection_1440.png",
        ("/github/", 1440): "github_1440.png",
    }

    for vw, vh in viewports_to_test:
        page.set_viewport_size({"width": vw, "height": vh})
        for route in routes:
            resp = page.goto(f"{base_url}{route}", wait_until="networkidle", timeout=timeout_ms)
            if resp is None or resp.status != 200:
                status = resp.status if resp else "None"
                issues.append(f"[{route} @ {vw}x{vh}] HTTP status {status}")
                continue
            issues.extend(check_page_geometry_and_assets(page, route, vw, vh))

            if screenshots_dir and (route, vw) in screenshot_targets:
                fname = screenshot_targets[(route, vw)]
                page.screenshot(path=str(screenshots_dir / fname), full_page=True)

    if full_matrix:
        issues.extend(test_mobile_nav_toggle(page, base_url, timeout_ms))
        issues.extend(test_coursework_filter(page, base_url, timeout_ms))
        issues.extend(test_apl_scenario_switcher(page, base_url, timeout_ms))
        if not skip_presentation:
            issues.extend(test_presentation_mode(page, base_url, screenshots_dir, timeout_ms))

    if console_errors:
        issues.append(f"Console errors ({len(console_errors)}): {' | '.join(console_errors[:10])}")
    if page_errors:
        issues.append(f"Uncaught page errors ({len(page_errors)}): {' | '.join(page_errors[:10])}")
    if failed_requests:
        issues.append(f"Failed same-origin requests ({len(failed_requests)}): {' | '.join(failed_requests[:10])}")
    if external_requests:
        issues.append(f"Attempted external requests ({len(external_requests)}): {' | '.join(external_requests[:10])}")

    context.close()
    return {
        "base_url": base_url,
        "routes_checked": len(routes),
        "coursework_details_discovered": len(discovered_details),
        "viewports_checked": [f"{w}x{h}" for w, h in viewports_to_test],
        "console_errors": len(console_errors),
        "page_errors": len(page_errors),
        "failed_requests": len(failed_requests),
        "external_requests": len(external_requests),
        "issues": issues,
    }


def launch_chromium_browser(
    playwright_obj: Any, executable_path: str = "", channel: str = ""
) -> Any:
    if executable_path:
        return playwright_obj.chromium.launch(headless=True, executable_path=executable_path)
    if channel:
        return playwright_obj.chromium.launch(headless=True, channel=channel)

    try:
        return playwright_obj.chromium.launch(headless=True)
    except Exception:
        # Fallback 1: any cached ms-playwright headless shell / chromium in user cache
        ms_cache = Path.home() / "Library" / "Caches" / "ms-playwright"
        if ms_cache.is_dir():
            for pattern in (
                "chromium_headless_shell-*/*/chrome-headless-shell",
                "chromium-*/*/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
                "chromium-*/chrome-linux/chrome",
            ):
                matches = sorted(ms_cache.glob(pattern), reverse=True)
                for candidate in matches:
                    if candidate.is_file() and os.access(candidate, os.X_OK):
                        return playwright_obj.chromium.launch(
                            headless=True, executable_path=str(candidate)
                        )
        # Fallback 2: system Google Chrome channel
        return playwright_obj.chromium.launch(headless=True, channel="chrome")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Run Playwright responsive, offline, and interactive E2E QA."
    )
    parser.add_argument("--url", default=os.environ.get("QA_URL", ""), help="Existing base URL to test")
    parser.add_argument(
        "--serve-dir",
        default=os.environ.get("QA_SERVE_DIR", "dist"),
        help="Static build directory to serve via ephemeral local HTTP server",
    )
    parser.add_argument(
        "--offline-dir",
        default=os.environ.get("QA_OFFLINE_DIR", ""),
        help="Optional offline backup directory (e.g. prep/offline_site) to verify separately",
    )
    parser.add_argument(
        "--screenshots-dir",
        default=os.environ.get("QA_SCREENSHOTS_DIR", "prep/screenshots"),
        help="Directory to write key screenshots",
    )
    parser.add_argument(
        "--skip-presentation",
        action="store_true",
        help="Skip /presentation/ checks (use only before Milestone 3)",
    )
    parser.add_argument(
        "--timeout-ms",
        type=int,
        default=int(os.environ.get("QA_TIMEOUT_MS", "15000")),
        help="Navigation timeout in milliseconds",
    )
    parser.add_argument(
        "--json-report",
        default="",
        help="Optional output path for structured JSON QA report",
    )
    parser.add_argument(
        "--browser-executable",
        default=os.environ.get("QA_BROWSER_EXECUTABLE", ""),
        help="Optional Chromium/Chrome executable path",
    )
    parser.add_argument(
        "--browser-channel",
        default=os.environ.get("QA_BROWSER_CHANNEL", ""),
        help="Optional Playwright browser channel (e.g. chrome)",
    )
    args = parser.parse_args()

    screenshots_dir = Path(args.screenshots_dir).resolve() if args.screenshots_dir else None
    if screenshots_dir:
        screenshots_dir.mkdir(parents=True, exist_ok=True)

    servers: list[ThreadedHTTPServer] = []
    results: dict[str, Any] = {}

    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        print(f"[ERROR] Playwright is required to run browser QA: {exc}", file=sys.stderr)
        return 2

    try:
        with sync_playwright() as p:
            browser = launch_chromium_browser(
                p,
                executable_path=args.browser_executable,
                channel=args.browser_channel,
            )

            if args.url:
                base_url = args.url.rstrip("/")
            else:
                serve_path = Path(args.serve_dir).resolve()
                if not serve_path.is_dir() or not (serve_path / "index.html").is_file():
                    print(f"[ERROR] Serve directory missing index.html: {serve_path}", file=sys.stderr)
                    return 2
                srv, base_url = start_static_server(serve_path)
                servers.append(srv)

            print(f"[QA] Testing primary target: {base_url}")
            results["primary"] = run_suite_against_url(
                browser=browser,
                base_url=base_url,
                screenshots_dir=screenshots_dir,
                skip_presentation=args.skip_presentation,
                timeout_ms=args.timeout_ms,
                full_matrix=True,
            )

            if args.offline_dir:
                off_path = Path(args.offline_dir).resolve()
                if not (off_path / "index.html").is_file() and (off_path / "dist" / "index.html").is_file():
                    off_path = off_path / "dist"
                if not (off_path / "index.html").is_file():
                    results["offline"] = {
                        "issues": [f"Offline directory missing index.html: {args.offline_dir}"]
                    }
                else:
                    off_srv, off_url = start_static_server(off_path)
                    servers.append(off_srv)
                    print(f"[QA] Testing offline bundle: {off_url}")
                    results["offline"] = run_suite_against_url(
                        browser=browser,
                        base_url=off_url,
                        screenshots_dir=None,
                        skip_presentation=args.skip_presentation,
                        timeout_ms=args.timeout_ms,
                        full_matrix=False,
                    )

            browser.close()
    finally:
        for srv in servers:
            srv.shutdown()
            srv.server_close()

    if args.json_report:
        report_path = Path(args.json_report)
        report_path.parent.mkdir(parents=True, exist_ok=True)
        report_path.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")

    total_issues = 0
    for name, section in results.items():
        section_issues = section.get("issues", [])
        total_issues += len(section_issues)
        print(
            f"[{name.upper()}] routes={section.get('routes_checked', 0)}, "
            f"details={section.get('coursework_details_discovered', 0)}, "
            f"issues={len(section_issues)}"
        )
        for item in section_issues:
            print(f"  - FAIL: {item}", file=sys.stderr)

    return 1 if total_issues > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
