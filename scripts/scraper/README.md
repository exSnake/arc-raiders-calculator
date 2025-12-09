# Arc Raiders Metaforge Scraper

Script Python per fare scraping dei dati di Arc Raiders da [metaforge.app](https://metaforge.app/arc-raiders/database/items).

## Setup

1. Crea virtual environment:
```bash
cd scripts/scraper
python3 -m venv venv
source venv/bin/activate
```

2. Installa dipendenze:
```bash
pip install -r requirements.txt
```

## Utilizzo

### Test Mode (solo 2 pagine)
```bash
python metaforge_scraper.py --test
```

### Full Scraping (tutte le 13 pagine)
```bash
python metaforge_scraper.py
```

Questo creerà 3 file JSON in `data/`:
- `items.json` - Tutti gli items con metadati
- `recipes.json` - Ricette di crafting
- `recycle_rules.json` - Regole di riciclo

## Importare nel Database

Dopo aver eseguito lo scraper:

```bash
cd ..  # Torna in scripts/
python import_data.py
```

Questo:
1. Pulisce il database esistente
2. Importa tutti gli items
3. Importa tutte le recipes
4. Importa tutte le recycle rules
5. Marca gli items come craftable/recyclable automaticamente

## Note

- Lo scraper ha rate limiting (1s tra pagine, 0.5s tra items)
- Tempo stimato: 15-20 minuti per ~200 items
- I dati vengono estratti dal HTML, quindi potrebbero richiedere aggiustamenti se il sito cambia
