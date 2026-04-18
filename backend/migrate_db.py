import sqlite3
import os

DB_PATH = "vascuscan.db"

def migrate():
    if not os.path.exists(DB_PATH):
        print("Database not found. It will be created on next startup.")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # List of new columns to add if they don't exist
    columns = [
        ("clinical_stage", "TEXT"),
        ("heatmap_data", "TEXT"),
        ("is_verified", "BOOLEAN DEFAULT 0"),
        ("doctor_notes", "TEXT"),
        ("stroke_risk_prob", "FLOAT")
    ]

    for col_name, col_type in columns:
        try:
            print(f"Adding column {col_name}...")
            cursor.execute(f"ALTER TABLE scan_records ADD COLUMN {col_name} {col_type}")
            print(f"Success: Added {col_name}")
        except sqlite3.OperationalError as e:
            if "duplicate column name" in str(e):
                print(f"Column {col_name} already exists. Skipping.")
            else:
                print(f"Error adding {col_name}: {e}")

    conn.commit()
    conn.close()
    print("Migration complete.")

if __name__ == "__main__":
    migrate()
