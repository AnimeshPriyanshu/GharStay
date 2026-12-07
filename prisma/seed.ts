import {
  PrismaClient,
  UserRole,
  PropertyType,
  PropertyStatus,
  VerificationStatus,
  BookingStatus,
  EmergencyReason,
  EmergencyStatus,
  LocalPartnerStatus,
  StayPurpose,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding GharStay demo data...');

  await prisma.emergencyRequest.deleteMany();
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.propertyAmenity.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.localPartner.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  const [host1, host2, guest1, guest2, partner1, admin] = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Rajesh Sharma',
        email: 'host@gharstay.in',
        phone: '+919812300001',
        passwordHash,
        role: UserRole.HOST,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Sunita Hooda',
        email: 'priya@gharstay.in',
        phone: '+919812300002',
        passwordHash,
        role: UserRole.HOST,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Anjali Gupta',
        email: 'guest@gharstay.in',
        phone: '+919812300010',
        passwordHash,
        role: UserRole.GUEST,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Vikram Mehta',
        email: 'vikram@gharstay.in',
        phone: '+919812300011',
        passwordHash,
        role: UserRole.GUEST,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Suresh Auto Partner',
        email: 'partner@gharstay.in',
        phone: '+919812300020',
        passwordHash,
        role: UserRole.LOCAL_PARTNER,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@gharstay.in',
        phone: '+919812300099',
        passwordHash,
        role: UserRole.ADMIN,
      },
    }),
  ]);

  await prisma.localPartner.create({
    data: {
      userId: partner1.id,
      area: 'Rohtak',
      status: LocalPartnerStatus.ACTIVE,
    },
  });

  const amenityNames = [
    'WiFi',
    'Air Conditioning',
    'Heating',
    'Kitchen',
    'Parking',
    'Hot Water',
    'Workspace',
    'Essentials',
    'Fire Extinguisher',
    'First Aid Kit',
    'Lock on Bedroom Door',
    'Private Entrance',
    'Home-Cooked Meals',
  ];

  const amenities = await Promise.all(
    amenityNames.map((name) => prisma.amenity.create({ data: { name } }))
  );
  const amenityByName = Object.fromEntries(amenities.map((a) => [a.name, a.id]));

  const linkAmenities = (names: string[]) => ({
    create: names.map((name) => ({ amenityId: amenityByName[name] })),
  });

  const properties = await Promise.all([
    // 1. Rohtak - PGIMS Hospital (Verified, Meals, ₹850)
    prisma.property.create({
      data: {
        hostId: host1.id,
        title: 'Shanti Niwas Room Near PGIMS Gate 2',
        description:
          'Clean, ground-floor private room 400m from PGIMS Rohtak OPD. Quiet lane for patients and family attendants, with 24/7 hot water and fresh home-cooked vegetarian tiffins.',
        city: 'Rohtak',
        locality: 'PGIMS Road',
        address: 'House 14, Medical Mor, Near PGIMS Gate 2, Rohtak 124001',
        latitude: 28.8856,
        longitude: 76.6095,
        pricePerNight: 850,
        maxGuests: 2,
        mealsAvailable: true,
        trustScore: 94,
        stayPurposes: [StayPurpose.HOSPITAL_VISIT, StayPurpose.EMERGENCY, StayPurpose.FAMILY_VISIT],
        propertyType: PropertyType.PRIVATE_ROOM,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=75' },
            { url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=75' },
            { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Hot Water',
          'Air Conditioning',
          'First Aid Kit',
          'Lock on Bedroom Door',
          'Private Entrance',
          'Home-Cooked Meals',
        ]),
      },
    }),
    // 2. Rohtak - PGIMS / Medical Mor (Verified, Meals, ₹950)
    prisma.property.create({
      data: {
        hostId: host1.id,
        title: 'Arogya Family Homestay — Medical Mor',
        description:
          'Peaceful 1-room suite with attached bath in a verified family home 5 minutes from PGIMS Trauma Centre. Ground-floor entry and home-cooked khichdi/dal-roti available on request.',
        city: 'Rohtak',
        locality: 'Medical Mor',
        address: '28B Model Town Extension, Near PGIMS, Rohtak 124001',
        latitude: 28.8841,
        longitude: 76.6122,
        pricePerNight: 950,
        maxGuests: 3,
        mealsAvailable: true,
        trustScore: 92,
        stayPurposes: [StayPurpose.HOSPITAL_VISIT, StayPurpose.EMERGENCY, StayPurpose.FAMILY_VISIT],
        propertyType: PropertyType.HOMESTAY,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=75' },
            { url: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Hot Water',
          'Kitchen',
          'First Aid Kit',
          'Fire Extinguisher',
          'Lock on Bedroom Door',
          'Home-Cooked Meals',
        ]),
      },
    }),
    // 3. Rohtak - MDU & Coaching (Verified, ₹700)
    prisma.property.create({
      data: {
        hostId: host1.id,
        title: 'Vidya Study Room Near MDU Gate 1',
        description:
          'Bright, quiet private room walking distance from Maharshi Dayanand University and coaching centres. Study table, backup inverter, and reliable WiFi for exam candidates.',
        city: 'Rohtak',
        locality: 'MDU Campus Road',
        address: '92 Subhash Nagar, Near MDU Gate 1, Rohtak 124001',
        latitude: 28.8768,
        longitude: 76.6215,
        pricePerNight: 700,
        maxGuests: 2,
        mealsAvailable: true,
        trustScore: 90,
        stayPurposes: [StayPurpose.EXAM, StayPurpose.BUSINESS, StayPurpose.TOURISM],
        propertyType: PropertyType.PRIVATE_ROOM,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1630699144867-37acec97df5a?w=800&q=75' },
            { url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Workspace',
          'Hot Water',
          'Essentials',
          'Lock on Bedroom Door',
          'Home-Cooked Meals',
        ]),
      },
    }),
    // 4. Rohtak - Sector 14 (Verified, ₹1,000)
    prisma.property.create({
      data: {
        hostId: host1.id,
        title: 'Sector 14 Verified Guest Suite',
        description:
          'Independent first-floor room in a gated Sector 14 lane. Ideal for hospital visitors, wedding guests, and business travellers seeking hotel-grade cleanliness at a fair fixed price.',
        city: 'Rohtak',
        locality: 'Sector 14',
        address: '412 Sector 14, Rohtak 124001',
        latitude: 28.8825,
        longitude: 76.6289,
        pricePerNight: 1000,
        maxGuests: 3,
        mealsAvailable: false,
        trustScore: 91,
        stayPurposes: [StayPurpose.HOSPITAL_VISIT, StayPurpose.WEDDING, StayPurpose.BUSINESS, StayPurpose.FAMILY_VISIT],
        propertyType: PropertyType.GUEST_HOUSE,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=75' },
            { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Air Conditioning',
          'Parking',
          'Hot Water',
          'Private Entrance',
          'Fire Extinguisher',
          'Lock on Bedroom Door',
        ]),
      },
    }),
    // 5. Rohtak - Bus Stand (Verified, ₹750)
    prisma.property.create({
      data: {
        hostId: host2.id,
        title: 'Safe Transit Room Near Rohtak Bus Stand',
        description:
          '5-minute walk from Rohtak New Bus Stand and easy auto link to PGIMS. Flexible late-night check-in supported by our local partner network.',
        city: 'Rohtak',
        locality: 'Bus Stand Road',
        address: '19 Prem Nagar, Near New Bus Stand, Rohtak 124001',
        latitude: 28.8965,
        longitude: 76.5921,
        pricePerNight: 750,
        maxGuests: 2,
        mealsAvailable: false,
        trustScore: 88,
        stayPurposes: [StayPurpose.EMERGENCY, StayPurpose.HOSPITAL_VISIT, StayPurpose.EXAM, StayPurpose.BUSINESS],
        propertyType: PropertyType.PRIVATE_ROOM,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Hot Water',
          'Essentials',
          'First Aid Kit',
          'Lock on Bedroom Door',
        ]),
      },
    }),
    // 6. Rohtak - Model Town (Verified, Meals, ₹900)
    prisma.property.create({
      data: {
        hostId: host1.id,
        title: 'Hooda Family Courtyard Home — Model Town',
        description:
          'Warm family homestay in Model Town with garden sit-out, RO drinking water, and optional homemade dinner. Short e-rickshaw ride to PGIMS and MDU.',
        city: 'Rohtak',
        locality: 'Model Town',
        address: '77 Model Town, Rohtak 124001',
        latitude: 28.8891,
        longitude: 76.6054,
        pricePerNight: 900,
        maxGuests: 4,
        mealsAvailable: true,
        trustScore: 95,
        stayPurposes: [StayPurpose.WEDDING, StayPurpose.FAMILY_VISIT, StayPurpose.HOSPITAL_VISIT, StayPurpose.TOURISM],
        propertyType: PropertyType.HOMESTAY,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=75' },
            { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Air Conditioning',
          'Parking',
          'Hot Water',
          'First Aid Kit',
          'Home-Cooked Meals',
        ]),
      },
    }),
    // 7. Rohtak - Civil Lines (Verified, ₹800)
    prisma.property.create({
      data: {
        hostId: host2.id,
        title: 'Civil Lines Quiet Attendee Stay',
        description:
          'Simple, spotless room in Civil Lines preferred by hospital attendants and visiting faculty. Separate entrance and 24-hour power backup.',
        city: 'Rohtak',
        locality: 'Civil Lines',
        address: '51 Civil Lines, Near Mini Secretariat, Rohtak 124001',
        latitude: 28.8912,
        longitude: 76.5978,
        pricePerNight: 800,
        maxGuests: 2,
        mealsAvailable: true,
        trustScore: 89,
        stayPurposes: [StayPurpose.HOSPITAL_VISIT, StayPurpose.BUSINESS, StayPurpose.EXAM],
        propertyType: PropertyType.PRIVATE_ROOM,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Hot Water',
          'Workspace',
          'Lock on Bedroom Door',
          'Private Entrance',
          'Home-Cooked Meals',
        ]),
      },
    }),
    // 8. Rohtak - Sector 1 (Pending verification — shows verified vs pending contrast)
    prisma.property.create({
      data: {
        hostId: host2.id,
        title: 'Sector 1 Spare Room Near Coaching Hub',
        description:
          'Newly listed room near Sector 1 coaching institutes. Field cleanliness verification scheduled.',
        city: 'Rohtak',
        locality: 'Sector 1',
        address: '108 Sector 1, Rohtak 124001',
        latitude: 28.8789,
        longitude: 76.6345,
        pricePerNight: 700,
        maxGuests: 2,
        mealsAvailable: false,
        trustScore: 55,
        stayPurposes: [StayPurpose.EXAM, StayPurpose.OTHER],
        propertyType: PropertyType.PRIVATE_ROOM,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.PENDING,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1560448204-603b3fc33d2e?w=800&q=75' },
          ],
        },
        amenities: linkAmenities(['WiFi', 'Essentials']),
      },
    }),
    // 9. Rohtak - Railway Road (Pending verification)
    prisma.property.create({
      data: {
        hostId: host2.id,
        title: 'Railway Road Budget Room',
        description:
          'Short walk from Rohtak Junction railway station. Awaiting final photo and safety inspection.',
        city: 'Rohtak',
        locality: 'Railway Road',
        address: '23 Railway Road, Rohtak 124001',
        latitude: 28.8981,
        longitude: 76.5855,
        pricePerNight: 750,
        maxGuests: 2,
        mealsAvailable: false,
        trustScore: 52,
        stayPurposes: [StayPurpose.EMERGENCY, StayPurpose.BUSINESS],
        propertyType: PropertyType.GUEST_HOUSE,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.PENDING,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&q=75' },
          ],
        },
        amenities: linkAmenities(['Hot Water', 'Parking']),
      },
    }),
    // 10. Sonipat (Pilot neighbor city)
    prisma.property.create({
      data: {
        hostId: host1.id,
        title: 'Peaceful Family Stay — Sonipat',
        description:
          'Calm private room in a verified family home in Model Town, Sonipat. Short drive to O.P. Jindal University and civil hospital.',
        city: 'Sonipat',
        locality: 'Model Town',
        address: '123 Model Town, Sonipat, Haryana 131001',
        latitude: 28.9931,
        longitude: 77.0151,
        pricePerNight: 950,
        maxGuests: 3,
        mealsAvailable: true,
        trustScore: 91,
        stayPurposes: [StayPurpose.EXAM, StayPurpose.FAMILY_VISIT, StayPurpose.HOSPITAL_VISIT],
        propertyType: PropertyType.PRIVATE_ROOM,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=75' },
          ],
        },
        amenities: linkAmenities([
          'WiFi',
          'Air Conditioning',
          'Hot Water',
          'First Aid Kit',
          'Home-Cooked Meals',
        ]),
      },
    }),
    // 11. Panipat (Pilot neighbor city)
    prisma.property.create({
      data: {
        hostId: host2.id,
        title: 'Textile Market Guest Room — Panipat',
        description:
          'Verified, comfortable room near Panipat GT Road for business buyers and wedding visitors.',
        city: 'Panipat',
        locality: 'Model Town',
        address: '45 Model Town, GT Road, Panipat, Haryana 132103',
        latitude: 29.3909,
        longitude: 76.9635,
        pricePerNight: 900,
        maxGuests: 2,
        mealsAvailable: false,
        trustScore: 87,
        stayPurposes: [StayPurpose.BUSINESS, StayPurpose.WEDDING, StayPurpose.TOURISM],
        propertyType: PropertyType.PRIVATE_ROOM,
        status: PropertyStatus.ACTIVE,
        verificationStatus: VerificationStatus.VERIFIED,
        images: {
          create: [
            { url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=75' },
          ],
        },
        amenities: linkAmenities(['WiFi', 'Air Conditioning', 'Hot Water', 'Parking']),
      },
    }),
  ]);

  // Seed historical bookings (past dates so live demo bookings never conflict)
  await Promise.all([
    prisma.booking.create({
      data: {
        propertyId: properties[0].id,
        guestId: guest1.id,
        checkIn: new Date('2026-10-10'),
        checkOut: new Date('2026-10-13'),
        guests: 2,
        stayPurpose: StayPurpose.HOSPITAL_VISIT,
        totalAmount: 2550,
        status: BookingStatus.COMPLETED,
      },
    }),
    prisma.booking.create({
      data: {
        propertyId: properties[2].id,
        guestId: guest2.id,
        checkIn: new Date('2026-11-01'),
        checkOut: new Date('2026-11-03'),
        guests: 1,
        stayPurpose: StayPurpose.EXAM,
        totalAmount: 1400,
        status: BookingStatus.COMPLETED,
      },
    }),
  ]);

  // Seed realistic reviews on Rohtak properties
  await Promise.all([
    prisma.review.create({
      data: {
        propertyId: properties[0].id,
        guestId: guest1.id,
        rating: 5,
        comment:
          'We stayed during my mother’s PGIMS checkup. Ground-floor room was spotless, walkable to Gate 2, and homemade food saved us.',
      },
    }),
    prisma.review.create({
      data: {
        propertyId: properties[0].id,
        guestId: guest2.id,
        rating: 5,
        comment:
          'Exact room as shown in verified photos, clear fixed ₹850 price with no last-minute surprises.',
      },
    }),
    prisma.review.create({
      data: {
        propertyId: properties[1].id,
        guestId: guest1.id,
        rating: 5,
        comment:
          'Very supportive host family near Medical Mor. Clean bathroom and hot water round the clock.',
      },
    }),
    prisma.review.create({
      data: {
        propertyId: properties[2].id,
        guestId: guest2.id,
        rating: 4,
        comment:
          'Quiet place near MDU for my entrance exam. Good desk and stable WiFi.',
      },
    }),
    prisma.review.create({
      data: {
        propertyId: properties[5].id,
        guestId: guest1.id,
        rating: 5,
        comment:
          'Felt completely safe arriving late evening with family. Highly recommend Model Town homestay.',
      },
    }),
  ]);

  // Pre-seeded OPEN Rohtak emergency request + 1 FULFILLED request for PartnerDashboard
  await Promise.all([
    prisma.emergencyRequest.create({
      data: {
        guestId: guest2.id,
        city: 'Rohtak',
        locality: 'Near PGIMS Gate 2',
        purpose: EmergencyReason.HOSPITAL,
        description:
          'Arrived from Hisar for emergency orthopaedic admission at PGIMS; need clean room for 2 attendants tonight.',
        guests: 2,
        requiredNights: 2,
        phoneNumber: '+919812345601',
        status: EmergencyStatus.OPEN,
      },
    }),
    prisma.emergencyRequest.create({
      data: {
        guestId: guest1.id,
        city: 'Rohtak',
        locality: 'Sector 14',
        purpose: EmergencyReason.UNEXPECTED_TRAVEL,
        description: 'Last bus missed near Rohtak Bus Stand; needed verified overnight room.',
        guests: 1,
        requiredNights: 1,
        phoneNumber: '+919812345602',
        status: EmergencyStatus.FULFILLED,
      },
    }),
  ]);

  console.log('✅ GharStay demo seed complete!');
  console.log('   Demo accounts (password: password123):');
  console.log('   - Guest:         guest@gharstay.in');
  console.log('   - Host:          host@gharstay.in');
  console.log('   - Local Partner: partner@gharstay.in');
  console.log(`   Properties seeded: ${properties.length} (9 in Rohtak, 1 Sonipat, 1 Panipat)`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
