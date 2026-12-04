"""
Prueba de humo end-to-end (opcional) con Playwright para Python.
Uso:  npm run build && npx vite preview --port 4173  (en otra terminal)
      python3 tests/e2e_smoke.py http://localhost:4173/ [carpeta_capturas]
Recorre las 9 estaciones en un teléfono simulado, verifica el desbloqueo,
la persistencia, la experiencia final y que no haya errores de consola.
"""
import sys, os
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173/"
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
errors = []

def shot(page, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        page.screenshot(path=os.path.join(SHOTS, name + ".png"))

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"[pageerror] {e}"))
    page.on("requestfailed", lambda r: errors.append(f"[requestfailed] {r.url}"))
    page.on("response", lambda r: errors.append(f"[{r.status}] {r.url}") if r.status >= 400 else None)

    page.goto(BASE + "?reset=1")
    page.wait_for_timeout(1500)
    shot(page, "00-inicio")

    for i in range(1, 10):
        sid = f"{i:02d}"
        page.goto(BASE + f"?estacion={sid}")
        page.wait_for_timeout(600)
        if i == 1: shot(page, "01-intro")
        if i == 1:
            # Bienvenida: solo la primera vez
            page.wait_for_selector("text=Entrar a Belén", timeout=6000)
            shot(page, "00b-bienvenida")
            page.click(".welcome .cta", force=True)
            page.wait_for_timeout(4500)
            shot(page, "00c-bienvenida-titulo")
            page.wait_for_selector("text=Iniciar la ruta", timeout=20000)
            page.wait_for_timeout(2200)
            shot(page, "00d-bienvenida-final")
            page.click("text=Iniciar la ruta", force=True)
        else:
            assert page.locator(".welcome").count() == 0, "la bienvenida no debe repetirse"
        page.wait_for_selector(".cta-wrap .cta", timeout=8000)
        page.wait_for_timeout(900)
        if i in (1, 5): shot(page, f"{sid}-saludo")
        page.click(".cta-wrap .cta", force=True)
        page.wait_for_timeout(5200)
        if i in (1, 2, 3, 6, 8): shot(page, f"{sid}-historia")
        # Termina la historia completa en la estación 1, salta el resto para agilizar
        if i == 1:
            page.wait_for_selector(".unlock-card", timeout=150000)
        else:
            page.click("text=Saltar historia")
            page.wait_for_selector(".unlock-card", timeout=5000)
        page.wait_for_timeout(800)
        if i == 1: shot(page, "01-desbloqueo")
        page.click("text=Seguir aquí")
        page.wait_for_timeout(500)
        if i == 1:
            shot(page, "01-despues")
            page.click("text=Otro chisme de Belén")
            page.wait_for_timeout(2500)
            shot(page, "01-chiste")
            page.wait_for_selector("text=Reproducir nuevamente", timeout=30000)
        if i == 4:
            page.goto(BASE + "?vista=belen")
            page.wait_for_timeout(1500)
            shot(page, "04-mi-belen-parcial")

    # El personaje secreto no debe asomarse antes del final
    assert page.locator(".burrito").count() == 0
    assert "urrito" not in page.content()

    # Persistencia: recargar conserva el progreso
    page.goto(BASE + "?vista=belen")
    page.wait_for_timeout(1500)
    txt = page.inner_text(".belen-head")
    assert "completo" in txt.lower(), txt
    assert page.locator(".burrito").count() == 0
    shot(page, "10-mi-belen-completo")

    page.click("text=Desplegar a producción")
    page.wait_for_selector("text=Ejecutar el despliegue", timeout=5000)
    shot(page, "11-listo")
    page.click(".deploy-cta", force=True)
    page.wait_for_timeout(3500)
    shot(page, "12-pipeline")
    page.wait_for_selector(".banner", timeout=20000)
    page.wait_for_timeout(2000)
    shot(page, "13-celebracion")
    assert page.locator(".burrito").count() == 0, "el burrito no debe aparecer todavía"
    page.wait_for_selector(".burrito", timeout=20000)
    page.wait_for_timeout(3500)
    shot(page, "14-burrito")
    page.wait_for_selector(".photo-scene", timeout=300000)
    page.wait_for_timeout(2500)
    shot(page, "15-foto")
    page.wait_for_selector(".end-actions", timeout=120000)
    page.wait_for_timeout(1500)
    shot(page, "16-final")
    page.evaluate("window.scrollTo(0, 3000)")
    page.wait_for_timeout(600)
    shot(page, "17-final-abajo")

    # Recargar no repite el final automáticamente
    page.goto(BASE + "?vista=final")
    page.wait_for_timeout(1500)
    assert page.locator(".end-actions").count() == 1
    assert page.locator(".pipeline").count() == 0

    # Estación inexistente
    page.goto(BASE + "?estacion=42")
    page.wait_for_timeout(800)
    assert page.locator(".toast").count() == 1

    b.close()

bad = [e for e in errors if "speech" not in e.lower()]
print("Mensajes de consola / red:", len(bad))
for e in bad: print("  ", e)
sys.exit(1 if bad else 0)
