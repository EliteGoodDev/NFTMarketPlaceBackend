import express from 'express';
import * as offerController from '../controllers/offerController.js';

const router = express.Router();

// GET all offers for a specific NFT
router.get('/nft/:nftId', offerController.getOffersByNFTId);

// POST a new offer for an NFT
router.post('/', offerController.makeOffer);

// PUT update an existing offer by its offer_id
router.put('/:offerId', offerController.updateOffer);

// DELETE an offer by its offer_id
router.delete('/:offerId', offerController.deleteOffer);

export default router; 