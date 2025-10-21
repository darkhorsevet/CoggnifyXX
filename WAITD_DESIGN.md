# WAITD System Design Document
## Intelligent Appointment Scheduling for Equine Veterinary Clinics

### System Overview
WAITD (Vet Appointment Intelligent Time Distribution) is an AI-driven appointment scheduling system that optimizes exam room utilization and client convenience, similar to how airlines optimize seat inventory.

### Core Principles
1. **Zero Empty Rooms**: Maximize exam room utilization through intelligent slot management
2. **Client-Centric**: Easy, Expedia-style booking experience
3. **Preferred Vet Matching**: Connect clients with their preferred veterinarians
4. **Dynamic Optimization**: Real-time slot availability based on demand and capacity

### System Architecture

#### 1. Clinic Configuration (Default Settings)
- **Exam Rooms**: 4 rooms
- **Veterinarians**: 3 vets (Dr. Smith, Dr. Johnson, Dr. Williams)
- **Operating Hours**: 8:00 AM - 6:00 PM, Monday-Saturday
- **Appointment Durations**:
  - Quick Check: 30 minutes
  - Standard Exam: 45 minutes
  - Extended Exam: 60 minutes
  - Emergency Slot: 90 minutes

#### 2. Smart Slot Algorithm
The WAITD algorithm prioritizes:
1. **Room Utilization**: Fill gaps in schedule to minimize empty rooms
2. **Vet Workload Balance**: Distribute appointments evenly across vets
3. **Client Preference**: Match with preferred vet when possible
4. **Time Efficiency**: Suggest optimal times based on travel patterns

#### 3. Booking Flow (Expedia-Style)
```
Step 1: Select Horse → Step 2: Choose Service → Step 3: Pick Vet Preference →
Step 4: View Smart Slots → Step 5: Confirm Appointment
```

#### 4. Smart Slot Display
- **Best Match** (Green): Preferred vet + optimal time + fills gap
- **Great Option** (Blue): Preferred vet available
- **Alternative** (Yellow): Different vet, same time preference
- **Available** (Gray): Standard availability

#### 5. Optimization Features
- **Predictive Availability**: Shows next 14 days
- **Auto-Suggestions**: "Best times for you" based on:
  - Historical booking patterns
  - Current schedule gaps
  - Vet availability
- **Real-time Updates**: Slots update as others book
- **Waitlist Option**: Join waitlist for fully booked preferred times

#### 6. Integration with Coggnify X
- Seamless login with owner verification
- Horse selection from registered horses
- Appointment history tracking
- Automated reminders via SMS

### Technical Implementation

#### Data Structures
```javascript
// Appointment Slot
{
  id: "slot-123",
  date: "2025-10-25",
  startTime: "09:00",
  endTime: "09:45",
  duration: 45,
  vetId: "vet-1",
  roomId: "room-2",
  status: "available|booked|blocked",
  priority: "best|great|alternative|standard"
}

// Booking
{
  id: "booking-456",
  ownerId: "CR-123456",
  horseId: "H-789012",
  slotId: "slot-123",
  serviceType: "standard",
  notes: "Annual checkup"
}
```

### Future Enhancements
- Mobile app with push notifications
- AI-powered appointment predictions
- Multi-location support
- Emergency appointment prioritization
- Integration with veterinary practice management software
