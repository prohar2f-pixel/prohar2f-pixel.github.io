import json
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CONCEPT = ROOT / "concepts" / "salon-01"
CASE = ROOT / "cases" / "website-redesign"


class SalonConceptTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (CONCEPT / "index.html").read_text(encoding="utf-8")
        cls.css = (CONCEPT / "styles.css").read_text(encoding="utf-8")
        cls.script = (CONCEPT / "script.js").read_text(encoding="utf-8")
        cls.manifest = json.loads(
            (CONCEPT / "media-manifest.json").read_text(encoding="utf-8")
        )

    def test_has_complete_semantic_section_order(self):
        ids = [
            "about",
            "services",
            "ritual",
            "masters",
            "gallery",
            "reviews",
            "price",
            "booking",
            "contacts",
        ]
        positions = [self.html.index(f'id="{section_id}"') for section_id in ids]
        self.assertEqual(positions, sorted(positions))
        self.assertIn('href="#main-content"', self.html)
        self.assertIn('id="main-content"', self.html)

    def test_is_transparently_marked_and_not_indexed(self):
        self.assertIn('<meta name="robots" content="noindex, follow">', self.html)
        self.assertIn(
            '<link rel="canonical" href="https://aiprohar.ru/concepts/salon-01/">',
            self.html,
        )
        self.assertIn("Концептуальный проект", self.html)
        self.assertIn("не представляет действующий салон", self.html)
        self.assertNotIn("LocalBusiness", self.html)

    def test_uses_avif_with_webp_fallback_and_manifest_alt_text(self):
        for asset in self.manifest["assets"]:
            name = asset["name"]
            self.assertIn(f"assets/{name}.avif", self.html)
            self.assertIn(f"assets/{name}.webp", self.html)
            if asset["alt"]:
                self.assertIn(asset["alt"], self.html)

    def test_booking_is_local_demo_only(self):
        self.assertIn('id="demo-consent"', self.html)
        self.assertIn('name="demoConsent"', self.html)
        self.assertIn("Введённые данные не будут отправлены или сохранены", self.html)
        self.assertIn("event.preventDefault()", self.script)
        self.assertNotIn("fetch(", self.script)
        self.assertNotIn("localStorage", self.script)
        self.assertNotIn("sessionStorage", self.script)

    def test_accessibility_and_motion_contract(self):
        self.assertIn("aria-expanded", self.html)
        self.assertIn("<dialog", self.html)
        self.assertIn("prefers-reduced-motion: reduce", self.css)
        self.assertIn(":focus-visible", self.css)

    def test_routes_to_real_service_page(self):
        self.assertIn("/cases/website-redesign/", self.html)


class WebsiteRedesignCaseTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (CASE / "index.html").read_text(encoding="utf-8")
        cls.css = (CASE / "styles.css").read_text(encoding="utf-8")

    def test_is_indexable_and_uses_new_canonical_path(self):
        self.assertIn('<meta name="robots" content="index, follow">', self.html)
        self.assertIn(
            '<link rel="canonical" href="https://aiprohar.ru/cases/website-redesign/">',
            self.html,
        )
        self.assertNotIn("tilda-to-code", self.html.lower())

    def test_contains_sales_funnel_and_audit_scope(self):
        required = [
            "Проблема",
            "Желаемый результат",
            "Живой концепт",
            "Что проверяем в аудите",
            "Как проходит перенос",
            "Когда конструктор можно оставить",
            "Получить первичную оценку",
        ]
        for phrase in required:
            self.assertIn(phrase, self.html)

    def test_links_to_concept_source_and_telegram(self):
        self.assertIn("/concepts/salon-01/", self.html)
        self.assertIn(
            "github.com/prohar2f-pixel/prohar2f-pixel.github.io/tree/",
            self.html,
        )
        self.assertIn("https://t.me/alex_prohar", self.html)

    def test_does_not_publish_unmeasured_claims(self):
        self.assertNotIn("ускорили на", self.html.lower())
        self.assertNotIn("рост конверсии", self.html.lower())
        self.assertIn("Измерено", self.html)


class SiteIntegrationTests(unittest.TestCase):
    def test_homepage_contains_honest_concept_card(self):
        homepage = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("SALON 01", homepage)
        self.assertIn("Концептуальный проект", homepage)
        self.assertIn("/cases/website-redesign/", homepage)

    def test_sitemap_indexes_case_but_not_concept(self):
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertIn("https://aiprohar.ru/cases/website-redesign/", sitemap)
        self.assertNotIn("https://aiprohar.ru/concepts/salon-01/", sitemap)


if __name__ == "__main__":
    unittest.main()
