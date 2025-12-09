#!/usr/bin/env python3
"""
Import scraped data into PostgreSQL database
"""

import json
import psycopg2
import os
import sys
import uuid


DATABASE_URL = os.getenv(
    'DATABASE_URL',
    'postgresql://arc_raiders:dev_password@localhost:5433/arc_raiders_calculator'
)


def load_json(filename):
    """Load JSON file"""
    try:
        with open(filename, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Error: File {filename} not found")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON from {filename}: {e}")
        sys.exit(1)


def import_items(cursor, items_data):
    """Importa items nel database"""
    print(f"Importazione {len(items_data)} items...")

    # Mappa slug -> id per riferimenti successivi
    slug_to_id = {}
    imported = 0
    skipped = 0

    for item in items_data:
        
        try:
            # Genera UUID per l'item
            item_id = str(uuid.uuid4())

            # Converti tags e properties in JSON
            import json as json_lib
            tags_json = json_lib.dumps(item.get('tags', [])) if item.get('tags') else None
            properties_json = json_lib.dumps(item.get('properties', {})) if item.get('properties') else None

        # Inserisci item
            cursor.execute("""
                INSERT INTO items (
                    id, name, description, item_type, selling_price,
                    is_craftable, is_recyclable, icon_url, weight, stack_size,
                    rarity, tags, properties, created_at, updated_at
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            """, (
                item_id,
                item['name'],
                item.get('description'),
                item['item_type'],
                item['selling_price'],
                False,  # Sarà aggiornato dopo aver processato le recipes
                False,  # Sarà aggiornato dopo aver processato i recycle rules
                item.get('icon_url'),
                item.get('weight'),
                item.get('stack_size'),
                item.get('rarity'),
                tags_json,
                properties_json
            ))
            slug_to_id[item['slug']] = item_id
            imported += 1

        except Exception as e:
            print(f"  Warning: Could not import item '{item.get('name', 'Unknown')}': {e}")
            skipped += 1
            continue

    print(f"  Importati: {imported}, Skipped: {skipped}")
    return slug_to_id


def import_recipes(cursor, recipes_data, slug_to_id):
    """Importa recipes nel database"""
    print(f"\nImportazione {len(recipes_data)} recipes...")

    imported = 0
    skipped = 0

    for recipe_data in recipes_data:
        output_slug = recipe_data['output_item_slug']
        output_id = slug_to_id.get(output_slug)

        if not output_id:
            print(f"  Warning: Output item slug '{output_slug}' non trovato")
            skipped += 1
            continue

        try:
            # Genera UUID per la recipe
            recipe_id = str(uuid.uuid4())

            # Inserisci recipe
            cursor.execute("""
                INSERT INTO recipes (id, output_item_id, output_quantity, created_at, updated_at)
                VALUES (%s, %s, %s, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            """, (recipe_id, output_id, recipe_data['output_quantity']))

            # Inserisci ingredienti
            ingredients_added = 0
            for ingredient in recipe_data['ingredients']:
                input_slug = ingredient['item_slug']
                input_id = slug_to_id.get(input_slug)

                if not input_id:
                    print(f"  Warning: Input item slug '{input_slug}' non trovato")
                    continue

                cursor.execute("""
                    INSERT INTO recipe_ingredients (id, recipe_id, input_item_id, quantity_required)
                    VALUES (%s, %s, %s, %s)
                """, (str(uuid.uuid4()), recipe_id, input_id, ingredient['quantity']))
                ingredients_added += 1

            if ingredients_added > 0:
                # Marca output item come craftable
                cursor.execute("""
                    UPDATE items SET is_craftable = true WHERE id = %s
                """, (output_id,))
                imported += 1
            else:
                # Nessun ingrediente valido, rimuovi recipe
                cursor.execute("DELETE FROM recipes WHERE id = %s", (recipe_id,))
                skipped += 1

        except Exception as e:
            print(f"  Warning: Could not import recipe for '{output_slug}': {e}")
            skipped += 1
            continue

    print(f"  Importate: {imported}, Skipped: {skipped}")


def import_recycle_rules(cursor, recycle_data, slug_to_id):
    """Importa recycle rules nel database"""
    print(f"\nImportazione {len(recycle_data)} recycle rules...")

    imported = 0
    skipped = 0

    for rule_data in recycle_data:
        recyclable_slug = rule_data['item_slug']
        recyclable_id = slug_to_id.get(recyclable_slug)

        if not recyclable_id:
            print(f"  Warning: Recyclable item slug '{recyclable_slug}' non trovato")
            skipped += 1
            continue

        try:
            # Genera UUID per la recycle rule
            rule_id = str(uuid.uuid4())

            # Inserisci recycle rule
            cursor.execute("""
                INSERT INTO recycle_rules (id, recyclable_item_id, created_at, updated_at)
                VALUES (%s, %s, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            """, (rule_id, recyclable_id))

            # Inserisci outputs
            outputs_added = 0
            for output in rule_data['outputs']:
                output_slug = output['item_slug']
                output_id = slug_to_id.get(output_slug)

                if not output_id:
                    print(f"  Warning: Output item slug '{output_slug}' non trovato")
                    continue

                cursor.execute("""
                    INSERT INTO recycle_outputs (id, recycle_rule_id, output_item_id, quantity)
                    VALUES (%s, %s, %s, %s)
                """, (str(uuid.uuid4()), rule_id, output_id, output['quantity']))
                outputs_added += 1

            if outputs_added > 0:
                # Marca item come recyclable
                cursor.execute("""
                    UPDATE items SET is_recyclable = true WHERE id = %s
                """, (recyclable_id,))
                imported += 1
            else:
                # Nessun output valido, rimuovi rule
                cursor.execute("DELETE FROM recycle_rules WHERE id = %s", (rule_id,))
                skipped += 1

        except Exception as e:
            print(f"  Warning: Could not import recycle rule for '{recyclable_slug}': {e}")
            skipped += 1
            continue

    print(f"  Importate: {imported}, Skipped: {skipped}")


def main():
    print("="*60)
    print("Arc Raiders Data Importer")
    print("="*60)

    # Carica JSON
    print("\nCaricamento JSON files...")
    items_data = load_json('scraper/data/items.json')
    recipes_data = load_json('scraper/data/recipes.json')
    recycle_data = load_json('scraper/data/recycle_rules.json')

    print(f"  Items: {len(items_data)}")
    print(f"  Recipes: {len(recipes_data)}")
    print(f"  Recycle Rules: {len(recycle_data)}")

    # Connetti al database
    print(f"\nConnessione al database...")
    print(f"  URL: {DATABASE_URL.split('@')[1] if '@' in DATABASE_URL else DATABASE_URL}")

    try:
        conn = psycopg2.connect(DATABASE_URL)
        cursor = conn.cursor()
        print("  Connesso!")
    except Exception as e:
        print(f"  Errore connessione: {e}")
        sys.exit(1)

    try:
        # Pulisci tabelle esistenti
        print("\nPulizia database...")
        cursor.execute("""
            TRUNCATE items, recipes, recipe_ingredients, recycle_rules, recycle_outputs
            RESTART IDENTITY CASCADE
        """)
        print("  Database pulito")

        # Importa dati
        print("\n" + "="*60)
        slug_to_id = import_items(cursor, items_data)
        import_recipes(cursor, recipes_data, slug_to_id)
        import_recycle_rules(cursor, recycle_data, slug_to_id)

        # Verifica
        print("\n" + "="*60)
        print("Verifica importazione...")
        cursor.execute("SELECT COUNT(*) FROM items")
        items_count = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM recipes")
        recipes_count = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM recycle_rules")
        recycle_count = cursor.fetchone()[0]

        print(f"  Items nel database: {items_count}")
        print(f"  Recipes nel database: {recipes_count}")
        print(f"  Recycle rules nel database: {recycle_count}")

        conn.commit()
        print("\n" + "="*60)
        print("Importazione completata con successo!")
        print("="*60)

    except Exception as e:
        conn.rollback()
        print(f"\nERRORE durante l'importazione: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    finally:
        cursor.close()
        conn.close()


if __name__ == '__main__':
    main()
