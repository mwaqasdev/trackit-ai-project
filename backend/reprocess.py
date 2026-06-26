import sqlite3
import os
from transformers import CLIPProcessor, CLIPModel
from PIL import Image

db_path = r'c:\CodeLab\dev-projects\ai-project\backend\instance\app_v3.db'
uploads_dir = r'c:\CodeLab\dev-projects\ai-project\backend\uploads'

print("Loading CLIP Model for re-processing...")
processor = CLIPProcessor.from_pretrained('openai/clip-vit-base-patch32')
model = CLIPModel.from_pretrained('openai/clip-vit-base-patch32')

CANDIDATE_LABELS = [
    "water bottle", "wallet", "keys", "phone", "backpack", "mug", 
    "laptop", "glasses", "headphones", "clothing", "umbrella", 
    "book", "id card", "watch", "jewelry", "bag", "purse", 
    "charger", "cable", "tablet", "ring", "earrings", "necklace", "bottle", "cup"
]

conn = sqlite3.connect(db_path)
c = conn.cursor()
c.execute("SELECT id, image_filename FROM item WHERE image_filename IS NOT NULL")
items = c.fetchall()

count = 0
for item_id, filename in items:
    image_path = os.path.join(uploads_dir, filename)
    if os.path.exists(image_path):
        try:
            img = Image.open(image_path).convert('RGB')
            inputs = processor(text=CANDIDATE_LABELS, images=img, return_tensors="pt", padding=True)
            outputs = model(**inputs)
            probs = outputs.logits_per_image.softmax(dim=1)
            top_probs, top_indices = probs.topk(3, dim=-1)
            tags = [CANDIDATE_LABELS[i] for i in top_indices[0].tolist()]
            new_tags = ", ".join(tags)
            
            c.execute("UPDATE item SET ai_tags = ? WHERE id = ?", (new_tags, item_id))
            print(f"Updated item {item_id} ({filename}) to: {new_tags}")
            count += 1
        except Exception as e:
            print(f"Failed to process {filename}: {e}")

conn.commit()
conn.close()
print(f"Done re-processing {count} items.")
