// Seed sample data for MongoDB

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Bill = require('../models/Bill');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/medical_appointments';

async function seedData() {
    try {
        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Doctor.deleteMany({});
        await Appointment.deleteMany({});
        await Bill.deleteMany({});

        // Create Admin user
        console.log('👨‍💼 Creating admin user...');
        const adminPassword = await bcrypt.hash('admin123', 10);
        const admin = await User.create({
            username: 'admin',
            email: 'admin@hospital.com',
            password: adminPassword,
            role: 'admin'
        });
        console.log('✅ Admin created: username=admin, password=admin123');

        // Create Doctors (5 for each specialization)
        console.log('👨‍⚕️ Creating doctors...');
        const specializations = ['Cardiology', 'Neurology', 'Orthopedics'];
        const doctors = [];

        for (const specialization of specializations) {
            for (let i = 1; i <= 5; i++) {
                const doctor = await Doctor.create({
                    name: `Dr. ${specialization} ${i}`,
                    email: `doctor.${specialization.toLowerCase()}.${i}@hospital.com`,
                    phone: `555-${1000 + i}`,
                    specialization: specialization,
                    qualification: `MD in ${specialization}`,
                    experience: 5 + i,
                    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                    timeSlots: [
                        { day: 'Monday', startTime: '09:00', endTime: '17:00' },
                        { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
                        { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
                        { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
                        { day: 'Friday', startTime: '09:00', endTime: '17:00' }
                    ],
                    isActive: true
                });
                doctors.push(doctor);

                // Create doctor user account
                const doctorPassword = await bcrypt.hash('doctor123', 10);
                await User.create({
                    username: `doctor.${specialization.toLowerCase()}.${i}`,
                    email: doctor.email,
                    password: doctorPassword,
                    role: 'doctor',
                    doctorId: doctor._id
                });
            }
        }
        console.log(`✅ Created ${doctors.length} doctors (5 per specialization)`);
        console.log('   Doctor login: username=doctor.cardiology.1, password=doctor123 (and similar for others)');

        // Create Sample Patients
        console.log('🧑‍🦱 Creating sample patients...');
        const patients = [];
        const patientNames = [
            { name: 'John Doe', email: 'john.doe@email.com', phone: '555-2001' },
            { name: 'Jane Smith', email: 'jane.smith@email.com', phone: '555-2002' },
            { name: 'Bob Johnson', email: 'bob.johnson@email.com', phone: '555-2003' },
            { name: 'Alice Williams', email: 'alice.williams@email.com', phone: '555-2004' },
            { name: 'Charlie Brown', email: 'charlie.brown@email.com', phone: '555-2005' }
        ];

        for (const patientData of patientNames) {
            const patientPassword = await bcrypt.hash('patient123', 10);
            const patient = await User.create({
                username: patientData.email.split('@')[0],
                email: patientData.email,
                password: patientPassword,
                role: 'patient',
                fullName: patientData.name,
                phone: patientData.phone,
                address: '123 Main St, City, State'
            });
            patients.push(patient);
        }
        console.log(`✅ Created ${patients.length} sample patients`);
        console.log('   Patient login: username=john.doe, password=patient123 (and similar for others)');

        // Create Sample Appointments
        console.log('📅 Creating sample appointments...');
        const appointments = [];
        const today = new Date();
        
        for (let i = 0; i < 10; i++) {
            const patient = patients[i % patients.length];
            const doctor = doctors[i % doctors.length];
            const appointmentDate = new Date(today);
            appointmentDate.setDate(today.getDate() + i);
            
            const appointment = await Appointment.create({
                patientId: patient._id,
                doctorId: doctor._id,
                appointmentDate: appointmentDate,
                appointmentTime: `${9 + (i % 8)}:00`,
                status: i % 3 === 0 ? 'Booked' : i % 3 === 1 ? 'Completed' : 'Cancelled',
                notes: `Sample appointment ${i + 1}`,
                hospital: 'General Hospital'
            });
            appointments.push(appointment);
        }
        console.log(`✅ Created ${appointments.length} sample appointments`);

        // Create Sample Bills
        console.log('💰 Creating sample bills...');
        const bills = [];
        
        for (let i = 0; i < 5; i++) {
            const appointment = appointments[i];
            const bill = await Bill.create({
                patientId: appointment.patientId,
                doctorId: appointment.doctorId,
                appointmentId: appointment._id,
                amount: 100 + (i * 50),
                description: `Consultation fee for appointment on ${appointment.appointmentDate.toLocaleDateString()}`,
                status: i % 2 === 0 ? 'Pending' : 'Paid'
            });
            bills.push(bill);
        }
        console.log(`✅ Created ${bills.length} sample bills`);

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('\n📋 Login Credentials:');
        console.log('   Admin: username=admin, password=admin123');
        console.log('   Doctor: username=doctor.cardiology.1, password=doctor123');
        console.log('   Patient: username=john.doe, password=patient123');
        console.log('\n💡 Note: You can create more users through the registration page or admin dashboard.');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
}

seedData();

