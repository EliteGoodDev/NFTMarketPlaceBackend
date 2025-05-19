import { WebSocketProvider, Contract } from 'ethers';
import dotenv from 'dotenv';
import getPool from '../config/db.js';

dotenv.config();

class NFTListener {
  constructor() {
    this.provider = new WebSocketProvider(process.env.WS_PROVIDER);
    this.nftContractAddress = process.env.NFT_CONTRACT_ADDRESS;
    this.abi = [
      'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)'
    ];
    this.nftContract = new Contract(this.nftContractAddress, this.abi, this.provider);
  }

  async checkAndRemoveListedNFT(tokenId) {
    let connection;
    try {
      connection = await getPool().getConnection();
      const query = 'DELETE FROM ListNFT WHERE nft_id = ?';
      const [result] = await connection.execute(query, [tokenId.toString()]);
      
      if (result.affectedRows > 0) {
        console.log(`Removed listed NFT with ID ${tokenId} from marketplace`);
      }
    } catch (error) {
      console.error('Error checking/removing listed NFT:', error);
    } finally {
      if (connection) connection.release();
    }
  }

  startListening() {
    this.nftContract.on('Transfer', async (from, to, tokenId, event) => {
      console.log(`NFT Transfer detected:
        From: ${from}
        To: ${to}
        Token ID: ${tokenId.toString()}
      `);

      // Check if NFT is listed and remove it if found
      await this.checkAndRemoveListedNFT(tokenId);
    });

    console.log('NFT Listener started successfully');
  }

  stopListening() {
    this.nftContract.removeAllListeners();
    console.log('NFT Listener stopped');
  }
}

export default new NFTListener(); 