"""View all data stored in AWS RDS database"""
from config.database import SessionLocal
from models.patient import Patient
from models.appointment import Appointment
from models.bed import Bed
from datetime import datetime

def view_all_data():
    db = SessionLocal()
    
    print("\n" + "="*80)
    print("🏥 HOSPITAL DATABASE - ALL STORED DATA")
    print("="*80)
    
    # Patients
    patients = db.query(Patient).all()
    print(f"\n📋 PATIENTS ({len(patients)} total):")
    print("-" * 80)
    for p in patients:
        print(f"ID: {p.id}")
        print(f"Name: {p.first_name} {p.last_name}")
        print(f"DOB: {p.date_of_birth} | Gender: {p.gender} | Blood: {p.blood_group or 'N/A'}")
        print(f"Contact: {p.contact_number or 'N/A'} | Email: {p.email or 'N/A'}")
        print(f"Assigned Bed: {p.assigned_bed_id or 'None'}")
        if p.allergies:
            print(f"Allergies: {p.allergies}")
        if p.medical_history:
            print(f"Medical History: {p.medical_history}")
        print("-" * 80)
    
    # Appointments
    appointments = db.query(Appointment).all()
    print(f"\n📅 APPOINTMENTS ({len(appointments)} total):")
    print("-" * 80)
    for a in appointments:
        patient = db.query(Patient).filter(Patient.id == a.patient_id).first()
        patient_name = f"{patient.first_name} {patient.last_name}" if patient else "Unknown"
        print(f"ID: {a.id}")
        print(f"Patient: {patient_name} ({a.patient_id})")
        print(f"Doctor ID: {a.doctor_id}")
        print(f"Scheduled: {a.scheduled_at}")
        print(f"Status: {a.status}")
        print(f"Reason: {a.reason or 'N/A'}")
        print(f"Notes: {a.notes or 'N/A'}")
        print("-" * 80)
    
    # Beds
    beds = db.query(Bed).all()
    occupied_beds = [b for b in beds if b.status == "Occupied"]
    available_beds = [b for b in beds if b.status == "Available"]
    
    print(f"\n🛏️  BEDS ({len(beds)} total):")
    print(f"Available: {len(available_beds)} | Occupied: {len(occupied_beds)}")
    print("-" * 80)
    
    # Show occupied beds
    if occupied_beds:
        print("\n🔴 OCCUPIED BEDS:")
        for b in occupied_beds:
            patient = db.query(Patient).filter(Patient.id == b.patient_id).first()
            patient_name = f"{patient.first_name} {patient.last_name}" if patient else "Unknown"
            days = (datetime.now() - b.assigned_at).days if b.assigned_at else 0
            print(f"  {b.bed_number} ({b.ward}) - {patient_name} - {days} days")
    
    # Show available beds by ward
    print("\n🟢 AVAILABLE BEDS BY WARD:")
    wards = {}
    for b in available_beds:
        if b.ward not in wards:
            wards[b.ward] = []
        wards[b.ward].append(b.bed_number)
    
    for ward, bed_nums in sorted(wards.items()):
        print(f"  {ward}: {len(bed_nums)} beds - {', '.join(sorted(bed_nums)[:5])}{'...' if len(bed_nums) > 5 else ''}")
    
    print("\n" + "="*80)
    print("✅ Data retrieved from AWS RDS: database-1.c76y6oko4541.ap-south-1.rds.amazonaws.com")
    print("="*80 + "\n")
    
    db.close()

if __name__ == "__main__":
    view_all_data()
