const Bill = require('../models/Bill');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

class BillController {
    // Get all bills (with filters)
    static async getAllBills(req, res) {
        try {
            const { patientId, doctorId, status } = req.query;
            let query = {};

            if (patientId) query.patientId = patientId;
            if (doctorId) query.doctorId = doctorId;
            if (status) query.status = status;

            const bills = await Bill.find(query)
                .populate('patientId', 'username email fullName phone')
                .populate('doctorId', 'name email specialization')
                .populate('appointmentId')
                .sort({ createdAt: -1 });

            res.json({ success: true, bills });
        } catch (error) {
            console.error('Get bills error:', error);
            res.status(500).json({ error: 'Server error' });
        }
    }

    // Get bill by ID
    static async getBillById(req, res) {
        try {
            const bill = await Bill.findById(req.params.id)
                .populate('patientId', 'username email fullName phone')
                .populate('doctorId', 'name email specialization')
                .populate('appointmentId');

            if (!bill) {
                return res.status(404).json({ error: 'Bill not found' });
            }

            res.json({ success: true, bill });
        } catch (error) {
            console.error('Get bill error:', error);
            res.status(500).json({ error: 'Server error' });
        }
    }

    // Create bill (Doctor)
    static async createBill(req, res) {
        try {
            const { patientId, appointmentId, amount, description } = req.body;
            const doctorId = req.user.doctorId || req.body.doctorId;

            if (!patientId || !amount) {
                return res.status(400).json({ 
                    error: 'Patient ID and amount are required' 
                });
            }

            // Verify patient exists
            const patient = await User.findById(patientId);
            if (!patient || patient.role !== 'patient') {
                return res.status(404).json({ error: 'Patient not found' });
            }

            // Verify doctor exists
            const doctor = await Doctor.findById(doctorId);
            if (!doctor) {
                return res.status(404).json({ error: 'Doctor not found' });
            }

            // If appointment ID provided, verify it exists
            if (appointmentId) {
                const appointment = await Appointment.findById(appointmentId);
                if (!appointment) {
                    return res.status(404).json({ error: 'Appointment not found' });
                }
            }

            const bill = new Bill({
                patientId,
                doctorId,
                appointmentId,
                amount,
                description,
                status: 'Pending'
            });

            await bill.save();

            const populatedBill = await Bill.findById(bill._id)
                .populate('patientId', 'username email fullName phone')
                .populate('doctorId', 'name email specialization')
                .populate('appointmentId');

            res.status(201).json({
                success: true,
                message: 'Bill created successfully',
                bill: populatedBill
            });
        } catch (error) {
            console.error('Create bill error:', error);
            res.status(500).json({ error: 'Server error' });
        }
    }

    // Update bill (Doctor)
    static async updateBill(req, res) {
        try {
            const { amount, description, status } = req.body;

            const bill = await Bill.findById(req.params.id);
            
            if (!bill) {
                return res.status(404).json({ error: 'Bill not found' });
            }

            // Check authorization: Doctor can update their own bills
            if (req.user.role === 'doctor') {
                const userDoctorId = req.user.doctorId ? req.user.doctorId.toString() : null;
                if (!userDoctorId || bill.doctorId.toString() !== userDoctorId) {
                    return res.status(403).json({ error: 'Access denied' });
                }
            }

            if (amount !== undefined) bill.amount = amount;
            if (description !== undefined) bill.description = description;
            if (status) bill.status = status;

            await bill.save();

            const populatedBill = await Bill.findById(bill._id)
                .populate('patientId', 'username email fullName phone')
                .populate('doctorId', 'name email specialization')
                .populate('appointmentId');

            res.json({
                success: true,
                message: 'Bill updated successfully',
                bill: populatedBill
            });
        } catch (error) {
            console.error('Update bill error:', error);
            res.status(500).json({ error: 'Server error' });
        }
    }

    // Delete bill (Doctor)
    static async deleteBill(req, res) {
        try {
            const bill = await Bill.findById(req.params.id);
            
            if (!bill) {
                return res.status(404).json({ error: 'Bill not found' });
            }

            // Check authorization: Doctor can delete their own bills
            if (req.user.role === 'doctor') {
                const userDoctorId = req.user.doctorId ? req.user.doctorId.toString() : null;
                if (!userDoctorId || bill.doctorId.toString() !== userDoctorId) {
                    return res.status(403).json({ error: 'Access denied' });
                }
            }

            await Bill.findByIdAndDelete(req.params.id);

            res.json({
                success: true,
                message: 'Bill deleted successfully'
            });
        } catch (error) {
            console.error('Delete bill error:', error);
            res.status(500).json({ error: 'Server error' });
        }
    }

    // Get bills for a specific patient
    static async getPatientBills(req, res) {
        try {
            const patientId = req.user.role === 'patient' ? req.user._id : req.params.patientId;

            const bills = await Bill.find({ patientId })
                .populate('patientId', 'username email fullName phone')
                .populate('doctorId', 'name email specialization')
                .populate('appointmentId')
                .sort({ createdAt: -1 });

            res.json({ success: true, bills });
        } catch (error) {
            console.error('Get patient bills error:', error);
            res.status(500).json({ error: 'Server error' });
        }
    }
}

module.exports = BillController;

