const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { createNotification } = require('./notificationController');


exports.submitClaim = async (req, res) => {
    try {
        const { itemId, description, proofImage, lastSeenLocation } = req.body;
        const claimerId = req.user.id;

        const item = await Item.findById(itemId);
        if (!item) {
            return res.status(404).json({ msg: 'Item tidak ditemukan' });
        }
        if (item.status !== 'Ditemukan') {
            return res.status(400).json({ msg: 'Item ini tidak bisa di-claim' });
        }

        if (item.userId.toString() === claimerId) {
            return res.status(400).json({ msg: 'Anda tidak bisa claim barang sendiri' });
        }

        const rejectedClaims = await Claim.find({
            itemId: itemId,
            claimerId: claimerId,
            status: 'rejected',
        });

        if (rejectedClaims.length >= 3) {
            return res.status(400).json({
                msg: 'Anda sudah mencoba claim 3 kali. Silakan hubungi penemu langsung.',
            });
        }

        const pendingClaim = await Claim.findOne({
            itemId: itemId,
            claimerId: claimerId,
            status: 'pending',
        });

        if (pendingClaim) {
            return res.status(400).json({
                msg: 'Anda sudah memiliki claim yang sedang diproses untuk item ini',
            });
        }

        const user = await require('../models/User').findById(claimerId);
        const attemptNumber = rejectedClaims.length + 1;

        const newClaim = new Claim({
            itemId,
            claimerId,
            claimerName: user.name,
            claimerWhatsapp: user.whatsapp,
            description,
            proofImage: proofImage || null,
            lastSeenLocation: lastSeenLocation || '',
            attemptNumber,
            previousClaimId: rejectedClaims.length > 0 ? rejectedClaims[rejectedClaims.length - 1]._id : null,
        });

        await newClaim.save();

        await createNotification({
            userId: item.userId,
            type: 'new_claim',
            title: '🔔 Claim Baru!',
            message: `${user.name} mengajukan claim untuk barang "${item.title}". Silakan verifikasi di Postinganku.`,
            claimId: newClaim._id,
            itemId: item._id,
        });

        res.status(201).json({
            msg: 'Claim berhasil dikirim! Menunggu verifikasi penemu.',
            claim: newClaim,
        });
    } catch (err) {
        console.error('Error submit claim:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.getClaimsForItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        const userId = req.user.id;

        const item = await Item.findById(itemId);
        if (!item) {
            return res.status(404).json({ msg: 'Item tidak ditemukan' });
        }
        if (item.userId.toString() !== userId) {
            return res.status(403).json({ msg: 'Anda tidak memiliki akses ke claim ini' });
        }

        const claims = await Claim.find({ itemId })
            .populate('claimerId', 'name email whatsapp')
            .sort({ createdAt: -1 });

        res.json(claims);
    } catch (err) {
        console.error('Error get claims:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.getMyClaims = async (req, res) => {
    try {
        const claimerId = req.user.id;

        const claims = await Claim.find({ claimerId })
            .populate('itemId', 'title category location imagePath status')
            .sort({ createdAt: -1 });

        res.json(claims);
    } catch (err) {
        console.error('Error get my claims:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.approveClaim = async (req, res) => {
    try {
        const { id } = req.params;
        const { finderResponse } = req.body;
        const userId = req.user.id;

        const claim = await Claim.findById(id).populate('itemId');
        if (!claim) {
            return res.status(404).json({ msg: 'Claim tidak ditemukan' });
        }

        if (claim.itemId.userId.toString() !== userId) {
            return res.status(403).json({ msg: 'Anda tidak memiliki akses' });
        }

        if (claim.status !== 'pending') {
            return res.status(400).json({ msg: 'Claim sudah diproses sebelumnya' });
        }

        claim.status = 'approved';
        claim.finderResponse = finderResponse || 'Claim disetujui';
        await claim.save();

        await createNotification({
            userId: claim.claimerId,
            type: 'claim_approved',
            title: '✅ Claim Disetujui!',
            message: `Claim Anda untuk barang "${claim.itemId.title}" telah disetujui. Silakan hubungi penemu untuk koordinasi pengambilan.`,
            claimId: claim._id,
            itemId: claim.itemId._id,
        });

        res.json({
            msg: 'Claim berhasil disetujui',
            claim,
        });
    } catch (err) {
        console.error('Error approve claim:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.rejectClaim = async (req, res) => {
    try {
        const { id } = req.params;
        const { rejectionReason } = req.body;
        const userId = req.user.id;

        if (!rejectionReason || rejectionReason.trim().length < 10) {
            return res.status(400).json({ msg: 'Alasan penolakan harus minimal 10 karakter' });
        }

        const claim = await Claim.findById(id).populate('itemId');
        if (!claim) {
            return res.status(404).json({ msg: 'Claim tidak ditemukan' });
        }

        if (claim.itemId.userId.toString() !== userId) {
            return res.status(403).json({ msg: 'Anda tidak memiliki akses' });
        }

        if (claim.status !== 'pending') {
            return res.status(400).json({ msg: 'Claim sudah diproses sebelumnya' });
        }


        claim.status = 'rejected';
        claim.rejectionReason = rejectionReason;
        await claim.save();

        await createNotification({
            userId: claim.claimerId,
            type: 'claim_rejected',
            title: '❌ Claim Ditolak',
            message: `Claim Anda untuk barang "${claim.itemId.title}" ditolak. Alasan: ${rejectionReason}`,
            claimId: claim._id,
            itemId: claim.itemId._id,
        });

        res.json({
            msg: 'Claim ditolak',
            claim,
        });
    } catch (err) {
        console.error('Error reject claim:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.getClaimCount = async (req, res) => {
    try {
        const { itemId } = req.params;
        const userId = req.user.id;

        const item = await Item.findById(itemId);
        if (!item) {
            return res.status(404).json({ msg: 'Item tidak ditemukan' });
        }
        if (item.userId.toString() !== userId) {
            return res.status(403).json({ msg: 'Anda tidak memiliki akses' });
        }

        const pendingCount = await Claim.countDocuments({
            itemId,
            status: 'pending',
        });

        res.json({ count: pendingCount });
    } catch (err) {
        console.error('Error get claim count:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.getMyPendingClaimsCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const userItems = await Item.find({ userId });
        const itemIds = userItems.map(item => item._id);
        const pendingCount = await Claim.countDocuments({
            itemId: { $in: itemIds },
            status: 'pending',
        });

        res.json({ count: pendingCount });
    } catch (err) {
        console.error('Error get my pending claims count:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};
