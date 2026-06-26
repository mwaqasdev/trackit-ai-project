import sqlite3

try:
    conn_old = sqlite3.connect(r'c:\CodeLab\dev-projects\ai-project\backend\instance\app_v2.db')
    c_old = conn_old.cursor()
    c_old.execute("SELECT id, report_type, description, location, image_filename, ai_tags, timestamp FROM item")
    rows = c_old.fetchall()
    conn_old.close()

    conn_new = sqlite3.connect(r'c:\CodeLab\dev-projects\ai-project\backend\instance\app_v3.db')
    c_new = conn_new.cursor()
    
    count = 0
    for r in rows:
        try:
            c_new.execute("""
                INSERT INTO item (id, report_type, description, location, image_filename, ai_tags, status, timestamp)
                VALUES (?, ?, ?, ?, ?, ?, 'active', ?)
            """, r)
            count += 1
        except Exception as e:
            # might fail if ID already exists, ignore
            pass
            
    conn_new.commit()
    conn_new.close()
    print(f"Successfully migrated {count} items.")
except Exception as e:
    print(f"Migration failed: {e}")
