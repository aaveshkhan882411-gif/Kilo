import pytest

from app.schemas.website import WebsiteAnalysisResponse
from app.services.website_analyzer import _SimpleHTMLAnalyzer, _extract_fallback_contacts_and_ctas


def test_analyzer_detects_buttons_whatsapp_and_plain_contacts():
    html = """
    <html>
      <head>
        <title>Apex Store</title>
        <meta name="description" content="" />
      </head>
      <body>
        <nav><a href="/products">Products</a></nav>
        <button>Add to Cart</button>
        <a href="https://wa.me/919876543210">Chat on WhatsApp</a>
        <p>Reach us at sales@apexstore.in or call +91 98765 43210</p>
        <img src="banner@2x.png" />
      </body>
    </html>
    """
    parser = _SimpleHTMLAnalyzer("https://apexstore.in/")
    parser.feed(html)
    is_ecom = _extract_fallback_contacts_and_ctas(html, parser)

    assert is_ecom is True
    assert "Add to Cart" in parser.ctas
    types_vals = {(c["type"], c["value"]) for c in parser.contact_methods}
    assert ("whatsapp", "https://wa.me/919876543210") in types_vals
    assert ("email", "sales@apexstore.in") in types_vals
    assert any(t == "phone" for t, _ in types_vals)
    # Ensure junk image filename isn't parsed as email
    assert not any("banner@2x.png" in v for _, v in types_vals)

    # Critical regression test: WebsiteAnalysisResponse accepts dict contact_methods & navigation!
    resp = WebsiteAnalysisResponse(
        url="https://apexstore.in/",
        analyzed_at="2026-12-26T00:00:00Z",
        business_name="Apex Store",
        contact_methods=parser.contact_methods,
        navigation=parser.navigation,
        ctas=parser.ctas,
        raw_text_length=parser.visible_text_length,
        page_count=2,
    )
    assert len(resp.contact_methods) >= 3
    assert resp.navigation[0]["label"] == "Products"


def test_analyzer_detects_js_ecommerce_storefront_ctas():
    html = """
    <html>
      <head><title>H.SHAMANI</title><meta name="description" content=""/></head>
      <body>
        <div id="root"></div>
        <script>window.__DATA__ = {"buttons":["Add to Cart","Buy Now","Checkout","Shop Now"],"platform":"wed2c"};</script>
      </body>
    </html>
    """
    parser = _SimpleHTMLAnalyzer("https://hshamani.wed2c.com/")
    parser.feed(html)
    is_ecom = _extract_fallback_contacts_and_ctas(html, parser)

    assert is_ecom is True
    assert len(parser.ctas) >= 3
    assert any("Add to Cart" in c for c in parser.ctas)
    assert any("Buy Now" in c for c in parser.ctas)
