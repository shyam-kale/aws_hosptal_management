"""Initialize beds in the database - run once"""
from config.database import SessionLocal
from models.bed import Bed

def init_beds():
    db = SessionLocal()
    
    # Check if beds already exist
    existing = db.query(Bed).first()
    if existing:
        print("Beds already initialized")
        return
    
    wards = {
        'ICU': 10,
        'General': 20,
        'Pediatrics': 15,
        'Maternity': 12,
        'Emergency': 8,
        'Orthopedics': 15
    }
    
    beds = []
    for ward, count in wards.items():
        for i in range(1, count + 1):
            bed_id = f"{ward}-{i:02d}"
            bed_number = f"{ward[0]}{i:02d}"
            beds.append(Bed(
                id=bed_id,
                ward=ward,
                bed_number=bed_number,
                status="Available"
            ))
    
    db.bulk_save_objects(beds)
    db.commit()
    print(f"✅ Created {len(beds)} beds across {len(wards)} wards")
    db.close()

if __name__ == "__main__":
    init_beds()
