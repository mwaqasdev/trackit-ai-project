from main import app, db, Item

with app.app_context():
    items = Item.query.all()
    updated_count = 0
    for item in items:
        if item.location and len(item.location) > 0:
            loc = item.location.strip()
            if loc in item.description:
                # Replace the location surrounded by spaces with " - "
                loc_str = f" {loc} "
                if loc_str in item.description:
                    item.description = item.description.replace(loc_str, " - ")
                    updated_count += 1
                # Handle case where location is at the end
                elif item.description.endswith(f" {loc}"):
                    item.description = item.description[:-len(f" {loc}")]
                    updated_count += 1
                # Handle case where location is at the beginning
                elif item.description.startswith(f"{loc} "):
                    item.description = item.description[len(f"{loc} "):]
                    updated_count += 1
                    
                # Clean up any trailing dashes
                if item.description.endswith(" - "):
                    item.description = item.description[:-3]
                
    db.session.commit()
    print(f"Cleaned up {updated_count} items in the database!")
