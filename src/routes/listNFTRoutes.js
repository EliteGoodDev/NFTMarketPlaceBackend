import express from 'express';
import * as listNFTController from '../controllers/listNFTController.js';

const router = express.Router();

// GET all listed NFTs
router.get('/', listNFTController.getAllListedNFTs);

// POST a new NFT listing
router.post('/', listNFTController.listNewNFT);

// PUT update an existing NFT listing
router.put('/:nftId', listNFTController.updateListedNFT);

// DELETE an NFT listing
router.delete('/:nftId', listNFTController.deleteListedNFT);

export default router; 