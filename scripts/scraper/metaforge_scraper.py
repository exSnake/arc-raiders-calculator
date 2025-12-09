#!/usr/bin/env python3
"""
Arc Raiders Metaforge Scraper
Estrae dati sugli items da metaforge.app e scarica le immagini localmente
"""

import requests
from bs4 import BeautifulSoup
import json
import time
from typing import List, Dict, Optional
from dataclasses import dataclass, asdict
from pathlib import Path
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
import threading


@dataclass
class ItemData:
    slug: str
    name: str
    description: Optional[str]
    tags: List[str]
    rarity: str
    item_type: str
    selling_price: float
    weight: float
    stack_size: Optional[int]
    icon_url: str
    properties: Dict[str, str]


@dataclass
class RecycleRule:
    item_slug: str
    outputs: List[Dict[str, any]]


@dataclass
class Recipe:
    output_item_slug: str
    output_quantity: int
    ingredients: List[Dict[str, any]]


class MetaforgeScraper:
    BASE_URL = "https://metaforge.app"
    ITEMS_LIST_URL = f"{BASE_URL}/arc-raiders/database/items/page"

    def __init__(self, download_images=False, use_cache=True, max_workers=10):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        })
        self.items = []
        self.recipes = []
        self.recycle_rules = []
        self.slug_to_name_map = {}
        self.download_images = download_images
        self.use_cache = use_cache
        self.max_workers = max_workers

        # Thread lock per operazioni thread-safe
        self.lock = threading.Lock()

        # Cache directory per le pagine HTML
        self.cache_dir = Path('cache/pages')
        self.cache_dir.mkdir(parents=True, exist_ok=True)

        if download_images:
            # Salva le immagini direttamente nella cartella public del frontend
            self.images_dir = Path('../../packages/frontend/public/images')
            self.images_dir.mkdir(parents=True, exist_ok=True)
            # Mantieni anche data/images per backup
            self.data_images_dir = Path('data/images')
            self.data_images_dir.mkdir(parents=True, exist_ok=True)

    def _get_cached_html(self, cache_key: str) -> Optional[str]:
        """Recupera HTML dalla cache se esiste"""
        if not self.use_cache:
            return None

        cache_file = self.cache_dir / f"{cache_key}.html"
        if cache_file.exists():
            print(f"    [CACHE] Loading from cache: {cache_key}")
            with open(cache_file, 'r', encoding='utf-8') as f:
                return f.read()
        return None

    def _save_to_cache(self, cache_key: str, html_content: str):
        """Salva HTML nella cache"""
        cache_file = self.cache_dir / f"{cache_key}.html"
        with open(cache_file, 'w', encoding='utf-8', errors='ignore') as f:
            f.write(html_content)

    def scrape_items_list(self, page: int) -> List[str]:
        """Estrae gli slug degli item dalla pagina lista"""
        url = f"{self.ITEMS_LIST_URL}/{page}"
        cache_key = f"list_page_{page}"

        # Prova a caricare dalla cache
        cached_html = self._get_cached_html(cache_key)
        if cached_html:
            html_content = cached_html
        else:
            print(f"  Fetching: {url}")
            try:
                response = self.session.get(url, timeout=10)
                response.raise_for_status()
                html_content = response.text
                # Salva nella cache
                self._save_to_cache(cache_key, html_content)
            except Exception as e:
                print(f"  Error fetching page {page}: {e}")
                return []

        soup = BeautifulSoup(html_content, 'html.parser')

        # Trova tutti i link agli item
        item_links = soup.select('a[href*="/arc-raiders/database/item/"]')
        slugs = []
        for link in item_links:
            href = link.get('href')
            if href:
                slug = href.split('/')[-1]
                if slug and slug not in slugs:
                    slugs.append(slug)

        print(f"  Found {len(slugs)} items")
        return slugs

    def _scrape_item_safe(self, slug: str) -> Optional[ItemData]:
        """Wrapper thread-safe per scrape_item_detail"""
        try:
            return self.scrape_item_detail(slug)
        except Exception as e:
            print(f"    Error processing {slug}: {e}")
            return None

    def scrape_item_detail(self, slug: str) -> Optional[ItemData]:
        """Estrae tutti i dati di un singolo item"""
        url = f"{self.BASE_URL}/arc-raiders/database/item/{slug}"
        cache_key = f"item_{slug}"

        # Prova a caricare dalla cache
        cached_html = self._get_cached_html(cache_key)
        if cached_html:
            html_content = cached_html
        else:
            try:
                response = self.session.get(url, timeout=10)
                response.raise_for_status()
                html_content = response.text
                # Salva nella cache
                self._save_to_cache(cache_key, html_content)
            except Exception as e:
                print(f"    Error: {e}")
                return None

        soup = BeautifulSoup(html_content, 'html.parser')

        # Trova il card principale
        card = soup.select_one('div.border-base.font-barlow')
        if not card:
            print(f"    No card found for {slug}")
            return None

        # Estrai dati
        name = self._extract_name(card)
        description = self._extract_description(card)
        tags = self._extract_tags(card)
        rarity = self._extract_rarity(tags)
        item_type = self._infer_item_type(tags)
        selling_price = self._extract_selling_price(card)
        weight = self._extract_weight(card)
        stack_size = self._extract_property(card, 'Stack Size')
        icon_url_original = self._extract_icon_url(card)
        properties = self._extract_all_properties(card)

        # Scarica l'immagine solo se richiesto
        if self.download_images:
            icon_url = self._download_image(icon_url_original, slug)
        else:
            icon_url = icon_url_original

        item = ItemData(
            slug=slug,
            name=name,
            description=description,
            tags=tags,
            rarity=rarity,
            item_type=item_type,
            selling_price=selling_price,
            weight=weight,
            stack_size=stack_size,
            icon_url=icon_url,
            properties=properties
        )

        with self.lock:
            self.slug_to_name_map[slug] = name

        # Estrai recipe (se esiste)
        self._extract_recipe(soup, slug)

        # Estrai recycle rule (se esiste)
        self._extract_recycle_rule(soup, slug)

        return item

    def _extract_name(self, card) -> str:
        h1 = card.select_one('h1.text-2xl')
        return h1.text.strip() if h1 else "Unknown"

    def _extract_description(self, card) -> Optional[str]:
        desc_div = card.select_one('div.my-2.text-lg')
        return desc_div.text.strip() if desc_div else None

    def _extract_tags(self, card) -> List[str]:
        tags_container = card.select_one('div.mb-2.flex.gap-1')
        if not tags_container:
            return []
        tag_divs = tags_container.select('div.px-2.text-sm')
        return [tag.text.strip() for tag in tag_divs]

    def _extract_rarity(self, tags: List[str]) -> str:
        rarity_map = {
            'Common': 'common',
            'Uncommon': 'uncommon',
            'Rare': 'rare',
            'Epic': 'epic',
            'Legendary': 'legendary'
        }
        for tag in tags:
            if tag in rarity_map:
                return rarity_map[tag]
        return 'common'

    def _infer_item_type(self, tags: List[str]) -> str:
        """Inferisci il tipo di item dai tag"""
        if 'Basic Material' in tags:
            return 'base_material'
        if any(t in tags for t in ['Quick Use', 'Consumable']):
            return 'crafted'  # Consumabili sono crafted
        if any(t in tags for t in ['Weapon', 'Armor', 'Equipment']):
            return 'crafted'
        return 'crafted'

    def _extract_selling_price(self, card) -> float:
        # Footer con Raider Coins
        footer = card.select_one('div.absolute.bottom-0')
        if footer:
            # Cerca span con numero
            all_divs = footer.find_all('div', recursive=True)
            for div in all_divs:
                text = div.get_text(strip=True)
                # Cerca numero che assomiglia a un prezzo
                if text and text.replace(',', '').replace('.', '').isdigit():
                    try:
                        return float(text.replace(',', ''))
                    except:
                        continue
        return 0.0

    def _extract_weight(self, card) -> float:
        footer = card.select_one('div.absolute.bottom-0')
        if footer:
            # Cerca KG
            all_text = footer.get_text()
            if 'KG' in all_text:
                import re
                match = re.search(r'(\d+\.?\d*)\s*KG', all_text)
                if match:
                    return float(match.group(1))
        return 0.0

    def _extract_property(self, card, property_name: str) -> Optional[int]:
        """Estrai proprietà specifica (es: Stack Size, Use Time)"""
        prop_divs = card.select('div.mx-4.flex.justify-between.border-b')
        for div in prop_divs:
            label = div.select_one('div:first-child')
            value = div.select_one('div:last-child')
            if label and value and property_name in label.text:
                val_text = value.text.strip()
                # Rimuovi unità (s, %, ecc)
                import re
                numbers = re.findall(r'\d+', val_text)
                if numbers:
                    return int(numbers[0])
        return None

    def _extract_all_properties(self, card) -> Dict[str, str]:
        """Estrai tutte le proprietà (Use Time, Duration, etc.)"""
        properties = {}
        prop_divs = card.select('div.mx-4.flex.justify-between.border-b')
        for div in prop_divs:
            children = list(div.children)
            if len(children) >= 2:
                label_elem = children[0]
                value_elem = children[-1]
                if hasattr(label_elem, 'text') and hasattr(value_elem, 'text'):
                    label = label_elem.get_text(strip=True)
                    value = value_elem.get_text(strip=True)
                    if label and value:
                        properties[label] = value
        return properties

    def _extract_icon_url(self, card) -> str:
        img = card.select_one('img[alt]')
        if img:
            src = img.get('src', '')
            if src:
                return src if src.startswith('http') else f"{self.BASE_URL}{src}"
        return ''

    def _download_image(self, url: str, slug: str) -> str:
        """Scarica un'immagine e ritorna il path locale relativo"""
        if not url:
            return ''

        try:
            # Estrai estensione dall'URL
            ext = '.png'  # default
            if '.' in url.split('/')[-1]:
                parts = url.split('/')[-1].split('.')
                if len(parts) > 1:
                    ext = f'.{parts[-1].split("?")[0]}'  # rimuovi query params

            # Nome file basato sullo slug
            filename = f"{slug}{ext}"
            filepath = self.images_dir / filename
            backup_filepath = self.data_images_dir / filename

            # Scarica solo se non esiste già
            if not filepath.exists():
                response = self.session.get(url, timeout=10)
                response.raise_for_status()

                image_data = response.content

                # Salva in frontend/public/images
                with open(filepath, 'wb') as f:
                    f.write(image_data)

                # Salva anche backup in data/images
                with open(backup_filepath, 'wb') as f:
                    f.write(image_data)

                print(f"        Downloaded image: {filename}")
            else:
                print(f"        Image already exists: {filename}")

            # Ritorna path relativo (per il database)
            return f"/images/{filename}"

        except Exception as e:
            print(f"        Error downloading image: {e}")
            return url  # fallback all'URL originale

    def _extract_recipe(self, soup, item_slug: str):
        """Estrai recipe dal box 'Needed to Craft'"""
        # Cerca tutte le tabelle
        tables = soup.find_all('table')

        for table in tables:
            # Cerca header "Needed to Craft"
            parent = table.find_parent()
            if parent:
                header = parent.find(string=lambda text: text and 'Needed to Craft' in text)
                if not header:
                    continue

                ingredients = []
                rows = table.select('tbody tr')
                for row in rows:
                    cells = row.select('td')
                    if len(cells) >= 3:
                        try:
                            quantity = int(cells[0].get_text(strip=True))
                            item_link = cells[2].select_one('a')
                            if item_link:
                                href = item_link.get('href', '')
                                ingredient_slug = href.split('/')[-1]
                                ingredient_name = item_link.get_text(strip=True)

                                ingredients.append({
                                    'item_slug': ingredient_slug,
                                    'item_name': ingredient_name,
                                    'quantity': quantity
                                })
                        except Exception as e:
                            print(f"      Warning extracting recipe ingredient: {e}")
                            continue

                if ingredients:
                    recipe = Recipe(
                        output_item_slug=item_slug,
                        output_quantity=1,
                        ingredients=ingredients
                    )
                    with self.lock:
                        self.recipes.append(asdict(recipe))
                    print(f"      Found recipe with {len(ingredients)} ingredients")
                break

    def _extract_recycle_rule(self, soup, item_slug: str):
        """Estrai recycle outputs dal box 'Recycle Value'"""
        # Cerca header "Recycle Value"
        headers = soup.find_all(['h3', 'h4'])
        recycle_section = None

        for header in headers:
            if 'Recycle Value' in header.get_text():
                recycle_section = header.find_parent()
                break

        if not recycle_section:
            return

        # Cerca breakdown
        outputs = []
        links = recycle_section.select('a[href*="/arc-raiders/database/item/"]')

        for link in links:
            href = link.get('href', '')
            output_slug = href.split('/')[-1]

            # Estrai solo lo span con il nome dell'item, non i prezzi
            # Il layout è: <a><span>Item Name × N</span><div>prezzi</div></a>
            item_span = link.find('span')
            if not item_span:
                continue

            text = item_span.get_text(strip=True)

            # Cerca pattern "Item Name × N" o "Item Name x N"
            # Supporta vari simboli di moltiplicazione: ×, x, X, e encoding errati
            import re
            # Usa pattern che matcha qualsiasi carattere non-alfanumerico tra nome e numero
            match = re.search(r'(.+?)\s*[×xX\u00d7\W]\s*(\d+)', text)
            if match:
                output_name = match.group(1).strip()
                quantity = int(match.group(2))

                outputs.append({
                    'item_slug': output_slug,
                    'item_name': output_name,
                    'quantity': quantity
                })

        if outputs:
            rule = RecycleRule(
                item_slug=item_slug,
                outputs=outputs
            )
            with self.lock:
                self.recycle_rules.append(asdict(rule))
            print(f"      Found recycle rule with {len(outputs)} outputs")

    def run(self, test_mode=False):
        """Esegui lo scraping completo"""
        print("Inizio scraping da metaforge.app...")

        # Fase 1: Raccogli tutti gli slug
        all_slugs = []
        max_page = 2 if test_mode else 14  # Test mode: solo 2 pagine

        for page in range(1, max_page):
            print(f"\nScraping page {page}/{max_page-1}...")
            slugs = self.scrape_items_list(page)
            all_slugs.extend(slugs)
            time.sleep(1)  # Rate limiting

        # Rimuovi duplicati
        all_slugs = list(dict.fromkeys(all_slugs))
        print(f"\nTrovati {len(all_slugs)} items unici")

        # Fase 2: Scraping dettagli per ogni item (parallelo)
        print(f"\nScraping dettagli items con {self.max_workers} workers paralleli...")

        completed = 0
        with ThreadPoolExecutor(max_workers=self.max_workers) as executor:
            # Sottometti tutti i task
            future_to_slug = {
                executor.submit(self._scrape_item_safe, slug): slug
                for slug in all_slugs
            }

            # Processa i risultati man mano che arrivano
            for future in as_completed(future_to_slug):
                slug = future_to_slug[future]
                completed += 1

                try:
                    item_data = future.result()
                    if item_data:
                        with self.lock:
                            self.items.append(asdict(item_data))

                    # Progress ogni 10 items
                    if completed % 10 == 0 or completed == len(all_slugs):
                        print(f"  Progress: {completed}/{len(all_slugs)} items")

                except Exception as e:
                    print(f"  Error scraping {slug}: {e}")

        # Fase 3: Salva JSON
        self._save_json()

        print(f"\n{'='*60}")
        print(f"Completato!")
        print(f"  Items: {len(self.items)}")
        print(f"  Recipes: {len(self.recipes)}")
        print(f"  Recycle Rules: {len(self.recycle_rules)}")
        print(f"{'='*60}")

    def _save_json(self):
        os.makedirs('data', exist_ok=True)

        with open('data/items.json', 'w', encoding='utf-8') as f:
            json.dump(self.items, f, indent=2, ensure_ascii=False)

        with open('data/recipes.json', 'w', encoding='utf-8') as f:
            json.dump(self.recipes, f, indent=2, ensure_ascii=False)

        with open('data/recycle_rules.json', 'w', encoding='utf-8') as f:
            json.dump(self.recycle_rules, f, indent=2, ensure_ascii=False)


if __name__ == '__main__':
    import sys

    test_mode = '--test' in sys.argv or '-t' in sys.argv
    download_images = '--download-images' in sys.argv or '-i' in sys.argv
    no_cache = '--no-cache' in sys.argv
    use_cache = not no_cache  # Default: usa cache

    # Numero di workers paralleli (default: 10)
    max_workers = 10
    for arg in sys.argv:
        if arg.startswith('--workers='):
            try:
                max_workers = int(arg.split('=')[1])
            except ValueError:
                print(f"Warning: invalid --workers value, using default {max_workers}")

    print("="*60)
    if test_mode:
        print("MODALITÀ TEST: scarica solo le prime 2 pagine")

    if download_images:
        print("DOWNLOAD IMMAGINI: attivato (operazione lenta)")
    else:
        print("DOWNLOAD IMMAGINI: disattivato (usa --download-images o -i)")

    if use_cache:
        print("CACHE HTML: attiva (usa --no-cache per disattivarla)")
    else:
        print("CACHE HTML: disattivata (scarica sempre da web)")

    print(f"WORKERS PARALLELI: {max_workers} (usa --workers=N per cambiare)")
    print("="*60)
    print()

    scraper = MetaforgeScraper(
        download_images=download_images,
        use_cache=use_cache,
        max_workers=max_workers
    )
    scraper.run(test_mode=test_mode)
