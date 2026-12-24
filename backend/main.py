
import ipaddress
import json
import re
import socket
import sqlite3
from collections import Counter
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from playwright.sync_api import (
    sync_playwright,
    TimeoutError as PlaywrightTimeoutError,
)


# =========================================================
# Configuration
# =========================================================

BASE_DIR = Path(__file__).resolve().parent
DATABASE = str(BASE_DIR / "global_growth.db")

MAX_PAGE_SIZE = 3 * 1024 * 1024
REQUEST_TIMEOUT = 30000


# =========================================================
# Database
# =========================================================

def get_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                website TEXT DEFAULT '',
                description TEXT DEFAULT '',
                created_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS saved_content (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                platform TEXT NOT NULL,
                language TEXT NOT NULL,
                topic TEXT NOT NULL,
                audience TEXT DEFAULT '',
                tone TEXT DEFAULT '',
                content TEXT NOT NULL,
                hashtags TEXT DEFAULT '',
                created_at TEXT NOT NULL
            )
        """)


initialize_database()


# =========================================================
# FastAPI
# =========================================================

app = FastAPI(
    title="GLOBAL GROWTH AI API",
    description="AI-powered marketing workspace backend",
    version="1.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://small-wildflower-1ebc.hosamomer58gamil-com.workers.dev",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# Request Models
# =========================================================

class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    website: str = Field(default="", max_length=500)
    description: str = Field(default="", max_length=2000)


class ContentGenerationRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=300)
    platform: str = Field(default="Instagram", max_length=50)
    language: str = Field(default="English", max_length=50)
    audience: str = Field(default="", max_length=300)
    tone: str = Field(default="Professional", max_length=100)
    business_name: str = Field(default="", max_length=200)
    product_service: str = Field(default="", max_length=300)
    objective: str = Field(default="Engagement", max_length=100)
    keywords: str = Field(default="", max_length=500)
    call_to_action: str = Field(default="", max_length=300)


class SavedContentCreate(BaseModel):
    platform: str = Field(min_length=1, max_length=50)
    language: str = Field(default="English", max_length=50)
    topic: str = Field(min_length=1, max_length=300)
    audience: str = Field(default="", max_length=300)
    tone: str = Field(default="", max_length=100)
    content: str = Field(min_length=1, max_length=10000)
    hashtags: str = Field(default="", max_length=2000)


# =========================================================
# General Helpers
# =========================================================

def clean_text(value):
    if value is None:
        return ""

    value = re.sub(r"\s+", " ", str(value))
    return value.strip()


def unique_text_items(items, limit=10):
    result = []
    seen = set()

    for item in items:
        item = clean_text(item)

        if not item:
            continue

        normalized = item.casefold()

        if normalized in seen:
            continue

        seen.add(normalized)
        result.append(item)

        if len(result) >= limit:
            break

    return result


def contains_any(text, terms):
    text = text.casefold()

    return any(
        term.casefold() in text
        for term in terms
    )


# =========================================================
# Website Security
# =========================================================

def validate_public_url(url: str):
    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        raise HTTPException(
            status_code=400,
            detail="Only HTTP and HTTPS website URLs are supported.",
        )

    if not parsed.hostname:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid website URL.",
        )

    if parsed.username or parsed.password:
        raise HTTPException(
            status_code=400,
            detail="URLs containing credentials are not allowed.",
        )

    try:
        port = parsed.port
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid website port.",
        )

    if port and port not in (80, 443):
        raise HTTPException(
            status_code=400,
            detail="Custom ports are not allowed.",
        )

    hostname = parsed.hostname.lower().strip()

    if hostname in ("localhost", "localhost.localdomain"):
        raise HTTPException(
            status_code=400,
            detail="Local addresses are not allowed.",
        )

    try:
        addresses = socket.getaddrinfo(
            hostname,
            port or (443 if parsed.scheme == "https" else 80),
            type=socket.SOCK_STREAM,
        )
    except socket.gaierror:
        raise HTTPException(
            status_code=400,
            detail="The website hostname could not be resolved.",
        )

    for address in addresses:
        ip = ipaddress.ip_address(address[4][0])

        if (
            not ip.is_global
            or ip.is_private
            or ip.is_loopback
            or ip.is_link_local
            or ip.is_reserved
            or ip.is_multicast
        ):
            raise HTTPException(
                status_code=400,
                detail="Private or restricted network addresses are not allowed.",
            )

    return url


# =========================================================
# Website HTML Parser
# =========================================================

class WebsiteParser(HTMLParser):

    def __init__(self):
        super().__init__(convert_charrefs=True)

        self.title = ""
        self.meta_description = ""
        self.meta_keywords = ""
        self.headings = []
        self.paragraphs = []
        self.structured_data = []

        self._inside_title = False
        self._inside_paragraph = False
        self._current_heading = None
        self._heading_text = []
        self._paragraph_text = []

        self._inside_script = False
        self._script_type = ""
        self._script_text = []

        self._ignored_depth = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)

        if tag in ("script", "style", "noscript", "svg"):
            if tag == "script":
                self._inside_script = True
                self._script_type = attrs.get("type", "").lower()
                self._script_text = []

            self._ignored_depth += 1
            return

        if self._ignored_depth:
            return

        if tag == "title":
            self._inside_title = True

        elif tag == "meta":
            name = attrs.get("name", "").lower()
            prop = attrs.get("property", "").lower()
            content = clean_text(attrs.get("content", ""))

            if name == "description" and content:
                self.meta_description = content

            elif name == "keywords" and content:
                self.meta_keywords = content

            elif prop in ("og:description", "twitter:description"):
                if not self.meta_description and content:
                    self.meta_description = content

            elif prop in ("og:title", "twitter:title"):
                if not self.title and content:
                    self.title = content

        elif tag in ("h1", "h2", "h3", "h4"):
            self._current_heading = tag
            self._heading_text = []

        elif tag == "p":
            self._inside_paragraph = True
            self._paragraph_text = []

    def handle_data(self, data):
        text = clean_text(data)

        if self._inside_script:
            if self._script_type == "application/ld+json":
                self._script_text.append(data)
            return

        if not text or self._ignored_depth:
            return

        if self._inside_title:
            self.title += " " + text

        if self._current_heading:
            self._heading_text.append(text)

        if self._inside_paragraph:
            self._paragraph_text.append(text)

    def handle_endtag(self, tag):

        if tag in ("script", "style", "noscript", "svg"):
            if tag == "script" and self._inside_script:
                if self._script_type == "application/ld+json":
                    raw = "".join(self._script_text).strip()

                    if raw:
                        try:
                            self.structured_data.append(json.loads(raw))
                        except (json.JSONDecodeError, ValueError):
                            pass

                self._inside_script = False
                self._script_type = ""
                self._script_text = []

            self._ignored_depth = max(0, self._ignored_depth - 1)
            return

        if self._ignored_depth:
            return

        if tag == "title":
            self._inside_title = False

        elif self._current_heading == tag:
            heading_text = clean_text(
                " ".join(self._heading_text)
            )

            if heading_text:
                self.headings.append({
                    "type": tag,
                    "text": heading_text,
                })

            self._current_heading = None
            self._heading_text = []

        elif tag == "p" and self._inside_paragraph:
            paragraph_text = clean_text(
                " ".join(self._paragraph_text)
            )

            if paragraph_text:
                self.paragraphs.append(paragraph_text)

            self._inside_paragraph = False
            self._paragraph_text = []


# =========================================================
# Playwright Browser Rendering
# =========================================================

def fetch_rendered_website(url):
    """
    Open a public website in Chromium and return its rendered HTML.

    Every HTTP/HTTPS browser request is checked to prevent access
    to private and local network addresses.
    """

    validate_public_url(url)

    browser = None

    try:
        with sync_playwright() as playwright:

            browser = playwright.chromium.launch(
                headless=True,
                args=[
                    "--disable-dev-shm-usage",
                    "--no-sandbox",
                ],
            )

            context = browser.new_context(
                user_agent=(
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) "
                    "Chrome/131.0.0.0 Safari/537.36"
                ),
                java_script_enabled=True,
                accept_downloads=False,
                service_workers="block",
            )

            page = context.new_page()

            page.set_default_navigation_timeout(REQUEST_TIMEOUT)
            page.set_default_timeout(10000)

            blocked_requests = []

            def protect_request(route):
                request_url = route.request.url

                if request_url.startswith(("data:", "blob:", "about:")):
                    route.continue_()
                    return

                try:
                    validate_public_url(request_url)
                    route.continue_()

                except Exception:
                    blocked_requests.append(request_url)
                    route.abort()

            page.route("**/*", protect_request)

            try:
                response = page.goto(
                    url,
                    wait_until="domcontentloaded",
                    timeout=REQUEST_TIMEOUT,
                )

                if response is None:
                    raise HTTPException(
                        status_code=400,
                        detail="The website did not return a valid page.",
                    )

                final_url = page.url
                validate_public_url(final_url)

                content_type = response.headers.get(
                    "content-type", ""
                )

                if "html" not in content_type.lower():
                    raise HTTPException(
                        status_code=400,
                        detail="The URL did not return an HTML page.",
                    )

                # Wait for JavaScript-rendered content.
                try:
                    page.wait_for_load_state(
                        "networkidle",
                        timeout=10000,
                    )
                except PlaywrightTimeoutError:
                    pass

                # Give React and other frontend frameworks
                # a little extra time to finish rendering.
                page.wait_for_timeout(1800)

                # Scroll to trigger lazy-loaded page sections.
                try:
                    page.evaluate("""
                        async () => {
                            const step = Math.max(
                                400,
                                Math.floor(window.innerHeight * 0.8)
                            );

                            const maxHeight = Math.min(
                                document.body.scrollHeight,
                                10000
                            );

                            for (
                                let position = 0;
                                position < maxHeight;
                                position += step
                            ) {
                                window.scrollTo(0, position);
                                await new Promise(resolve =>
                                    setTimeout(resolve, 120)
                                );
                            }

                            window.scrollTo(0, 0);
                        }
                    """)

                    page.wait_for_timeout(500)

                except Exception:
                    pass

                rendered_html = page.content()

                if len(rendered_html.encode("utf-8")) > MAX_PAGE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="The rendered website page is too large to analyze.",
                    )

                return {
                    "html": rendered_html,
                    "final_url": final_url,
                    "page_title": page.title(),
                    "blocked_requests": len(blocked_requests),
                }

            except PlaywrightTimeoutError:
                raise HTTPException(
                    status_code=408,
                    detail="The website took too long to load. Please try again.",
                )

            finally:
                context.close()

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=(
                "Could not render the website with Chromium: "
                + str(error)[:300]
            ),
        )

    finally:
        if browser:
            try:
                browser.close()
            except Exception:
                pass


# =========================================================
# Structured Product Extraction
# =========================================================

def extract_jsonld_products(structured_data):
    products = []

    def walk(value):
        if isinstance(value, list):
            for item in value:
                walk(item)

        elif isinstance(value, dict):

            item_type = value.get("@type", "")

            if isinstance(item_type, list):
                types = [str(item).lower() for item in item_type]
            else:
                types = [str(item_type).lower()]

            if any(
                item in ("product", "productgroup", "service")
                for item in types
            ):
                name = clean_text(value.get("name", ""))

                if name:
                    products.append(name)

            for key in (
                "@graph",
                "mainEntity",
                "itemListElement",
                "offers",
                "item",
            ):
                if key in value:
                    walk(value[key])

    for item in structured_data:
        walk(item)

    return unique_text_items(products, limit=20)


# =========================================================
# Business and Product Intelligence
# =========================================================

PRODUCT_CATEGORIES = {
    "Perfumes and fragrances": [
        "perfume", "fragrance", "parfum", "eau de parfum",
        "eau de toilette", "عطر", "عطور", "روائح",
    ],
    "Fashion and clothing": [
        "clothing", "fashion", "dress", "shirt", "abaya",
        "clothes", "apparel", "ملابس", "أزياء", "فساتين",
        "عبايات", "قمصان",
    ],
    "Bags and accessories": [
        "bag", "bags", "handbag", "wallet", "accessories",
        "accessory", "شنطة", "شنط", "حقائب", "إكسسوارات",
        "اكسسوارات", "محافظ",
    ],
    "Watches and jewelry": [
        "watch", "watches", "jewelry", "jewellery",
        "necklace", "bracelet", "ساعة", "ساعات",
        "مجوهرات", "قلادة", "أساور",
    ],
    "Beauty and skincare": [
        "skincare", "skin care", "beauty", "cosmetics",
        "makeup", "cream", "serum", "العناية بالبشرة",
        "العناية", "تجميل", "مكياج", "كريم", "سيروم",
    ],
    "Electronics and technology": [
        "electronics", "electronic", "smartphone",
        "laptop", "computer", "software", "technology",
        "إلكترونيات", "هاتف", "حاسوب", "تقنية",
    ],
    "Home and lifestyle": [
        "home decor", "furniture", "home products",
        "kitchen", "ديكور", "أثاث", "منزل", "مطبخ",
    ],
    "Food and beverages": [
        "food", "restaurant", "coffee", "tea",
        "beverage", "أطعمة", "طعام", "مطعم", "قهوة",
        "مشروبات",
    ],
    "Education and courses": [
        "course", "courses", "training", "education",
        "learning", "دورات", "تعليم", "تدريب", "تعلم",
    ],
    "Digital and professional services": [
        "consulting", "consultancy", "digital services",
        "marketing services", "agency", "خدمات رقمية",
        "استشارات", "خدمات تسويقية",
    ],
}


def detect_product_categories(text):
    found = []

    for category, signals in PRODUCT_CATEGORIES.items():
        if contains_any(text, signals):
            found.append(category)

    return found


def is_generic_or_brand_text(value, business_name):
    value = clean_text(value)

    if not value:
        return True

    generic = {
        "home", "about", "about us", "contact", "contact us",
        "shop", "shopping", "products", "services",
        "our products", "our services", "welcome",
        "welcome to our website", "business products",
        "potential products", "general online audience",
        "potential customers",
    }

    if value.casefold() in generic:
        return True

    if business_name:
        normalized_value = re.sub(
            r"[^a-zA-Z0-9\u0600-\u06FF]",
            "",
            value,
        ).casefold()

        normalized_brand = re.sub(
            r"[^a-zA-Z0-9\u0600-\u06FF]",
            "",
            business_name,
        ).casefold()

        if (
            normalized_value
            and normalized_brand
            and (
                normalized_value == normalized_brand
                or normalized_value in normalized_brand
            )
        ):
            return True

    return False


def extract_products_and_services(
    title,
    description,
    headings,
    paragraphs,
    structured_data,
):
    business_name = clean_text(title)

    website_text = " ".join([
        title,
        description,
        " ".join(item.get("text", "") for item in headings),
        " ".join(paragraphs),
    ])

    products = extract_jsonld_products(structured_data)

    for heading in headings:
        heading_text = clean_text(heading.get("text", ""))

        if is_generic_or_brand_text(heading_text, business_name):
            continue

        if contains_any(
            heading_text,
            [
                "product", "service", "shop", "collection",
                "perfume", "bag", "watch", "fashion",
                "عطر", "عطور", "منتجات", "خدمات", "حقائب",
                "ملابس", "إكسسوارات", "اكسسوارات",
            ],
        ):
            products.append(heading_text)

    products.extend(
        detect_product_categories(website_text)
    )

    products = [
        item for item in products
        if not is_generic_or_brand_text(item, business_name)
    ]

    return unique_text_items(products, limit=12)


# =========================================================
# Audience Intelligence
# =========================================================

AUDIENCE_SIGNALS = [
    (
        "Online shoppers looking for convenient purchases",
        [
            "online shop", "online store", "ecommerce",
            "e-commerce", "shop online", "buy online",
            "تسوق إلكتروني", "متجر إلكتروني",
        ],
    ),
    (
        "Perfume and fragrance enthusiasts",
        ["perfume", "fragrance", "parfum", "عطور", "عطر"],
    ),
    (
        "Fashion-conscious shoppers",
        [
            "fashion", "clothing", "dress", "abaya",
            "ملابس", "أزياء", "فساتين", "عبايات",
        ],
    ),
    (
        "People looking for bags and accessories",
        [
            "bags", "handbag", "accessories",
            "حقائب", "شنط", "إكسسوارات", "اكسسوارات",
        ],
    ),
    (
        "Beauty and skincare customers",
        [
            "skincare", "beauty", "cosmetics", "makeup",
            "العناية بالبشرة", "تجميل", "مكياج",
        ],
    ),
    (
        "Gift shoppers",
        ["gift", "gifts", "present", "gift set", "هدايا", "هدية"],
    ),
    (
        "Students and learners",
        [
            "student", "students", "course", "education",
            "learning", "طلاب", "تعليم", "دورات",
        ],
    ),
    (
        "Business owners and entrepreneurs",
        [
            "business owner", "entrepreneur", "company",
            "enterprise", "small business",
            "أصحاب الأعمال", "رواد الأعمال",
        ],
    ),
    (
        "Technology users and digital professionals",
        [
            "software", "technology", "digital tools",
            "developer", "programming",
            "تقنية", "برمجيات", "مطورين",
        ],
    ),
]


def identify_target_audience(website_text, products):
    audiences = []

    for audience, signals in AUDIENCE_SIGNALS:
        if contains_any(website_text, signals):
            audiences.append(audience)

    product_text = " ".join(products).casefold()

    if contains_any(product_text, ["perfume", "fragrance", "عطر", "عطور"]):
        audiences.append("Customers interested in personal fragrances")

    if contains_any(product_text, ["fashion", "clothing", "ملابس", "أزياء"]):
        audiences.append("Customers interested in fashion and style")

    if contains_any(product_text, ["gift", "هدايا"]):
        audiences.append("People shopping for gifts and special occasions")

    return unique_text_items(audiences, limit=6)


# =========================================================
# Selling Points
# =========================================================

SELLING_SIGNALS = [
    (
        "Quality-focused products",
        ["quality", "premium", "high quality", "جودة", "فاخر"],
    ),
    (
        "Affordable pricing and value",
        ["affordable", "budget", "discount", "sale", "أسعار مناسبة", "خصومات"],
    ),
    (
        "Convenient shopping experience",
        ["convenient", "easy shopping", "online shopping", "تسوق سهل"],
    ),
    (
        "Product variety and selection",
        ["collection", "variety", "wide range", "مجموعة", "تشكيلة", "تنوع"],
    ),
    (
        "Customer service and support",
        ["customer service", "support", "help", "خدمة العملاء", "دعم"],
    ),
    (
        "Delivery and shipping",
        ["delivery", "shipping", "deliver", "توصيل", "شحن"],
    ),
    (
        "Trust and reliability",
        ["trusted", "reliable", "secure", "ثقة", "موثوق"],
    ),
    (
        "Special gifts and occasions",
        ["gift", "gifts", "gift set", "هدايا", "هدية"],
    ),
]


def identify_selling_points(website_text):
    points = []

    for label, signals in SELLING_SIGNALS:
        if contains_any(website_text, signals):
            points.append(label)

    return unique_text_items(points, limit=8)


# =========================================================
# Website Marketing Analysis
# =========================================================

def analyze_marketing(title, description, headings, paragraphs):
    combined_text = " ".join([
        title or "",
        description or "",
        " ".join(item.get("text", "") for item in headings),
        " ".join(paragraphs),
    ])

    words = re.findall(
        r"[a-zA-Z\u0600-\u06FF]{3,}",
        combined_text.lower(),
    )

    stop_words = {
        "the", "and", "for", "with", "you", "your", "are",
        "this", "that", "from", "our", "their", "have",
        "has", "was", "will", "can", "all", "not", "but",
        "about", "into", "more", "than", "they", "them",
        "its", "who", "what", "when", "where", "how",
        "من", "في", "على", "إلى", "عن", "هذا", "هذه",
        "ذلك", "التي", "الذي", "مع", "هو", "هي", "كما",
    }

    keywords = [
        word for word in words
        if word not in stop_words
    ]

    common_keywords = [
        word for word, count in Counter(keywords).most_common(10)
        if count >= 1
    ]

    return {
        "keywords": common_keywords,
        "word_count": len(words),
        "heading_count": len(headings),
        "paragraph_count": len(paragraphs),
        "suggestions": [
            "Use clear calls to action on important pages.",
            "Create platform-specific social media content.",
            "Use relevant keywords naturally in your website copy.",
            "Make sure your website is easy to navigate on mobile devices.",
        ],
    }


# =========================================================
# Marketing Opportunities
# =========================================================

def generate_marketing_opportunities(
    products,
    audiences,
    selling_points,
    description,
):
    opportunities = []

    if products:
        opportunities.append(
            "Create individual promotional campaigns for the products and services identified on the website."
        )
        opportunities.append(
            "Publish product demonstrations, comparisons, and benefit-focused posts."
        )
    else:
        opportunities.append(
            "Add clear product or service names and descriptions to the website so customers understand what the business offers."
        )

    if audiences:
        opportunities.append(
            "Create separate social media messages for the audience groups identified from the website."
        )
    else:
        opportunities.append(
            "Add customer profiles or audience information to the website to make targeting more accurate."
        )

    if selling_points:
        opportunities.append(
            "Turn the website's selling points into trust-building marketing messages."
        )
    else:
        opportunities.append(
            "Explain what makes the business different, including product quality, pricing, delivery, or customer service."
        )

    if not description:
        opportunities.append(
            "Add a clear meta description to improve search visibility."
        )

    opportunities.extend([
        "Use customer reviews and testimonials to build trust.",
        "Test different calls to action and measure which ones generate inquiries and sales.",
    ])

    return unique_text_items(opportunities, limit=8)


def generate_recommendations(products, audiences):
    recommendations = []

    if products:
        recommendations.append(
            "Feature the identified products and services in social media posts and promotional campaigns."
        )
    else:
        recommendations.append(
            "Improve product and service descriptions so marketing campaigns can promote specific offers."
        )

    if audiences:
        recommendations.append(
            "Customize captions, visuals, and offers for the audience groups identified in the website."
        )
    else:
        recommendations.append(
            "Collect customer feedback and identify the main customer groups before running targeted campaigns."
        )

    recommendations.extend([
        "Publish consistently on the social platforms most relevant to the business.",
        "Use clear calls to action and make contacting the business easy.",
        "Track inquiries, conversions, engagement, and sales to improve future campaigns.",
    ])

    return unique_text_items(recommendations, limit=8)


# =========================================================
# Content Generator
# =========================================================

def generate_hashtags(topic, business_name, keywords):
    raw_values = [
        topic,
        business_name,
        *keywords.split(","),
    ]

    hashtags = []
    seen = set()

    for value in raw_values:
        value = clean_text(value)

        if not value:
            continue

        words = re.findall(r"[^\W_]+", value, flags=re.UNICODE)
        hashtag = "#" + "".join(words[:4])

        if len(hashtag) > 1 and hashtag.lower() not in seen:
            hashtags.append(hashtag)
            seen.add(hashtag.lower())

        if len(hashtags) >= 8:
            break

    defaults = [
        "#Marketing",
        "#BusinessGrowth",
        "#DigitalMarketing",
        "#GrowYourBusiness",
    ]

    for hashtag in defaults:
        if len(hashtags) >= 5:
            break

        if hashtag.lower() not in seen:
            hashtags.append(hashtag)
            seen.add(hashtag.lower())

    return hashtags


def build_content(data: ContentGenerationRequest):
    topic = clean_text(data.topic)
    platform = clean_text(data.platform) or "Instagram"
    language = clean_text(data.language) or "English"
    audience = clean_text(data.audience)
    tone = clean_text(data.tone) or "Professional"
    business = clean_text(data.business_name)
    product = clean_text(data.product_service)
    objective = clean_text(data.objective) or "Engagement"
    keywords = clean_text(data.keywords)
    cta = clean_text(data.call_to_action)

    hashtags = generate_hashtags(topic, business, keywords)

    arabic = language.lower() in (
        "arabic", "العربية", "عربي", "arabic (العربية)"
    )

    brand = business if business else (
        "علامتنا التجارية" if arabic else "our brand"
    )

    offering = product if product else topic

    if arabic:
        headline = f"✨ اكتشفوا {offering} بطريقة مختلفة!"

        opening = (
            f"هل تبحث عن {topic}؟ "
            f"لدينا ما يساعدك على اتخاذ الخطوة المناسبة."
        )

        body = (
            f"{opening}\n\n"
            f"في {brand} نهتم بتقديم تجربة مميزة "
            f"ونركز على الجودة والقيمة التي تستحقها.\n\n"
            f"هدفنا اليوم: {objective}."
        )

        if audience:
            body += f"\n\nهذا المحتوى موجه إلى: {audience}."

        if keywords:
            body += f"\n\nاكتشف المزيد حول: {keywords}."

        if tone.lower() in ("friendly", "ودود", "casual"):
            body = f"خلينا نتكلم عن {topic}! ❤️\n\n" + body

        action = cta if cta else "تواصل معنا اليوم واكتشف المزيد!"
        content = f"{headline}\n\n{body}\n\n👉 {action}"

    else:
        headline = f"Discover a Better Way to {topic.title()}!"

        opening = (
            f"Looking for a better way to approach {topic}? "
            f"We have something worth exploring."
        )

        body = (
            f"{opening}\n\n"
            f"At {brand}, we focus on delivering quality, "
            f"value, and an experience our customers can trust.\n\n"
            f"Our goal: {objective}."
        )

        if audience:
            body += f"\n\nCreated for: {audience}."

        if keywords:
            body += f"\n\nExplore: {keywords}."

        if tone.lower() in ("friendly", "casual", "ودود"):
            body = f"Let's talk about {topic}! 👋\n\n" + body

        action = cta if cta else "Get in touch with us today!"
        content = f"{headline}\n\n{body}\n\n👉 {action}"

    if platform.lower() in ("tiktok", "youtube shorts"):
        if arabic:
            content = (
                f"🚀 هل تعرف كيف يمكن لـ {topic} أن يصنع فرقاً؟\n\n"
                f"{body}\n\nتابعنا للمزيد!\n\n👉 {action}"
            )
        else:
            content = (
                f"🚀 Here's something you should know about {topic}!\n\n"
                f"{body}\n\nFollow for more!\n\n👉 {action}"
            )

    elif platform.lower() == "linkedin":
        if arabic:
            content = (
                f"{headline}\n\n{body}\n\n"
                f"ما رأيك في هذا الموضوع؟ شاركنا وجهة نظرك."
                f"\n\n👉 {action}"
            )
        else:
            content = (
                f"{headline}\n\n{body}\n\n"
                f"What are your thoughts? Share your perspective."
                f"\n\n👉 {action}"
            )

    generation_note = (
        "تم إنشاء هذه المسودة محلياً باستخدام قوالب وقواعد منظمة. "
        "لا يوجد نموذج ذكاء اصطناعي خارجي متصل حالياً. "
        "راجع المحتوى وعدّله قبل النشر."
        if arabic else
        "This draft was generated locally using structured templates "
        "and rules. No external AI model is connected yet. "
        "Review and edit before publishing."
    )

    return {
        "headline": headline,
        "content": content,
        "hashtags": hashtags,
        "platform": platform,
        "language": language,
        "audience": audience,
        "tone": tone,
        "objective": objective,
        "generation_method": "Local rule-based generator",
        "generation_note": generation_note,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


# =========================================================
# API Routes
# =========================================================

@app.get("/")
def root():
    return {
        "message": "GLOBAL GROWTH AI API is running",
        "status": "success",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "GLOBAL GROWTH AI",
    }


# ---------------------------------------------------------
# Projects
# ---------------------------------------------------------

@app.post("/projects")
def create_project(project: ProjectCreate):
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO projects (name, website, description, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                project.name,
                project.website,
                project.description,
                created_at,
            ),
        )

        project_id = cursor.lastrowid

    return {
        "status": "success",
        "project": {
            "id": project_id,
            "name": project.name,
            "website": project.website,
            "description": project.description,
            "created_at": created_at,
        },
    }


@app.get("/projects")
def get_projects():
    with get_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM projects ORDER BY id DESC"
        ).fetchall()

    return {
        "status": "success",
        "projects": [dict(row) for row in rows],
    }


# ---------------------------------------------------------
# Website Analyzer
# ---------------------------------------------------------

@app.post("/analyze-website")
def analyze_website(payload: dict):

    website_url = clean_text(
        payload.get("url") or payload.get("website_url")
    )

    if not website_url:
        raise HTTPException(
            status_code=400,
            detail="Please provide a website URL.",
        )

    if not website_url.startswith(("http://", "https://")):
        website_url = "https://" + website_url

    validate_public_url(website_url)

    # Use a real browser to render JavaScript websites.
    rendered = fetch_rendered_website(website_url)

    html = rendered["html"]
    final_url = rendered["final_url"]

    parser = WebsiteParser()

    try:
        parser.feed(html)
        parser.close()
    except Exception:
        raise HTTPException(
            status_code=422,
            detail="Could not parse the rendered website content.",
        )

    title = clean_text(parser.title) or clean_text(
        rendered.get("page_title", "")
    )

    description = clean_text(parser.meta_description)
    paragraphs = unique_text_items(parser.paragraphs, limit=100)

    headings = []

    for heading in parser.headings:
        headings.append({
            "level": heading.get("type", "h2"),
            "text": clean_text(heading.get("text", "")),
        })

    # -----------------------------------------------------
    # Extract visible text from rendered page
    # -----------------------------------------------------

    visible_text = ""

    # Reuse the rendered DOM content as the primary source.
    # HTMLParser collects headings and paragraphs from it.
    visible_text = " ".join([
        title,
        description,
        parser.meta_keywords,
        " ".join(item["text"] for item in headings),
        " ".join(paragraphs),
    ])

    # -----------------------------------------------------
    # General Website Analysis
    # -----------------------------------------------------

    marketing = analyze_marketing(
        title,
        description,
        headings,
        paragraphs,
    )

    keywords = marketing.get("keywords", [])

    normalized_keywords = []

    for item in keywords:
        if isinstance(item, dict):
            keyword = clean_text(item.get("keyword", ""))
            count = item.get("count", 0)
        else:
            keyword = clean_text(item)
            count = 1

        if keyword:
            normalized_keywords.append({
                "keyword": keyword,
                "count": count,
            })

    if parser.meta_keywords:
        for keyword in parser.meta_keywords.split(","):
            keyword = clean_text(keyword)

            if keyword and not any(
                item["keyword"].casefold() == keyword.casefold()
                for item in normalized_keywords
            ):
                normalized_keywords.append({
                    "keyword": keyword,
                    "count": 1,
                })

    normalized_keywords = normalized_keywords[:15]

    # -----------------------------------------------------
    # Extract Products and Services
    # -----------------------------------------------------

    products = extract_products_and_services(
        title,
        description,
        headings,
        paragraphs,
        parser.structured_data,
    )

    # -----------------------------------------------------
    # Identify Target Audience
    # -----------------------------------------------------

    audiences = identify_target_audience(
        visible_text,
        products,
    )

    # -----------------------------------------------------
    # Selling Points
    # -----------------------------------------------------

    selling_points = identify_selling_points(visible_text)

    # -----------------------------------------------------
    # Marketing Opportunities
    # -----------------------------------------------------

    opportunities = generate_marketing_opportunities(
        products,
        audiences,
        selling_points,
        description,
    )

    recommendations = generate_recommendations(
        products,
        audiences,
    )

    # -----------------------------------------------------
    # Marketing Readiness Score
    # -----------------------------------------------------

    score = 0

    if title:
        score += 15

    if description:
        score += 15

    if headings:
        score += 15

    if paragraphs:
        score += 15

    if normalized_keywords:
        score += 15

    if products:
        score += 15

    if audiences:
        score += 10

    score = min(score, 100)

    if score >= 80:
        score_label = "Strong"
    elif score >= 60:
        score_label = "Good"
    elif score >= 40:
        score_label = "Average"
    else:
        score_label = "Needs Improvement"

    # -----------------------------------------------------
    # Marketing Insights
    # -----------------------------------------------------

    marketing_insights = {
        "potential_products_and_services": products,
        "potential_target_audience": audiences,
        "selling_points": selling_points,
        "marketing_opportunities": opportunities,
        "recommendations": recommendations,
        "marketing_score": {
            "score": score,
            "label": score_label,
            "maximum": 100,
        },
        "analysis_note": (
            "Website content was rendered using a Chromium browser "
            "to support JavaScript-based websites. Marketing insights "
            "are extracted from rendered page text, headings, metadata, "
            "and structured product data. Audience groups are potential "
            "audiences inferred from website signals, not verified "
            "customer demographics. An external AI model is not "
            "currently connected."
        ),
    }

    return {
        "status": "success",
        "website_url": final_url,
        "title": title,
        "description": description,
        "meta_description": description,
        "headings": headings,
        "paragraphs": paragraphs[:30],
        "keywords": normalized_keywords,
        "word_count": marketing.get("word_count", 0),
        "heading_count": len(headings),
        "keyword_count": len(normalized_keywords),
        "paragraph_count": len(paragraphs),
        "suggestions": marketing.get("suggestions", []),
        "marketing_insights": marketing_insights,
        "analysis": marketing,
        "rendering": {
            "method": "Playwright Chromium",
            "javascript_rendering": True,
            "blocked_requests": rendered["blocked_requests"],
        },
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
    }


# ---------------------------------------------------------
# Content Generator
# ---------------------------------------------------------

@app.post("/generate-content")
def generate_content(request: ContentGenerationRequest):
    result = build_content(request)

    return {
        "status": "success",
        "result": result,
    }


# ---------------------------------------------------------
# Saved Content
# ---------------------------------------------------------

@app.post("/saved-content")
def save_content(item: SavedContentCreate):
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO saved_content (
                platform,
                language,
                topic,
                audience,
                tone,
                content,
                hashtags,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item.platform,
                item.language,
                item.topic,
                item.audience,
                item.tone,
                item.content,
                item.hashtags,
                created_at,
            ),
        )

        saved_id = cursor.lastrowid

    return {
        "status": "success",
        "message": "Content saved successfully.",
        "id": saved_id,
        "created_at": created_at,
    }


@app.get("/saved-content")
def get_saved_content():
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT *
            FROM saved_content
            ORDER BY id DESC
            LIMIT 100
            """
        ).fetchall()

    return {
        "status": "success",
        "items": [dict(row) for row in rows],
    }