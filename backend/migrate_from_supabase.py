import os
import httpx
import asyncio
import json
import uuid
from urllib.parse import urlparse
from dotenv import load_dotenv
import httpx
import asyncio
import json
from dotenv import load_dotenv
import psycopg
from psycopg.rows import dict_row

# Load .env variables (specifically SUPABASE_URL and SUPABASE_ANON_KEY)
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

# Inside the docker network, the DB is at postgres:5432
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://classdb:classdb@postgres:5432/classdb")

HEADERS = {
    "apikey": SUPABASE_ANON_KEY,
    "Authorization": f"Bearer {SUPABASE_ANON_KEY}",
    "Range-Unit": "items"
}

# The migration order is important to respect foreign key constraints
TABLES_TO_MIGRATE = [
    "universities",
    "departments",
    "courses",
    "professors",
    "academic_terms",
    "course_offerings",
    "users",
    "materials"
]

async def migrate_data():
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        print("Error: SUPABASE_URL or SUPABASE_ANON_KEY not found in .env")
        return

    print(f"Starting data migration from Supabase ({SUPABASE_URL})...")
    print(f"Target local database: {DATABASE_URL}")

    async with httpx.AsyncClient() as client:
        try:
            # Connect to local PostgreSQL
            print("Connecting to local target database...")
            conn = await psycopg.AsyncConnection.connect(DATABASE_URL, autocommit=True)
        except Exception as e:
            print(f"Failed to connect to local Postgres: {e}")
            print("Please make sure you are running this script from INSIDE the backend container:")
            print("Run: docker-compose exec backend python migrate_from_supabase.py")
            return
            
        async with conn.cursor(row_factory=dict_row) as cur:
            for table in TABLES_TO_MIGRATE:
                print(f"--- Migrating table: {table} ---")
                
                # We request up to 1000 rows (for the MVP data size, this is more than enough)
                headers = HEADERS.copy()
                headers["Range"] = "0-999"

                print(f"Fetching rows for {table}...")
                
                # Fetch records using the permissive anon role permissions via REST
                response = await client.get(f"{SUPABASE_URL}/rest/v1/{table}?select=*", headers=headers)
                
                if response.status_code != 200:
                    print(f"Error fetching {table}: ({response.status_code}) {response.text}")
                    continue
                    
                rows = response.json()
                print(f"Fetched {len(rows)} records from {table}.")
                
                if not rows:
                    continue
                    
                # Dynamically build INSERT conflict clause using 'id' as the PK for all tables in our schema
                columns = list(rows[0].keys())
                col_names = ", ".join(columns)
                placeholders = ", ".join([f"%({col})s" for col in columns])
                
                query = f"""
                    INSERT INTO {table} ({col_names}) 
                    VALUES ({placeholders}) 
                    ON CONFLICT (id) DO NOTHING
                """
                
                success_count = 0
                for row in rows:
                    if table == "materials" and "file_url" in row and row["file_url"]:
                        original_url = row["file_url"]
                        
                        # Only try to download if it looks like a Supabase storage URL
                        if "supabase.co/storage/v1/object/public/" in original_url:
                            try:
                                # Extract just the filename part, e.g. "uuid_filename.pdf"
                                # Note: the URL usually looks like .../public/materials_bucket/filename.pdf
                                parts = original_url.split("/")
                                raw_filename = parts[-1]
                                
                                # Make a safe, unique filename
                                new_filename = f"{uuid.uuid4().hex}_{raw_filename}"
                                upload_dir = os.getenv("UPLOAD_DIR", "/data/uploads")
                                os.makedirs(upload_dir, exist_ok=True)
                                
                                local_path = os.path.join(upload_dir, new_filename)
                                
                                print(f"  Downloading file: {original_url} -> {local_path}")
                                
                                # Download the file
                                file_resp = await client.get(original_url)
                                if file_resp.status_code == 200:
                                    with open(local_path, "wb") as f:
                                        f.write(file_resp.content)
                                        
                                    # Update the URL to the new local Nginx endpoint
                                    prefix = os.getenv("UPLOAD_URL_PREFIX", "https://classdb.net/uploads")
                                    row["file_url"] = f"{prefix}/{new_filename}"
                                    print(f"  Saved file and updated URL to: {row['file_url']}")
                                else:
                                    print(f"  Failed to download file: {original_url} (HTTP {file_resp.status_code})")
                            except Exception as e:
                                print(f"  Error handling file download for {original_url}: {e}")

                    # Convert JSON dict to string if there is a 'metadata' column (in materials)
                    if 'metadata' in row and isinstance(row['metadata'], dict):
                        row['metadata'] = json.dumps(row['metadata'])
                        
                    try:
                        await cur.execute(query, row)
                        success_count += 1
                    except Exception as e:
                        print(f"Error inserting row with id {row.get('id')} into {table}: {e}")
                        
                print(f"Successfully migrated {success_count} records to {table}.")
                
        await conn.close()
        print("Migration process completed successfully!")

if __name__ == "__main__":
    asyncio.run(migrate_data())
