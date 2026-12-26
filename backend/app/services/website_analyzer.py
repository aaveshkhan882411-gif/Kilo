import ipaddress
import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional
from urllib.parse import urljoin, urlparse

import httpx

_CTA_PATTERN = re.compile(
    r"\b(get started|book(?: a)?(?: demo| call)?|schedule|contact(?: us)?|demo|try(?: free| now)?|"
    r"start(?: free| now)?|buy(?: now)?|shop(?: now)?|add to cart|checkout|order(?: now)?|"
    r"sign up|get quote|request quote|learn more|whatsapp|chat with us|inquire|enquire)\b",
    re.I,
)

_ECOMMERCE_CTA_TOKENS = [
    ("add to cart", "Add to Cart"),
    ("buy now", "Buy Now"),
    ("shop now", "Shop Now"),
    ("checkout", "Checkout"),
    ("order now", "Order Now"),
    ("contact us", "Contact Us"),
    ("book demo", "Book Demo"),
    ("get started", "Get Started"),
]

_WHATSAPP_RE = re.compile(
    r"(?:https?://)?(?:wa\.me/\d+|api\.whatsapp\.com/send\?[^\s\"'<>]+|whatsapp://send\?[^\s\"'<>]+)",
    re.I,
)
_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_BAD_EMAIL_DOMAINS = (
    "example.com",
    "sentry.io",
    "wixpress.com",
    "w3.org",
    "schema.org",
    "googleapis.com",
    "cloudflare.com",
)
_BAD_EMAIL_EXT = (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js", ".woff", ".woff2")
_PHONE_RE = re.compile(
    r"(?:\+\d{1,3}[\s.-]?)(?:\(?\d{2,5}\)?[\s.-]?){2,4}\d{2,5}"
    r"|\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}"
)


class _SimpleHTMLAnalyzer(HTMLParser):
    def __init__(self, base_url: str) -> None:
        super().__init__()
        self.base_url = base_url
        self.base_host = (urlparse(base_url).hostname or "").lower()
        self.title_parts: List[str] = []
        self.in_title = False
        self.in_jsonld = False
        self.in_ignored = False
        self.jsonld_buffer: List[str] = []
        self.jsonld_items: List[Dict[str, Any]] = []
        self.in_nav = False
        self.in_anchor = False
        self.in_button = False
        self.current_href: Optional[str] = None
        self.current_anchor_text: List[str] = []
        self.current_button_text: List[str] = []
        self.site_name: Optional[str] = None
        self.meta_description: Optional[str] = None
        self.og_description: Optional[str] = None
        self.contact_methods: List[Dict[str, str]] = []
        self.navigation: List[Dict[str, str]] = []
        self.ctas: List[str] = []
        self.internal_links: set[str] = set()
        self.visible_text_chunks: List[str] = []
        self.visible_text_length = 0
        self._seen_contacts: set[tuple[str, str]] = set()
        self._seen_nav: set[tuple[str, str]] = set()
        self._seen_ctas: set[str] = set()

    def _add_contact(self, kind: str, value: str) -> None:
        clean = value.strip()
        if not clean:
            return
        key = (kind, clean.lower())
        if key not in self._seen_contacts and len(self.contact_methods) < 15:
            self._seen_contacts.add(key)
            self.contact_methods.append({"type": kind, "value": clean})

    def _add_cta(self, label: str) -> None:
        clean = " ".join((label or "").split()).strip()
        if not clean or len(clean) > 60 or len(self.ctas) >= 18:
            return
        if _CTA_PATTERN.search(clean):
            norm = clean.lower()
            if norm not in self._seen_ctas:
                self._seen_ctas.add(norm)
                self.ctas.append(clean)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, Optional[str]]]) -> None:
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        t = tag.lower()

        if t in {"script", "style", "noscript"}:
            if t == "script" and attr_map.get("type", "").lower() == "application/ld+json":
                self.in_jsonld = True
                self.jsonld_buffer = []
            else:
                self.in_ignored = True
            return

        if t == "title":
            self.in_title = True
        elif t == "nav":
            self.in_nav = True
        elif t == "meta":
            name = attr_map.get("name", "").lower()
            prop = attr_map.get("property", "").lower()
            content = attr_map.get("content", "").strip()
            if content:
                if prop == "og:site_name" and not self.site_name:
                    self.site_name = content
                if name == "description" and not self.meta_description:
                    self.meta_description = content
                if prop == "og:description" and not self.og_description:
                    self.og_description = content
        elif t == "a":
            self.in_anchor = True
            self.current_href = attr_map.get("href", "").strip()
            self.current_anchor_text = []
        elif t == "button":
            self.in_button = True
            self.current_button_text = []
            aria = attr_map.get("aria-label", "").strip()
            if aria:
                self._add_cta(aria)
        elif t == "input" and attr_map.get("type", "").lower() in {"submit", "button"}:
            val = attr_map.get("value", "").strip()
            if val:
                self._add_cta(val)

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in {"style", "noscript"}:
            self.in_ignored = False
            return
        if t == "script":
            if self.in_jsonld:
                self.in_jsonld = False
                raw = "".join(self.jsonld_buffer).strip()
                if raw:
                    try:
                        parsed = json.loads(raw)
                        if isinstance(parsed, dict):
                            self.jsonld_items.append(parsed)
                        elif isinstance(parsed, list):
                            for item in parsed:
                                if isinstance(item, dict):
                                    self.jsonld_items.append(item)
                    except ValueError:
                        pass
            self.in_ignored = False
            return
        if t == "title":
            self.in_title = False
        elif t == "nav":
            self.in_nav = False
        elif t == "button" and self.in_button:
            self.in_button = False
            label = " ".join("".join(self.current_button_text).split()).strip()
            if label:
                self._add_cta(label)
            self.current_button_text = []
        elif t == "a" and self.in_anchor:
            self.in_anchor = False
            href = (self.current_href or "").strip()
            label = " ".join("".join(self.current_anchor_text).split()).strip()

            href_low = href.lower()
            if href_low.startswith("mailto:"):
                value = href[7:].split("?")[0].strip()
                self._add_contact("email", value)
            elif href_low.startswith("tel:"):
                value = href[4:].strip()
                self._add_contact("phone", value)
            elif any(tok in href_low for tok in ("wa.me/", "api.whatsapp.com/", "whatsapp://")):
                self._add_contact("whatsapp", href)
                self._add_cta(label or "WhatsApp")
            elif href and not href.startswith("#") and not href_low.startswith("javascript:"):
                abs_url = urljoin(self.base_url, href)
                parsed = urlparse(abs_url)
                if parsed.scheme in {"http", "https"} and (parsed.hostname or "").lower() == self.base_host:
                    self.internal_links.add(abs_url.split("#")[0])
                if self.in_nav and label and len(self.navigation) < 25:
                    nav_key = (label.lower(), abs_url)
                    if nav_key not in self._seen_nav:
                        self._seen_nav.add(nav_key)
                        self.navigation.append({"label": label, "url": abs_url})

            if label:
                self._add_cta(label)

            self.current_href = None
            self.current_anchor_text = []

    def handle_data(self, data: str) -> None:
        if self.in_jsonld:
            self.jsonld_buffer.append(data)
            return
        if self.in_ignored:
            return
        stripped = data.strip()
        if stripped:
            self.visible_text_length += len(stripped)
            if len(self.visible_text_chunks) < 500:
                self.visible_text_chunks.append(stripped)
        if self.in_title:
            self.title_parts.append(data)
        if self.in_anchor:
            self.current_anchor_text.append(data)
        if self.in_button:
            self.current_button_text.append(data)


def _extract_fallback_contacts_and_ctas(html: str, parser: _SimpleHTMLAnalyzer) -> bool:
    """Fills gaps for JS-rendered / e-commerce storefronts (Wed2C, Shopify, Next.js)."""
    # 1. WhatsApp links inside inline scripts/attributes
    for wa in _WHATSAPP_RE.findall(html)[:3]:
        parser._add_contact("whatsapp", wa)

    # 2. Plain-text emails in visible text (avoid matching asset filenames / junk)
    visible_blob = " ".join(parser.visible_text_chunks)
    if not any(c["type"] == "email" for c in parser.contact_methods):
        for email in _EMAIL_RE.findall(visible_blob):
            low = email.lower()
            if any(low.endswith(ext) for ext in _BAD_EMAIL_EXT):
                continue
            domain = low.split("@")[-1]
            if any(bad in domain for bad in _BAD_EMAIL_DOMAINS):
                continue
            parser._add_contact("email", email)
            if len(parser.contact_methods) >= 10:
                break

    # 3. Plain-text phone numbers in visible text if none found via tel:
    if not any(c["type"] == "phone" for c in parser.contact_methods):
        for phone in _PHONE_RE.findall(visible_blob):
            digits = re.sub(r"\D+", "", phone)
            if 10 <= len(digits) <= 15:
                parser._add_contact("phone", phone.strip())
                break

    # 4. E-commerce / JS storefront CTA detection in full HTML when DOM <a>/<button> missed them
    html_low = html.lower()
    is_ecommerce = any(k in html_low for k in ("add to cart", "checkout", "shopping cart", "shopify", "woocommerce", "wed2c"))
    if len(parser.ctas) < 2:
        for needle, display in _ECOMMERCE_CTA_TOKENS:
            if needle in html_low and display.lower() not in parser._seen_ctas:
                parser._seen_ctas.add(display.lower())
                parser.ctas.append(f"{display} (storefront)")
                if len(parser.ctas) >= 8:
                    break
    return is_ecommerce


class WebsiteAnalyzer:
    BLOCKED_SCHEMES = {"file", "gopher", "ftp"}
    BLOCKED_HOSTS = {"localhost", "127.0.0.1", "0.0.0.0", "::1"}
    MAX_REDIRECTS = 5
    MAX_BYTES = 2_000_000

    def _is_safe_url(self, url: str) -> bool:
        try:
            parsed = urlparse(url)
        except Exception:
            return False
        if parsed.scheme not in {"http", "https"}:
            return False
        if parsed.scheme in self.BLOCKED_SCHEMES:
            return False
        hostname = (parsed.hostname or "").lower()
        if not hostname or hostname in self.BLOCKED_HOSTS:
            return False
        try:
            ip = ipaddress.ip_address(hostname)
            if ip.is_private or ip.is_loopback or ip.is_reserved or ip.is_link_local:
                return False
        except ValueError:
            pass
        if any(hostname.endswith(suffix) for suffix in [".local", ".internal", ".lan"]):
            return False
        if hostname in {"metadata.google.internal", "metadata"}:
            return False
        if parsed.port and parsed.port not in {80, 443}:
            return False
        return True

    async def _fetch_html(self, url: str) -> tuple[str, str, int]:
        current_url = url
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=False) as client:
            for _ in range(self.MAX_REDIRECTS + 1):
                if not self._is_safe_url(current_url):
                    raise ValueError("Redirect URL is not allowed for analysis")
                response = await client.get(
                    current_url,
                    headers={"User-Agent": "GrowthAI-WebsiteAnalyzer/1.0"},
                )
                if response.is_redirect:
                    location = response.headers.get("location")
                    if not location:
                        break
                    current_url = urljoin(current_url, location)
                    continue
                response.raise_for_status()
                return current_url, response.text[: self.MAX_BYTES], response.status_code
        raise ValueError("Too many redirects while analyzing URL")

    async def analyze(self, url: str) -> Dict[str, Any]:
        if not self._is_safe_url(url):
            raise ValueError("URL is not allowed for analysis")

        analyzed_at = datetime.now(timezone.utc).isoformat()
        result: Dict[str, Any] = {
            "url": url,
            "analyzed_at": analyzed_at,
            "business_name": None,
            "products": [],
            "services": [],
            "pricing": None,
            "locations": [],
            "contact_methods": [],
            "faqs": [],
            "ctas": [],
            "navigation": [],
            "testimonials": [],
            "structured_data": {},
            "opportunities": [],
            "bottlenecks": [],
            "raw_text_length": 0,
            "page_count": 1,
        }

        try:
            final_url, html, status_code = await self._fetch_html(url)
        except ValueError:
            raise
        except Exception as exc:
            result["fetch_error"] = str(exc)
            return result

        parser = _SimpleHTMLAnalyzer(final_url)
        parser.feed(html)
        is_ecommerce = _extract_fallback_contacts_and_ctas(html, parser)

        title = " ".join("".join(parser.title_parts).split()).strip() or None
        meta_desc = parser.meta_description or parser.og_description
        result["final_url"] = final_url
        result["status_code"] = status_code
        result["title"] = title
        result["description"] = meta_desc
        result["business_name"] = parser.site_name or title
        result["contact_methods"] = parser.contact_methods
        result["navigation"] = parser.navigation
        result["ctas"] = parser.ctas
        result["raw_text_length"] = parser.visible_text_length
        result["page_count"] = max(1, len(parser.internal_links) or 1)

        has_whatsapp = any(c["type"] == "whatsapp" for c in parser.contact_methods)
        if not parser.ctas:
            result["bottlenecks"].append("No clear call-to-action buttons or links detected")
            result["opportunities"].append("Add high-intent CTA buttons (Book Demo / Buy Now / Contact)")
        if not parser.contact_methods:
            result["bottlenecks"].append("No direct email, phone, or WhatsApp links detected")
            result["opportunities"].append("Add direct email, phone, and 1-click WhatsApp contact buttons")
        elif not has_whatsapp:
            result["opportunities"].append("Add a 1-click WhatsApp chat widget to capture mobile leads faster")
        if is_ecommerce:
            result["opportunities"].append("Deploy AI Cart-Recovery & WhatsApp Order Follow-Up Agent")
        if not meta_desc:
            result["bottlenecks"].append("Meta description is missing or empty (hurts Google SEO & click rate)")
            result["opportunities"].append("Add a compelling meta description for SEO and conversion clarity")

        if parser.jsonld_items:
            result["structured_data"] = {"json_ld": parser.jsonld_items}
            for item in parser.jsonld_items:
                item_type = str(item.get("@type", "")).lower()
                if item_type == "product" and item.get("name"):
                    result["products"].append(str(item["name"]))
                elif item_type == "service" and item.get("name"):
                    result["services"].append(str(item["name"]))
                elif item_type == "faqpage" and isinstance(item.get("mainEntity"), list):
                    for q in item["mainEntity"]:
                        if isinstance(q, dict) and q.get("name"):
                            answer = q.get("acceptedAnswer") or {}
                            result["faqs"].append(
                                {
                                    "question": str(q.get("name")),
                                    "answer": str(answer.get("text") if isinstance(answer, dict) else ""),
                                }
                            )
                elif item.get("address"):
                    result["locations"].append(str(item["address"]))

        return result
